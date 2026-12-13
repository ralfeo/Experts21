// Browser side of Supabase email + password accounts (Step 11).
// - Loaded lazily: only #/account, #/studio and email-link callbacks pull in @supabase/auth-js, so the
//   public pages (intro, challenge, landing, Operations Center, chat, workforce) never load it.
// - The project URL and PUBLISHABLE key come from /api/auth/config at runtime (public by design).
// - Flow "implicit": email links return to the site root with #access_token=… so a confirmation link
//   works even when opened on another device or browser.
// The browser never decides access: every protected request is re-verified on the server.
import type { GoTrueClient } from "@supabase/auth-js";

export type AuthClient = GoTrueClient;
export type CallbackKind = "signup" | "recovery" | "email_change" | "magiclink" | "invite" | "error" | null;

/** True when the URL fragment is a Supabase email-link callback rather than an app route. */
export function isAuthCallback(hash: string): boolean {
  return /(^|[#&])(access_token|error_code|error_description)=/.test(hash.replace(/^#\/?/, "#"));
}

// Read once, before the client consumes and clears the fragment.
const initial = (() => {
  if (typeof location === "undefined" || !isAuthCallback(location.hash)) return { kind: null as CallbackKind, error: "" };
  const p = new URLSearchParams(location.hash.replace(/^#\/?/, ""));
  if (p.get("error") || p.get("error_code")) return { kind: "error" as CallbackKind, error: (p.get("error_description") ?? "The link is invalid or has expired.").replace(/\+/g, " ") };
  const t = p.get("type");
  return { kind: (t === "signup" || t === "recovery" || t === "email_change" || t === "magiclink" || t === "invite" ? t : "signup") as CallbackKind, error: "" };
})();
export const callbackAtLoad = initial;

let client: Promise<AuthClient | null> | null = null;

/** Returns the auth client, or null when accounts are not configured on this deployment. */
export function getAuth(): Promise<AuthClient | null> {
  client ??= (async () => {
    const r = await fetch("/api/auth/config", { cache: "no-store" });
    if (!r.ok) return null;
    const c = (await r.json()) as { url?: string; key?: string };
    if (!c.url || !c.key || !/^https:\/\//.test(c.url)) return null;
    const { AuthClient } = await import("@supabase/auth-js");
    const a = new AuthClient({
      url: `${c.url}/auth/v1`, headers: { apikey: c.key }, storageKey: "eiq-auth",
      autoRefreshToken: true, persistSession: true, detectSessionInUrl: true, flowType: "implicit",
    });
    await a.initialize();
    return a;
  })().catch(() => null);
  return client;
}

/** Current access token (refreshed by the client when needed), or null when signed out. */
export async function accessToken(): Promise<string | null> {
  const a = await getAuth();
  if (!a) return null;
  const { data } = await a.getSession();
  return data.session?.access_token ?? null;
}

/** Where email links send people back to: the site root (must be in Supabase's redirect URL list). */
export const redirectTo = () => `${location.origin}/`;
