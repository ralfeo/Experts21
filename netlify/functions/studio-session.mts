// GET /api/studio/session  ->  200 { authenticated: false } or { authenticated: true, expiresAt, branch, commitsEnabled, caps }
// 404 when the Studio is disabled, 503 when misconfigured.
import type { Config } from "@netlify/functions";
import { IDLE_MS } from "../lib/studio/auth.ts";
import { guard, studioJson, shielded } from "../lib/studio/guard.ts";

export default shielded(async (req: Request, context: unknown) => {
  const g = await guard(req, context, { methods: ["GET"], session: "optional" });
  if (g instanceof Response) return g;
  if (!g.sid) return studioJson({ authenticated: false });
  return studioJson({ authenticated: true, expiresAt: g.expiresAt, idleTimeoutMinutes: IDLE_MS / 60_000, branch: g.cfg.branch, commitsEnabled: g.cfg.commitsEnabled, caps: g.cfg.caps });
});

export const config: Config = { path: "/api/studio/session" };
