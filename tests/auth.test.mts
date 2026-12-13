// Public account endpoints (/api/auth/config, /api/auth/me) against a fake Supabase. No network.
import { afterEach, test } from "node:test";
import assert from "node:assert/strict";
import authFn from "../netlify/functions/auth.mts";
import { loadSupabaseConfig, setSupabaseFetch } from "../netlify/lib/supabase-auth.ts";

const URL_ = "https://proj.supabase.test";
const KEY = "sb_publishable_" + "k".repeat(24);
const TOKENS: Record<string, { id: string; role: string }> = {
  ["eyJa.user." + "u".repeat(30)]: { id: "11111111-1111-4111-8111-111111111111", role: "user" },
  ["eyJa.admin." + "a".repeat(30)]: { id: "22222222-2222-4222-8222-222222222222", role: "super_admin" },
};
const fake = async (input: string | URL | Request, init: RequestInit = {}) => {
  const u = new URL(String(input)); const h = new Headers(init.headers);
  const who = TOKENS[(h.get("authorization") ?? "").slice(7)];
  const j = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s });
  if (!who) return j({}, 401);
  if (u.pathname === "/auth/v1/user") return j({ id: who.id, email: `${who.role}@x.test`, email_confirmed_at: "2026-01-01" });
  return j(u.searchParams.get("id") === `eq.${who.id}` ? [{ role: who.role }] : []);
};
const get = (path: string, token?: string) => authFn(new Request("https://site.test" + path, { headers: token ? { authorization: `Bearer ${token}` } : {} }), {} as any);

afterEach(() => { delete process.env.SUPABASE_URL; delete process.env.SUPABASE_PUBLISHABLE_KEY; setSupabaseFetch(null); });
const configure = () => { process.env.SUPABASE_URL = URL_; process.env.SUPABASE_PUBLISHABLE_KEY = KEY; setSupabaseFetch(fake as typeof fetch); };

test("config returns only the URL and publishable key; 503 when unset or malformed", async () => {
  assert.equal((await get("/api/auth/config")).status, 503);
  process.env.SUPABASE_URL = "Production only"; process.env.SUPABASE_PUBLISHABLE_KEY = KEY;
  assert.equal((await get("/api/auth/config")).status, 503, "the placeholder text is refused");
  configure();
  assert.deepEqual(await (await get("/api/auth/config")).json(), { url: URL_, key: KEY });
});
test("a secret key is never accepted as the publishable key", () => {
  assert.equal(loadSupabaseConfig({ SUPABASE_URL: URL_, SUPABASE_PUBLISHABLE_KEY: "sb_secret_" + "s".repeat(30) } as any), null);
});
test("me verifies the token and reads the role from the profile", async () => {
  configure();
  assert.equal((await get("/api/auth/me")).status, 401);
  assert.equal((await get("/api/auth/me", "eyJa.bad." + "b".repeat(30))).status, 401);
  const [user, admin] = Object.keys(TOKENS);
  assert.deepEqual(await (await get("/api/auth/me", user)).json(), { email: "user@x.test", role: "user" });
  assert.deepEqual(await (await get("/api/auth/me", admin)).json(), { email: "super_admin@x.test", role: "super_admin" });
});
