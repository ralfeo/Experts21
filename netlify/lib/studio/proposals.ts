// Change proposals: create (from the agent's propose_change tool), list, get, reject and approve.
// Approve flow (spec section 4): kill switches -> step-up password -> CAS pending->approving ->
// revalidate + contentHash -> stale check -> blobs/tree/commit/ref (force:false) -> committed/stale.
// Agents have no tool that can approve or commit; only an authenticated human request reaches approve().
import type { AuthUser } from "../supabase-auth.ts";
import { randomUUID } from "node:crypto";
import { stepUp } from "./auth.ts";
import type { StudioCtx } from "./auth.ts";
import type { AuditLog } from "./audit.ts";
import type { StudioConfig } from "./config.ts";
import { unifiedDiff } from "./diff.ts";
import { GithubError, type GithubApi, type TreeEntry } from "./github.ts";
import { sha256, validateProposal, type Op } from "./paths.ts";
import { consume } from "./ratelimit.ts";
import type { StudioStore } from "./store.ts";

export const PROPOSAL_TTL_MS = 7 * 86_400_000;
export const APPROVING_TTL_MS = 10 * 60_000;

export type ProposalStatus = "pending" | "approving" | "committed" | "stale" | "rejected" | "expired" | "failed";

export interface ProposalFile {
  path: string; op: Op; content: string | null; bytes: number; sha256: string; highImpact: boolean;
  baseSha: string | null; // blob SHA on the target branch when the proposal was made (null = file absent)
  diff: string;
}
export interface Proposal {
  id: string; status: ProposalStatus; createdAt: number; expiresAt: number; approvingAt?: number;
  agent: string; sid: string; branch: string; baseCommit: string; summary: string;
  files: ProposalFile[]; contentHash: string; commitSha?: string; reason?: string;
}

export interface ProposalDeps { cfg: StudioConfig; store: StudioStore; github: GithubApi; log: AuditLog; ctx: StudioCtx; user?: AuthUser }
export interface Result { status: number; body: Record<string, unknown> }

const key = (id: string) => `proposals/${id}`;
export const PROPOSAL_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/** SHA-256 of the canonical proposal: branch, summary and every file's path, op, content hash and base SHA, sorted by path. */
export function computeContentHash(p: Pick<Proposal, "branch" | "summary" | "files">): string {
  const files = [...p.files].sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0))
    .map((f) => ({ path: f.path, op: f.op, sha256: f.sha256, baseSha: f.baseSha }));
  return sha256(JSON.stringify({ v: 1, branch: p.branch, summary: p.summary, files }));
}

/** What the browser may see: everything except the file bodies (the diff carries what changes). */
export function toView(p: Proposal) {
  const { sid: _sid, ...pub } = p; // never send the creating session id to the browser
  return { ...pub, files: p.files.map(({ content: _c, ...rest }) => rest) };
}
export const toSummary = (p: Proposal) => ({
  id: p.id, status: p.status, createdAt: p.createdAt, expiresAt: p.expiresAt, agent: p.agent, summary: p.summary,
  contentHash: p.contentHash, commitSha: p.commitSha, files: p.files.map((f) => ({ path: f.path, op: f.op, bytes: f.bytes, highImpact: f.highImpact })),
});

const fail = (status: number, code: string, extra: Record<string, unknown> = {}): Result => ({ status, body: { error: code, code, ...extra } });

// ---------- create ----------
export async function createProposal(d: ProposalDeps, args: { agent: string; sid: string; input: unknown }): Promise<Result> {
  const v = validateProposal(args.input, d.cfg.secretValues());
  if (!v.ok) return fail(422, "invalid_proposal", { errors: v.errors });
  const cap = await consume(d.store, "proposals", d.cfg.caps.proposals);
  if (!cap.ok) { await d.log("rate_limit", { reason: "proposals" }); return fail(429, "rate_limited", { limit: "proposals" }); }

  let head: { commitSha: string };
  const files: ProposalFile[] = [];
  const errors: Array<{ path?: string; code: string }> = [];
  try {
    head = await d.github.getHead(d.cfg.branch);
    for (const f of v.files) {
      const cur = await d.github.readFile(f.path, d.cfg.branch);
      if (f.op === "create" && cur) { errors.push({ path: f.path, code: "already_exists" }); continue; }
      if (f.op !== "create" && !cur) { errors.push({ path: f.path, code: "does_not_exist" }); continue; }
      const diff = unifiedDiff(f.path, cur ? cur.text : null, f.op === "delete" ? null : f.content);
      files.push({ ...f, baseSha: cur ? cur.sha : null, diff });
    }
  } catch (e) {
    const code = e instanceof GithubError ? e.code : "github_error";
    return fail(e instanceof GithubError && (e.code === "file_too_large" || e.code === "binary_file") ? 422 : 502, code);
  }
  if (errors.length) return fail(422, "invalid_proposal", { errors });

  const now = Date.now();
  const p: Proposal = {
    id: randomUUID(), status: "pending", createdAt: now, expiresAt: now + PROPOSAL_TTL_MS,
    agent: args.agent, sid: args.sid, branch: d.cfg.branch, baseCommit: head.commitSha, summary: v.summary, files, contentHash: "",
  };
  p.contentHash = computeContentHash(p);
  await d.store.put(key(p.id), p);
  await d.log("proposal_created", { agent: p.agent, proposalId: p.id, paths: files.map((f) => f.path), sizes: files.map((f) => f.bytes), sha256s: files.map((f) => f.sha256) });
  return { status: 201, body: { proposalId: p.id, contentHash: p.contentHash, files: files.length } };
}

// ---------- read ----------
/** Loads a proposal and applies lazy expiry (pending after 7 days, approving after 10 minutes). */
async function load(d: ProposalDeps, id: string, now = Date.now()): Promise<{ p: Proposal; etag: string } | null> {
  const r = await d.store.get<Proposal>(key(id));
  if (!r) return null;
  const p = r.data;
  const expired = (p.status === "pending" && p.expiresAt <= now) || (p.status === "approving" && now - (p.approvingAt ?? p.createdAt) > APPROVING_TTL_MS);
  if (expired) {
    const next: Proposal = { ...p, status: "expired", reason: p.status === "approving" ? "approving_timeout" : "ttl" };
    if (await d.store.cas(key(id), next, r.etag)) return { p: next, etag: "" };
    return load(d, id, now);
  }
  return { p, etag: r.etag };
}

export async function getProposal(d: ProposalDeps, id: string): Promise<Result> {
  if (!PROPOSAL_ID.test(id)) return fail(404, "not_found");
  const r = await load(d, id);
  return r ? { status: 200, body: { proposal: toView(r.p) } } : fail(404, "not_found");
}

export async function listProposals(d: ProposalDeps): Promise<Result> {
  const keys = (await d.store.list("proposals/")).slice(-200);
  const out = [];
  for (const k of keys) {
    const r = await load(d, k.slice("proposals/".length));
    if (r) out.push(toSummary(r.p));
  }
  out.sort((a, b) => b.createdAt - a.createdAt);
  return { status: 200, body: { proposals: out } };
}

// ---------- reject ----------
export async function rejectProposal(d: ProposalDeps, id: string): Promise<Result> {
  if (!PROPOSAL_ID.test(id)) return fail(404, "not_found");
  const r = await load(d, id);
  if (!r) return fail(404, "not_found");
  if (r.p.status !== "pending") return fail(409, "already_processed", { status: r.p.status });
  if (!(await d.store.cas(key(id), { ...r.p, status: "rejected" }, r.etag))) return fail(409, "already_processed");
  await d.log("proposal_rejected", { proposalId: id });
  return { status: 200, body: { status: "rejected" } };
}

// ---------- approve ----------
export async function approveProposal(d: ProposalDeps, id: string, input: { password?: unknown; contentHash?: unknown; confirmHighImpact?: unknown }): Promise<Result> {
  // 1. Guards: kill switch, branch, rate cap, step-up password.
  if (!d.cfg.commitsEnabled) { await d.log("kill_switch_block", { proposalId: id, reason: "commits_disabled" }); return fail(403, "commits_disabled"); }
  if (d.cfg.branch === "main" && process.env.STUDIO_ALLOW_MAIN !== "true") return fail(403, "branch_refused");
  if (!PROPOSAL_ID.test(id)) return fail(404, "not_found");
  if (typeof input.contentHash !== "string" || !/^[0-9a-f]{64}$/.test(input.contentHash)) return fail(409, "content_hash_required");
  // High-impact paths (.claude/agents, .claude/skills) need an explicit second confirmation (spec §4).
  const pre = await load(d, id);
  if (pre && pre.p.status === "pending" && pre.p.files.some((f) => f.highImpact) && input.confirmHighImpact !== true) return fail(409, "high_impact_confirmation_required");
  const step = await stepUp(d, input.password);
  if (step === "locked") return fail(429, "locked");
  if (step === "bad") return fail(401, "password_incorrect");
  const cap = await consume(d.store, "approvals", d.cfg.caps.approvals);
  if (!cap.ok) { await d.log("rate_limit", { reason: "approvals" }); return fail(429, "rate_limited", { limit: "approvals" }); }

  const r = await load(d, id);
  if (!r) return fail(404, "not_found");
  if (r.p.status !== "pending") return fail(409, "already_processed", { status: r.p.status });
  // A wrong hash must not burn the proposal, so it is checked before the claim as well as after.
  if (r.p.contentHash !== input.contentHash) return fail(409, "content_hash_mismatch");

  // 2. Claim: pending -> approving, atomically. A lost race means someone else got there first.
  const claimed: Proposal = { ...r.p, status: "approving", approvingAt: Date.now() };
  if (!(await d.store.cas(key(id), claimed, r.etag))) return fail(409, "already_processed");
  await d.log("proposal_approved", { proposalId: id, agent: r.p.agent });

  const finish = async (status: ProposalStatus, reason?: string, commitSha?: string) => {
    await d.store.put(key(id), { ...claimed, status, reason, commitSha });
  };

  try {
    // 3. Re-validate everything, and recompute the hash from the stored bytes.
    const re = validateProposal({ summary: claimed.summary, files: claimed.files.map((f) => ({ path: f.path, op: f.op, content: f.content ?? undefined })) }, d.cfg.secretValues());
    if (!re.ok) { await finish("failed", "revalidation_failed"); return fail(422, "revalidation_failed", { errors: re.errors }); }
    for (const f of claimed.files) {
      const v = re.files.find((x) => x.path === f.path);
      if (!v || v.sha256 !== f.sha256 && f.op !== "delete") { await finish("failed", "content_changed"); return fail(409, "content_hash_mismatch"); }
    }
    if (computeContentHash(claimed) !== input.contentHash || claimed.branch !== d.cfg.branch) { await finish("failed", "content_hash_mismatch"); return fail(409, "content_hash_mismatch"); }

    // 4. Stale check: every file's blob SHA at the current head must equal the one recorded at proposal time.
    const head = await d.github.getHead(d.cfg.branch);
    for (const f of claimed.files) {
      const now = await d.github.getBlobSha(f.path, head.commitSha);
      if (now !== f.baseSha) { await finish("stale", "base_changed"); await d.log("proposal_stale", { proposalId: id, reason: "base_changed", paths: [f.path] }); return fail(409, "stale"); }
    }

    // 5. blobs -> tree -> commit -> ref (force:false). Mode is always 100644.
    const entries: TreeEntry[] = [];
    for (const f of claimed.files) {
      entries.push({ path: f.path, mode: "100644", type: "blob", sha: f.op === "delete" ? null : await d.github.createBlob(f.content ?? "") });
    }
    const tree = await d.github.createTree(head.treeSha, entries);
    const firstLine = claimed.summary.split("\n")[0].replace(/[\u0000-\u001f]/g, " ").trim().slice(0, 72) || "Studio change";
    const message = `${firstLine}\n\nStudio-Proposal: ${id}\nStudio-Content-Hash: ${claimed.contentHash}`;
    const commitSha = await d.github.createCommit(message, tree, head.commitSha);
    const moved = await d.github.updateRef(d.cfg.branch, commitSha);
    if (moved === "conflict") { await finish("stale", "ref_conflict"); await d.log("proposal_stale", { proposalId: id, reason: "ref_conflict" }); return fail(409, "stale"); }

    // 6. Done.
    await finish("committed", undefined, commitSha);
    await d.log("proposal_committed", { proposalId: id, commitSha, paths: claimed.files.map((f) => f.path), sha256s: claimed.files.map((f) => f.sha256) });
    return { status: 200, body: { status: "committed", commitSha, branch: d.cfg.branch } };
  } catch (e) {
    const code = e instanceof GithubError ? `github_${e.status}` : "internal_error";
    await finish("failed", code).catch(() => {});
    return fail(502, "commit_failed", { reason: code });
  }
}
