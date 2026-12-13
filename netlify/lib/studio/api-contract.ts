// Studio API contract (types only; import with `import type`). STABLE: additive changes only.
//
// Base rules (all endpoints)
//  - Same origin. Session = HttpOnly cookie `__Host-eiq_studio` (set by login; the browser sends it automatically,
//    JS never reads it). Use fetch(..., { credentials: "same-origin" }).
//  - Every POST must send: Content-Type: application/json, header `x-energyiq-studio: 1`, and the browser's own
//    Origin (automatic). Otherwise 403 { error: "Forbidden" }.
//  - Responses are JSON with Cache-Control: no-store (and X-Robots-Tag: noindex outside production).
//  - 404 { error: "Not found" } on every endpoint = Studio disabled (or, for roster, no session): show "unavailable".
//  - 503 { error: "Studio unavailable" } = misconfigured: show "unavailable"; no detail is ever given.
//  - 401 { error: "Authentication required" } = no/expired session (8 h max, 30 min idle): show the login screen.
//  - 405 { error } wrong method. 400 { error } bad body.
//
// Endpoints
//  GET  /api/studio/session
//       200 SessionResponse                                   (no session needed)
//  Authentication: every request sends Authorization: Bearer <Supabase access token>. The server verifies
//  it with Supabase and requires role super_admin in public.profiles (403 for a signed-in ordinary user).
//  There is no password login endpoint any more (the former /api/studio/login is removed).
//  POST /api/studio/logout         body {} (any JSON object)
//       200 { authenticated: false } + cookie cleared
//  GET  /api/studio/roster         (session)
//       200 { agents: StudioAgent[] }   technical agents only
//  POST /.netlify/functions/studio-chat-background   (session; Netlify answers 202 with an empty body at once)
//       body { jobId: uuid-v4 (client generated), agent: StudioAgent.id, messages: ChatTurn[] }
//       messages: 1..40 turns, each <= 20000 chars, first and last role "user". Errors are NOT returned here:
//       poll chat-status; a rejected request leaves the job as 404 pending.
//  GET  /api/studio/chat-status?id=<jobId>[&ack=1]   (session)
//       200 StudioJob (poll every ~1 s until status != "running"; ack=1 deletes a finished job)
//       404 { status: "pending" } until the background function has written the job (keep polling ~10 s, then give up)
//       A cap hit shows as 200 { status: "error", code: "rate_limited", httpStatus: 429 }.
//  GET  /api/studio/proposals      (session)
//       200 { proposals: ProposalSummary[] }  newest first
//  GET  /api/studio/proposals/:id  (session)
//       200 { proposal: ProposalView }  (diffs and per-file SHA-256; no file bodies) | 404
//  POST /api/studio/proposals/:id/approve   body { password, contentHash, confirmHighImpact? }
//       200 { status: "committed", commitSha, branch }
//       Errors are ApprovalError { error, code } :
//         401 password_incorrect | 403 commits_disabled | branch_refused | 404 not_found
//         409 content_hash_required | content_hash_mismatch | already_processed | stale | high_impact_confirmation_required
//         422 revalidation_failed | 429 locked | rate_limited | 502 commit_failed
//       contentHash must be the one shown by GET proposal. Send confirmHighImpact: true only after the user
//       confirms a second time, when any file has highImpact: true.
//  POST /api/studio/proposals/:id/reject    body {}
//       200 { status: "rejected" } | 404 | 409 already_processed
//  GET  /api/studio/audit?date=YYYY-MM-DD   (session; default today, UTC)
//       200 { date, entries: AuditEntry[] }   read-only; there is no delete endpoint
//
// There is NO endpoint that creates a proposal: agents create them with the propose_change tool during chat; the
// ids appear in StudioJob.proposals.

export interface SessionResponse {
  authenticated: boolean;
  /** true when a valid Supabase user is signed in but is not super_admin (authenticated stays false) */
  signedIn?: boolean; email?: string; role?: "user" | "super_admin";
  /** present when authenticated */
  expiresAt?: number; idleTimeoutMinutes?: number; branch?: string; commitsEnabled?: boolean;
  caps?: { tokens: number; chats: number; proposals: number; approvals: number };
}

export interface StudioAgent { id: string; name: string; title: string; purpose: string; model: string; color: string; group: string }
export interface ChatTurn { role: "user" | "assistant"; content: string }

export interface StudioJob {
  id: string;
  status: "running" | "done" | "error";
  /** streamed answer text so far */
  text: string;
  /** last 20 status / tool lines, e.g. "read_repo_file: docs/x.md" */
  activity: Array<{ type: "status" | "tool"; message: string; at: number }>;
  /** proposals created during this turn; fetch each with GET proposals/:id */
  proposals: Array<{ id: string; contentHash: string }>;
  model?: string;
  usage?: { input_tokens: number; output_tokens: number; cache_read_input_tokens: number; cache_creation_input_tokens: number };
  error?: string; code?: string; httpStatus?: number;
  startedAt: number; updatedAt: number;
}

export type ProposalStatus = "pending" | "approving" | "committed" | "stale" | "rejected" | "expired" | "failed";

export interface ProposalSummary {
  id: string; status: ProposalStatus; createdAt: number; expiresAt: number; agent: string; summary: string;
  contentHash: string; commitSha?: string;
  files: Array<{ path: string; op: "create" | "update" | "delete"; bytes: number; highImpact: boolean }>;
}

export interface ProposalView {
  id: string; status: ProposalStatus; createdAt: number; expiresAt: number; approvingAt?: number;
  agent: string; branch: string; baseCommit: string; summary: string; contentHash: string; commitSha?: string; reason?: string;
  files: Array<{
    path: string; op: "create" | "update" | "delete"; bytes: number; sha256: string; highImpact: boolean;
    baseSha: string | null;
    /** unified diff: render as escaped plain text only (never as HTML) */
    diff: string;
  }>;
}

export interface ApprovalError { error: string; code: string; status?: ProposalStatus; errors?: unknown[]; reason?: string }

export interface AuditEntry { ts: string /* ISO 8601 */; event: string; actor?: string; ipHash?: string; ctx?: string; requestId?: string; agent?: string; proposalId?: string; paths?: string[]; sizes?: number[]; sha256s?: string[]; commitSha?: string; reason?: string }
