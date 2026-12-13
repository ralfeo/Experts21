// Common front door for every Studio function: fail-closed config (404/503), method, CSRF and
// session checks, in that order, plus audit logging and JSON helpers. Deliberately independent of
// netlify/lib/http.ts so the public API and the Studio cannot affect each other.
import { appendAudit, type AuditEvent, type AuditFields, type AuditLog } from "./audit.ts";
import { csrfProblem, ipHash, validateSession, type StudioCtx } from "./auth.ts";
import { loadStudioConfig, type StudioConfig } from "./config.ts";
import type { AuthUser } from "../supabase-auth.ts";
import { createGithub, type GithubApi } from "./github.ts";
import { studioStore, type StudioStore } from "./store.ts";

export const studioJson = (body: unknown, status = 200, headers: Record<string, string> = {}): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers },
  });

export class BadBody extends Error {}
export async function readBody(req: Request, maxBytes = 1_500_000): Promise<Record<string, unknown>> {
  const text = await req.text();
  if (text.length > maxBytes) throw new BadBody("Request body too large");
  let v: unknown;
  try { v = JSON.parse(text); } catch { throw new BadBody("Request body must be JSON"); }
  if (!v || typeof v !== "object" || Array.isArray(v)) throw new BadBody("Request body must be a JSON object");
  return v as Record<string, unknown>;
}

/** Netlify Functions v2 context -> what the Studio needs. Nothing here is trusted from the request body. */
export function extractCtx(context: unknown): StudioCtx {
  const c = (context ?? {}) as { deploy?: { context?: string }; site?: { id?: string }; ip?: string; requestId?: string; server?: unknown };
  return {
    deployContext: c.deploy?.context ?? process.env.CONTEXT ?? "",
    siteId: c.site?.id ?? process.env.SITE_ID ?? "",
    ip: c.ip ?? "unknown",
    requestId: c.requestId ?? "",
  };
}

export interface Guarded {
  req: Request; cfg: StudioConfig; ctx: StudioCtx; store: StudioStore; github: GithubApi; log: AuditLog;
  sid?: string; user?: AuthUser;
  /** Set when a valid Supabase user is signed in but is not super_admin. */
  deniedUser?: AuthUser;
}

interface GuardOptions { methods: string[]; session: "required" | "optional" | "none"; csrf?: boolean }

export async function guard(req: Request, context: unknown, opts: GuardOptions): Promise<Response | Guarded> {
  const ctx = extractCtx(context);
  const check = loadStudioConfig(ctx.deployContext);
  if (!check.ok) {
    if (check.status === 503) {
      // Reason code goes to the audit log only; the response never says what is wrong.
      try { await appendAudit(studioStore(), "invalid_config", { reason: check.code, ctx: ctx.deployContext, requestId: ctx.requestId }); } catch { /* best effort */ }
      return studioJson({ error: "Studio unavailable" }, 503);
    }
    return studioJson({ error: "Not found" }, 404);
  }
  const cfg = check.cfg;
  const store = studioStore();
  const ipH = ipHash(cfg, ctx.ip);
  const log: AuditLog = (event: AuditEvent, fields: AuditFields = {}) =>
    appendAudit(store, event, { ipHash: ipH, ctx: ctx.deployContext, requestId: ctx.requestId, ...fields });

  if (!opts.methods.includes(req.method)) return studioJson({ error: "Method not allowed" }, 405, { allow: opts.methods.join(", ") });

  if (opts.csrf ?? req.method === "POST") {
    const problem = csrfProblem(req);
    if (problem) { await log("authz_denied", { reason: `csrf_${problem}` }); return studioJson({ error: "Forbidden" }, 403); }
  }

  let sid: string | undefined, user: AuthUser | undefined, deniedUser: AuthUser | undefined;
  if (opts.session !== "none") {
    // Every protected request is verified with Supabase; there is no other way in.
    const s = await validateSession(req, cfg);
    if (s.ok) { sid = s.sid; user = s.user; }
    else {
      deniedUser = s.user;
      if (opts.session === "required") {
        await log("authz_denied", { reason: `session_${s.reason}` });
        return s.reason === "not_super_admin" ? studioJson({ error: "Forbidden" }, 403) : studioJson({ error: "Authentication required" }, 401);
      }
    }
  }
  return { req, cfg, ctx, store, github: createGithub(cfg), log, sid, user, deniedUser };
}

/**
 * Netlify header rules do not apply to Function responses, so every Studio response (errors
 * included) gets Cache-Control: no-store here, and X-Robots-Tag: noindex, nofollow whenever the
 * deploy context is not production.
 */
export function shielded<A extends [Request, unknown]>(handler: (...a: A) => Promise<Response | void>) {
  return async (...a: A): Promise<Response | void> => {
    const res = await handler(...a);
    if (!(res instanceof Response)) return res;
    res.headers.set("cache-control", "no-store");
    if (extractCtx(a[1]).deployContext !== "production") res.headers.set("x-robots-tag", "noindex, nofollow");
    return res;
  };
}
