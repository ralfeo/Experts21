// Append-only audit log in the Studio store: key audit/<date>/<ts>-<rand>. There is no update or
// delete API (only pruning of entries older than 90 days). Only whitelisted, short fields are
// stored: never message or file bodies, passwords, cookies, tokens, raw IPs or GitHub bodies.
import { randomBytes } from "node:crypto";
import type { StudioStore } from "./store.ts";

export type AuditEvent =
  | "login_ok" | "login_fail" | "lockout" | "logout" | "authz_denied" | "chat_turn" | "file_read"
  | "proposal_created" | "proposal_approved" | "proposal_rejected" | "proposal_committed" | "proposal_stale"
  | "rate_limit" | "kill_switch_block" | "invalid_config";

export interface AuditFields {
  actor?: string; ipHash?: string; ctx?: string; requestId?: string; agent?: string; proposalId?: string;
  paths?: string[]; sizes?: number[]; sha256s?: string[]; commitSha?: string; reason?: string;
}
export type AuditLog = (event: AuditEvent, fields?: AuditFields) => Promise<void>;

const STR_MAX = 200;
const clip = (s: unknown) => String(s).slice(0, STR_MAX);

/** Keeps only the whitelisted keys, as short strings/numbers. Exported for tests. */
export function sanitizeAudit(fields: AuditFields = {}): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const k of ["actor", "ipHash", "ctx", "requestId", "agent", "proposalId", "commitSha", "reason"] as const) {
    if (fields[k] !== undefined) out[k] = clip(fields[k]);
  }
  if (fields.paths) out.paths = fields.paths.slice(0, 20).map(clip);
  if (fields.sha256s) out.sha256s = fields.sha256s.slice(0, 20).map(clip);
  if (fields.sizes) out.sizes = fields.sizes.slice(0, 20).map((n) => Number(n) || 0);
  return out;
}

export const auditDay = (ts: number) => new Date(ts).toISOString().slice(0, 10);

export async function appendAudit(store: StudioStore, event: AuditEvent, fields: AuditFields = {}, now = Date.now()): Promise<void> {
  try {
    const key = `audit/${auditDay(now)}/${String(now).padStart(14, "0")}-${randomBytes(4).toString("hex")}`;
    await store.create(key, { ts: new Date(now).toISOString(), event, ...sanitizeAudit(fields) });
  } catch (e) {
    console.error("studio audit write failed", (e as Error).message);
  }
}

export async function readAudit(store: StudioStore, day: string, limit = 500): Promise<unknown[]> {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return [];
  const keys = (await store.list(`audit/${day}/`)).sort().slice(-limit);
  const out: unknown[] = [];
  for (const k of keys) { const r = await store.get(k); if (r) out.push(r.data); }
  return out;
}

/** Deletes audit days older than `keepDays` (default 90). The only deletion path. */
export async function pruneAudit(store: StudioStore, now = Date.now(), keepDays = 90): Promise<number> {
  const cutoff = auditDay(now - keepDays * 86_400_000);
  let n = 0;
  for (const k of await store.list("audit/")) {
    const day = k.split("/")[1] ?? "";
    if (day && day < cutoff) { await store.delete(k); n++; }
  }
  return n;
}
