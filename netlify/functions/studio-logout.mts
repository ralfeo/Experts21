// POST /api/studio/logout  ->  200 { authenticated: false }; deletes the session record and clears the cookie.
import type { Config } from "@netlify/functions";
import { clearCookieHeader, destroySession } from "../lib/studio/auth.ts";
import { guard, studioJson, shielded } from "../lib/studio/guard.ts";

export default shielded(async (req: Request, context: unknown) => {
  const g = await guard(req, context, { methods: ["POST"], session: "optional", csrf: true });
  if (g instanceof Response) return g;
  if (g.sid) { await destroySession(g.store, g.sid); await g.log("logout", { actor: g.sid.slice(0, 8) }); }
  return studioJson({ authenticated: false }, 200, { "set-cookie": clearCookieHeader() });
});

export const config: Config = { path: "/api/studio/logout" };
