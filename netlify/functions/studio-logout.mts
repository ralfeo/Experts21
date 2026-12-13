// POST /api/studio/logout  ->  200 { authenticated: false }. Records the sign-out in the audit log.
// The browser ends the Supabase session itself (signOut revokes the refresh token); this endpoint
// also clears the retired password-session cookie if an old browser still holds one.
import type { Config } from "@netlify/functions";
import { guard, studioJson, shielded } from "../lib/studio/guard.ts";

const CLEAR_LEGACY = "__Host-eiq_studio=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0";

export default shielded(async (req: Request, context: unknown) => {
  const g = await guard(req, context, { methods: ["POST"], session: "optional", csrf: true });
  if (g instanceof Response) return g;
  if (g.sid) await g.log("logout", { actor: g.sid.slice(0, 8) });
  return studioJson({ authenticated: false }, 200, { "set-cookie": CLEAR_LEGACY });
});

export const config: Config = { path: "/api/studio/logout" };
