// GET /api/studio/session  (Authorization: Bearer <Supabase access token>)
//   200 { authenticated: true, email, role, branch, commitsEnabled, caps }      super_admin
//   200 { authenticated: false, signedIn: true, role: "user" }                   signed in, not authorized
//   200 { authenticated: false }                                                 no or invalid token
// 404 when the Studio is disabled, 503 when misconfigured.
import type { Config } from "@netlify/functions";
import { IDLE_MS } from "../lib/studio/auth.ts";
import { guard, studioJson, shielded } from "../lib/studio/guard.ts";

export default shielded(async (req: Request, context: unknown) => {
  const g = await guard(req, context, { methods: ["GET"], session: "optional" });
  if (g instanceof Response) return g;
  if (!g.sid || !g.user) {
    if (g.deniedUser) { await g.log("authz_denied", { reason: "session_not_super_admin" }); return studioJson({ authenticated: false, signedIn: true, role: g.deniedUser.role }); }
    return studioJson({ authenticated: false });
  }
  return studioJson({ authenticated: true, email: g.user.email, role: g.user.role, idleTimeoutMinutes: IDLE_MS / 60_000, branch: g.cfg.branch, commitsEnabled: g.cfg.commitsEnabled, caps: g.cfg.caps });
});

export const config: Config = { path: "/api/studio/session" };
