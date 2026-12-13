// Supabase authentication for protected server routes (Step 11).
// Uses only the project URL and the PUBLISHABLE key (safe to expose). No Supabase secret key is needed:
//   1. the user's access token is verified by Supabase itself (GET /auth/v1/user), which rejects
//      forged, expired or signed-out tokens;
//   2. the role is read from public.profiles WITH THE USER'S OWN TOKEN, so Row Level Security applies
//      (a user can read only their own row and cannot change it).
// Every check fails closed: any network error, unexpected shape or timeout means "not authorized".

export interface SupabaseConfig { url: string; key: string }
export type Role = "user" | "super_admin";
export interface AuthUser { id: string; email: string; role: Role }
export type TokenCheck = { ok: true; user: AuthUser } | { ok: false; reason: string };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const JWT = /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/;
const TIMEOUT_MS = 6000;

export function loadSupabaseConfig(env: NodeJS.ProcessEnv = process.env): SupabaseConfig | null {
  const raw = (env.SUPABASE_URL ?? "").trim().replace(/\/+$/, "");
  const key = (env.SUPABASE_PUBLISHABLE_KEY ?? "").trim();
  let u: URL;
  try { u = new URL(raw); } catch { return null; }
  const localTest = env.SUPABASE_ALLOW_HTTP_FOR_TESTS === "true" && u.hostname === "127.0.0.1";
  if ((u.protocol !== "https:" && !localTest) || u.pathname !== "/" || u.search || u.hash || u.username) return null;
  // Publishable keys (sb_publishable_...) or the legacy anon JWT. A secret key here is refused.
  if (!/^sb_publishable_[A-Za-z0-9_-]{10,}$/.test(key) && !JWT.test(key)) return null;
  return { url: u.origin, key };
}

export function bearerToken(req: Request): string | null {
  const h = req.headers.get("authorization") ?? "";
  const m = /^Bearer ([A-Za-z0-9_.-]{20,4096})$/.exec(h);
  return m && JWT.test(m[1]) ? m[1] : null;
}

const timed = (ms = TIMEOUT_MS) => AbortSignal.timeout(ms);
let fetchOverride: typeof fetch | null = null;
/** Tests inject a fake Supabase. */
export function setSupabaseFetch(f: typeof fetch | null) { fetchOverride = f; }
const doFetch: typeof fetch = (...a) => (fetchOverride ?? fetch)(...a);

/** Verifies an access token with Supabase and reads the caller's role through RLS. */
export async function verifyAccessToken(cfg: SupabaseConfig, token: string, f: typeof fetch = doFetch): Promise<TokenCheck> {
  if (!JWT.test(token)) return { ok: false, reason: "malformed" };
  const headers = { apikey: cfg.key, authorization: `Bearer ${token}` };
  let user: { id?: unknown; email?: unknown; email_confirmed_at?: unknown; is_anonymous?: unknown };
  try {
    const r = await f(`${cfg.url}/auth/v1/user`, { headers, signal: timed() });
    if (r.status === 401 || r.status === 403) return { ok: false, reason: "invalid_token" };
    if (!r.ok) return { ok: false, reason: `auth_${r.status}` };
    user = await r.json();
  } catch { return { ok: false, reason: "auth_unreachable" }; }
  if (typeof user?.id !== "string" || !UUID.test(user.id) || typeof user.email !== "string") return { ok: false, reason: "bad_user" };
  if (user.is_anonymous === true) return { ok: false, reason: "anonymous" };
  if (!user.email_confirmed_at) return { ok: false, reason: "unconfirmed" };

  let rows: unknown;
  try {
    const r = await f(`${cfg.url}/rest/v1/profiles?select=role&id=eq.${user.id}`, { headers: { ...headers, accept: "application/json" }, signal: timed() });
    if (!r.ok) return { ok: false, reason: `profile_${r.status}` };
    rows = await r.json();
  } catch { return { ok: false, reason: "profile_unreachable" }; }
  if (!Array.isArray(rows) || rows.length !== 1) return { ok: false, reason: "no_profile" };
  const role = (rows[0] as { role?: unknown }).role;
  if (role !== "user" && role !== "super_admin") return { ok: false, reason: "bad_role" };
  return { ok: true, user: { id: user.id, email: user.email, role } };
}

/** Step-up re-authentication: checks the account password with Supabase. True only for the same user. */
export async function verifyPassword(cfg: SupabaseConfig, email: string, password: string, expectId: string, f: typeof fetch = doFetch): Promise<"ok" | "bad" | "error"> {
  try {
    const r = await f(`${cfg.url}/auth/v1/token?grant_type=password`, {
      method: "POST", headers: { apikey: cfg.key, "content-type": "application/json" },
      body: JSON.stringify({ email, password }), signal: timed(),
    });
    if (r.status === 400 || r.status === 401 || r.status === 403) return "bad";
    if (!r.ok) return "error";
    const j = await r.json() as { user?: { id?: unknown } };
    return j?.user?.id === expectId ? "ok" : "bad";
  } catch { return "error"; }
}
