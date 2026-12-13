// POST /api/studio/login  { password }  ->  200 { authenticated: true } + Set-Cookie __Host-eiq_studio
// 400 bad body, 401 wrong password, 403 CSRF check failed, 404 Studio disabled, 429 locked out, 503 misconfigured.
// Every attempt runs scrypt (wrong, right or locked-out cost the same); each failure waits 1 s.
import type { Config } from "@netlify/functions";
import { attemptLogin } from "../lib/studio/auth.ts";
import { pruneAudit } from "../lib/studio/audit.ts";
import { BadBody, guard, readBody, studioJson, shielded } from "../lib/studio/guard.ts";

export default shielded(async (req: Request, context: unknown) => {
  const g = await guard(req, context, { methods: ["POST"], session: "none", csrf: true });
  if (g instanceof Response) return g;
  let body: Record<string, unknown>;
  try { body = await readBody(req, 10_000); } catch (e) { return studioJson({ error: e instanceof BadBody ? e.message : "Bad request" }, 400); }
  const r = await attemptLogin(g, body.password);
  if (r.status === 200) void pruneAudit(g.store).catch(() => {});
  return studioJson(r.body, r.status, r.cookie ? { "set-cookie": r.cookie } : {});
});

export const config: Config = { path: "/api/studio/login" };
