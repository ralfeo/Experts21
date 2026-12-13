// Technical Development Studio: browser client for the /api/studio/* endpoints.
//
// Contract source: docs/digital-twin/studio-security-spec.md §2–§5, aligned with backend-engineer's
// netlify/functions/studio-*.mts and netlify/lib/studio/proposals.ts as of Sprint 2 wave 2.
// Types come from netlify/lib/studio/api-contract.ts (STABLE, additive changes only).
//
// Security rules applied here (the server enforces them all; the browser only cooperates):
// - Every POST sends `content-type: application/json` and `x-energyiq-studio: 1` (CSRF, spec §2).
// - Every request carries the Supabase access token (Authorization: Bearer); the server verifies it
//   with Supabase and requires role super_admin on every call.
// - The approve step-up password is sent once and never stored.
// - Nothing here caches responses.

export const STUDIO_POST_HEADERS: Readonly<Record<string, string>> = Object.freeze({
  "content-type": "application/json",
  "x-energyiq-studio": "1",
});

/** Any non-2xx response. `status` drives the UI (401 → login, 404 → disabled, 409 → conflict). */
export class StudioError extends Error {
  constructor(readonly status: number, message: string, readonly retryAfter?: number, readonly code?: string) { super(message); }
}

/** Server error codes (netlify/lib/studio/proposals.ts `fail(status, code)`) → owner-facing text. */
const CODE_MESSAGES: Record<string, string> = {
  already_processed: "This proposal was already approved, rejected or is being processed.",
  stale: "The development branch changed since this proposal was made. It is now stale; ask the agent to propose again.",
  content_hash_mismatch: "The proposal changed after you reviewed it (content hash mismatch). Review it again.",
  content_hash_required: "The content hash was missing. Reload the proposal and try again.",
  password_incorrect: "Account password not accepted. Nothing was committed.",
  locked: "Too many failed attempts. Approval is locked for a while.",
  not_found: "Proposal not found. It may have expired.",
  commits_disabled: "Commits are switched off on this deployment.",
  branch_refused: "The configured target branch is not allowed (production is never a target).",
  invalid_proposal: "The proposal failed the path, size or content checks.",
  revalidation_failed: "The proposal no longer passes the path, size or content checks. Nothing was committed.",
  commit_failed: "GitHub did not accept the commit. Nothing was committed; check the audit log.",
  rate_limited: "Daily Studio limit reached. Try again tomorrow.",
  high_impact_confirmation_required: "This proposal changes agent or skill definitions. Tick the high-impact confirmation and approve again.",
};
/** Spec §1: with STUDIO_ENABLED unset every Studio endpoint returns 404. */
export class StudioDisabled extends StudioError {
  constructor() { super(404, "Studio is not enabled on this deployment"); }
}

import { accessToken } from "../auth/supabase";

// ---- types (single source: backend-engineer's netlify/lib/studio/api-contract.ts) ---------------

import type {
  AuditEntry as ContractAuditEntry, ChatTurn as ContractChatTurn, ProposalStatus as ContractProposalStatus,
  ProposalSummary as ContractProposalSummary, ProposalView, SessionResponse, StudioAgent as ContractStudioAgent, StudioJob,
} from "../../../netlify/lib/studio/api-contract.ts";

export type StudioSession = SessionResponse;
export const sessionBranch = (s: StudioSession | null | undefined) => s?.branch;
export type StudioAgent = ContractStudioAgent;
export type ChatTurn = ContractChatTurn;
/** GET /api/studio/chat-status: 404 {status:"pending"} until the job exists; errors arrive only through polling. */
export type ChatStatus = StudioJob;
export type ProposalStatus = ContractProposalStatus;
export type ProposalSummary = ContractProposalSummary;
/** One file of GET /api/studio/proposals/:id; `frontmatterChanged` is UI-side (detected from the diff). */
export type ProposalFile = ProposalView["files"][number] & { frontmatterChanged?: boolean };
export type Proposal = ProposalView;
export type AuditEntry = ContractAuditEntry;

/** Two-letter monogram for the avatar ring ("Ada" -> "AD", "Felix Ng" -> "FN"). */
export function monogram(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return (parts[0] ?? "?").slice(0, 2).toUpperCase();
}
/** Only plain CSS colour literals reach a style attribute (server data is still untrusted input). */
export function safeColor(c: string | undefined): string | undefined {
  return c && /^(#[0-9a-f]{3,8}|[a-z]{3,20}|rgba?\([\d\s.,%]+\)|hsla?\([\d\s.,%deg]+\))$/i.test(c.trim()) ? c.trim() : undefined;
}

// ---- transport -----------------------------------------------------------------------------

const PROPOSAL_ID = /^[A-Za-z0-9_-]{1,100}$/;
const JOB_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function proposalPath(id: string): string {
  if (!PROPOSAL_ID.test(id)) throw new StudioError(400, "Invalid proposal id");
  return `/api/studio/proposals/${encodeURIComponent(id)}`;
}

interface Opts { body?: unknown; notFoundIsDisabled?: boolean }

async function call<T>(method: "GET" | "POST", url: string, { body, notFoundIsDisabled = true }: Opts = {}): Promise<T> {
  const token = await accessToken();
  const auth: Record<string, string> = token ? { authorization: `Bearer ${token}` } : {};
  const res = await fetch(url, {
    method,
    credentials: "same-origin",
    cache: "no-store",
    headers: method === "POST" ? { ...STUDIO_POST_HEADERS, ...auth } : { accept: "application/json", ...auth },
    body: method === "POST" ? JSON.stringify(body ?? {}) : undefined,
  });
  if (res.status === 404 && notFoundIsDisabled) throw new StudioDisabled();
  const text = await res.text();
  let data: unknown = null;
  if (text) { try { data = JSON.parse(text); } catch { data = null; } }
  // A 2xx that is not JSON (e.g. an HTML page from a static host) means no Studio function answered: fail closed.
  if (res.ok && text && data === null && !(res.headers.get("content-type") ?? "").includes("json")) throw new StudioDisabled();
  if (!res.ok) {
    const o = (data ?? {}) as { error?: unknown; code?: unknown };
    const code = typeof o.code === "string" ? o.code : typeof o.error === "string" && /^[a-z_]+$/.test(o.error) ? o.error : "";
    const msg = (code && CODE_MESSAGES[code]) || (typeof o.error === "string" && o.error && !code ? o.error : defaultMessage(res.status));
    const retry = Number(res.headers.get("retry-after")) || undefined;
    throw new StudioError(res.status, msg, retry, code || undefined);
  }
  return data as T;
}

function defaultMessage(status: number): string {
  switch (status) {
    case 401: return "Your Studio session has ended. Sign in again.";
    case 403: return "Your account is not authorized for the Studio.";
    case 409: return "This proposal was already processed or is out of date.";
    case 422: return "The proposal no longer passes the path, size or content checks. Nothing was committed.";
    case 502: return "GitHub did not accept the commit. Nothing was committed; check the audit log.";
    case 429: return "Limit reached. Try again later.";
    case 503: return "Studio unavailable on this deployment.";
    default: return `Request failed (${status}).`;
  }
}

// ---- endpoints -----------------------------------------------------------------------------

export const getSession = () => call<StudioSession>("GET", "/api/studio/session");
export const logout = () => call<unknown>("POST", "/api/studio/logout", { body: {} });

export async function getRoster(): Promise<StudioAgent[]> {
  // The session check already ruled out "Studio disabled", so a 404 here means the session ended.
  try {
    const r = await call<{ agents?: StudioAgent[] } | StudioAgent[]>("GET", "/api/studio/roster", { notFoundIsDisabled: false });
    return Array.isArray(r) ? r : r?.agents ?? [];
  } catch (e) {
    if (e instanceof StudioError && e.status === 404) throw new StudioError(401, defaultMessage(401));
    throw e;
  }
}

/** Starts a background chat turn. The client picks the job id (spec: job key chat/<sid>/<uuid>, onlyIfNew). */
export async function startChat(agent: string, messages: ChatTurn[]): Promise<string> {
  const jobId = crypto.randomUUID();
  // Background functions answer 202 at once; failures surface through chat-status.
  await call<unknown>("POST", "/.netlify/functions/studio-chat-background", { body: { jobId, agent, messages } });
  return jobId;
}

/** Returns null while the job record does not exist yet (the background function may not have started). */
export async function chatStatus(jobId: string): Promise<ChatStatus | null> {
  if (!JOB_ID.test(jobId)) throw new StudioError(400, "Invalid job id");
  try {
    // ack=1 lets the server delete the job once it is finished (it ignores ack while running).
    return await call<ChatStatus>("GET", `/api/studio/chat-status?id=${encodeURIComponent(jobId)}&ack=1`, { notFoundIsDisabled: false });
  } catch (e) {
    if (e instanceof StudioError && e.status === 404) return null;
    throw e;
  }
}

export async function listProposals(): Promise<ProposalSummary[]> {
  const r = await call<{ proposals?: ProposalSummary[] } | ProposalSummary[]>("GET", "/api/studio/proposals");
  return Array.isArray(r) ? r : r?.proposals ?? [];
}
export async function getProposal(id: string): Promise<Proposal> {
  const r = await call<{ proposal?: Proposal } & Partial<Proposal>>("GET", proposalPath(id), { notFoundIsDisabled: false });
  return (r?.proposal ?? r) as Proposal;
}
/** Step-up approve (spec §4): password again plus the contentHash the owner reviewed. */
export const approveProposal = (id: string, password: string, contentHash: string, confirmHighImpact = false) =>
  call<{ status: ProposalStatus; commitSha?: string; branch?: string }>("POST", `${proposalPath(id)}/approve`, {
    // confirmHighImpact is sent only when the owner ticked the explicit second confirmation (contract: 409 otherwise).
    body: confirmHighImpact ? { password, contentHash, confirmHighImpact: true } : { password, contentHash }, notFoundIsDisabled: false,
  });
export const rejectProposal = (id: string) =>
  call<{ status: ProposalStatus }>("POST", `${proposalPath(id)}/reject`, { body: {}, notFoundIsDisabled: false });

/** `date` is a UTC day (YYYY-MM-DD); the server defaults to today. */
export async function getAudit(date?: string): Promise<AuditEntry[]> {
  const q = date && /^\d{4}-\d{2}-\d{2}$/.test(date) ? `?date=${date}` : "";
  const r = await call<{ entries?: AuditEntry[] } | AuditEntry[]>("GET", `/api/studio/audit${q}`);
  return Array.isArray(r) ? r : r?.entries ?? [];
}
export const todayUtc = () => new Date().toISOString().slice(0, 10);

// ---- helpers shared by the views -----------------------------------------------------------

/** Spec §4 high-impact paths: they feed public agents' prompts and Claude Code tool grants. */
export function isHighImpactPath(p: string): boolean {
  return /^\.claude\/agents\/[^/]+\.md$/i.test(p) || /^\.claude\/skills\/[^/]+\/SKILL\.md$/i.test(p);
}

/** Heuristic: a changed line that looks like YAML frontmatter (delimiter or agent/skill keys). */
const FRONTMATTER_LINE = /^[+-]\s*(---\s*$|(name|description|tools|model|skills|color|permissionMode|mcpServers|hooks)\s*:)/;
const FILE_HEADER = /^(--- |\+\+\+ )/;
export function diffTouchesFrontmatter(diff: string | undefined): boolean {
  return !!diff && diff.split("\n").some((l) => !FILE_HEADER.test(l) && FRONTMATTER_LINE.test(l));
}

export function formatTime(t: number | string | undefined): string {
  if (t === undefined || t === null || t === "") return "—";
  const d = new Date(t);
  return Number.isNaN(d.getTime()) ? String(t) : d.toLocaleString();
}
