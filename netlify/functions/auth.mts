// Public account endpoints (Step 11, Supabase email + password).
//   GET /api/auth/config -> 200 { url, key } (project URL and PUBLISHABLE key; both are public by design)
//                           503 when SUPABASE_URL or SUPABASE_PUBLISHABLE_KEY is missing or malformed
//   GET /api/auth/me     (Authorization: Bearer <access token>)
//                        -> 200 { email, role }  verified with Supabase; role read through Row Level Security
//                           401 no or invalid token, 503 not configured
// Neither endpoint grants anything: every protected Studio request is re-verified on its own.
import type { Config, Context } from "@netlify/functions";
import { bearerToken, loadSupabaseConfig, verifyAccessToken } from "../lib/supabase-auth.ts";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });

export default async (req: Request, _context: Context) => {
  if (req.method !== "GET") return json({ error: "Method not allowed" }, 405);
  const cfg = loadSupabaseConfig();
  if (!cfg) return json({ error: "Accounts are not configured on this deployment." }, 503);
  const path = new URL(req.url).pathname;
  if (path.endsWith("/config")) return json({ url: cfg.url, key: cfg.key });
  const token = bearerToken(req);
  if (!token) return json({ error: "Not signed in" }, 401);
  const r = await verifyAccessToken(cfg, token);
  if (!r.ok) return json({ error: r.reason === "no_profile" ? "Your profile was not found. Ask the administrator to run the profiles setup." : "Not signed in" }, r.reason === "no_profile" ? 403 : 401);
  return json({ email: r.user.email, role: r.user.role });
};

export const config: Config = { path: ["/api/auth/config", "/api/auth/me"] };
