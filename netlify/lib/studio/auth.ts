// Studio authentication (Step 11): Supabase email + password accounts. Every protected request
// carries the user's Supabase access token (Authorization: Bearer); the server verifies it with
// Supabase and requires role super_admin in public.profiles (read through Row Level Security).
// Kept from the earlier design: CSRF checks, HKDF-derived subkeys for IP hashing, lockout counters
// (now applied to the step-up password check on approve). Secrets and tokens are never logged.
import { createHmac, hkdfSync } from "node:crypto";
import type { AuditLog } from "./audit.ts";
import type { StudioConfig } from "./config.ts";
import type { StudioStore } from "./store.ts";
import { updateJSON } from "./store.ts";
import { bearerToken, verifyAccessToken, verifyPassword as supabasePassword, type AuthUser } from "../supabase-auth.ts";

export const CSRF_HEADER = "x-energyiq-studio";
export const SESSION_MAX_MS = 8 * 3600_000;
export const IDLE_MS = 30 * 60_000;

export interface StudioCtx { deployContext: string; siteId: string; ip: string; requestId: string }

let failDelayMs = 1000;
/** Tests set this to 0; production keeps the 1 s delay per failure. */
export function setFailDelay(ms: number) { failDelayMs = ms; }
const sleep = (ms: number) => (ms > 0 ? new Promise((r) => setTimeout(r, ms)) : Promise.resolve());

/** HKDF-SHA256 subkey, separate per purpose ("iphash"). */
export function subkey(cfg: Pick<StudioConfig, "sessionSecret">, purpose: string): Buffer {
  return Buffer.from(hkdfSync("sha256", Buffer.from(cfg.sessionSecret, "utf8"), Buffer.from("energyiq-studio-v1"), Buffer.from(purpose), 32));
}

export const ipHash = (cfg: Pick<StudioConfig, "sessionSecret">, ip: string) =>
  createHmac("sha256", subkey(cfg, "iphash")).update(ip || "unknown").digest("hex").slice(0, 32);

// ---------- Supabase session ----------
/** sid is the Supabase user id; user carries email and role. */
export type SessionCheck =
  | { ok: true; sid: string; user: AuthUser }
  | { ok: false; reason: string; user?: AuthUser };

/** Valid only for a confirmed Supabase user whose profile role is super_admin. */
export async function validateSession(req: Request, cfg: StudioConfig): Promise<SessionCheck> {
  const token = bearerToken(req);
  if (!token) return { ok: false, reason: "no_token" };
  const r = await verifyAccessToken(cfg.supabase, token);
  if (!r.ok) return { ok: false, reason: r.reason };
  if (r.user.role !== "super_admin") return { ok: false, reason: "not_super_admin", user: r.user };
  return { ok: true, sid: r.user.id, user: r.user };
}

// ---------- CSRF ----------
/** Every state-changing request needs a same-origin Origin, a JSON content type and the custom header. */
export function csrfProblem(req: Request): string | null {
  const origin = req.headers.get("origin");
  if (!origin || origin !== new URL(req.url).origin) return "origin";
  if (!(req.headers.get("content-type") ?? "").toLowerCase().startsWith("application/json")) return "content_type";
  if (req.headers.get(CSRF_HEADER) !== "1") return "header";
  return null;
}

// ---------- lockout ----------
const IP_WINDOW = 15 * 60_000, IP_MAX_FAILS = 5, IP_BASE_LOCK = 15 * 60_000, IP_MAX_LOCK = 24 * 3600_000;
const GLOBAL_WINDOW = 3600_000, GLOBAL_MAX_FAILS = 20, GLOBAL_LOCK = 3600_000;
interface IpLock { fails: number[]; lockedUntil: number; level: number }
interface GlobalLock { fails: number[]; lockedUntil: number }
const ipKey = (h: string) => `lock/ip/${h}`;
const GLOBAL_KEY = "lock/global";

export async function lockState(store: StudioStore, ipH: string, now = Date.now()): Promise<"ip" | "global" | null> {
  const [i, g] = await Promise.all([store.get<IpLock>(ipKey(ipH)), store.get<GlobalLock>(GLOBAL_KEY)]);
  if (g && g.data.lockedUntil > now) return "global";
  if (i && i.data.lockedUntil > now) return "ip";
  return null;
}

/** Records one failed attempt (compare-and-swap counters). Returns which lock, if any, it just triggered. */
export async function recordFailure(store: StudioStore, ipH: string, now = Date.now()): Promise<{ ip: boolean; global: boolean }> {
  const result = { ip: false, global: false };
  await updateJSON<IpLock>(store, ipKey(ipH), (cur) => {
    const rec: IpLock = cur ?? { fails: [], lockedUntil: 0, level: 0 };
    rec.fails = rec.fails.filter((t) => now - t < IP_WINDOW);
    rec.fails.push(now);
    result.ip = false;
    if (rec.fails.length >= IP_MAX_FAILS) {
      rec.lockedUntil = now + Math.min(IP_BASE_LOCK * 2 ** rec.level, IP_MAX_LOCK);
      rec.level += 1;
      rec.fails = [];
      result.ip = true;
    }
    return rec;
  });
  await updateJSON<GlobalLock>(store, GLOBAL_KEY, (cur) => {
    const rec: GlobalLock = cur ?? { fails: [], lockedUntil: 0 };
    rec.fails = rec.fails.filter((t) => now - t < GLOBAL_WINDOW);
    rec.fails.push(now);
    result.global = false;
    if (rec.fails.length >= GLOBAL_MAX_FAILS) { rec.lockedUntil = now + GLOBAL_LOCK; rec.fails = []; result.global = true; }
    return rec;
  });
  return result;
}

async function clearIpFailures(store: StudioStore, ipH: string) {
  await updateJSON<IpLock>(store, ipKey(ipH), () => ({ fails: [], lockedUntil: 0, level: 0 }));
}

// ---------- step-up ----------
interface AuthDeps { cfg: StudioConfig; store: StudioStore; ctx: StudioCtx; log: AuditLog; user?: AuthUser }

/**
 * Step-up re-authentication for approve: the super_admin re-enters their Supabase account password,
 * which Supabase checks. Same lockout counters as before (per IP and global).
 */
export async function stepUp(d: AuthDeps, password: unknown): Promise<"ok" | "bad" | "locked"> {
  if (typeof password !== "string" || !password || password.length > 1000 || !d.user) return "bad";
  const ipH = ipHash(d.cfg, d.ctx.ip);
  const locked = await lockState(d.store, ipH);
  if (locked) { await d.log("lockout", { reason: `blocked_${locked}` }); await sleep(failDelayMs); return "locked"; }
  const r = await supabasePassword(d.cfg.supabase, d.user.email, password, d.user.id);
  if (r !== "ok") {
    const t = await recordFailure(d.store, ipH);
    await d.log("login_fail", { reason: r === "error" ? "stepup_unreachable" : "stepup_bad" });
    if (t.ip) await d.log("lockout", { reason: "ip_locked" });
    if (t.global) await d.log("lockout", { reason: "global_locked" });
    await sleep(failDelayMs);
    return "bad";
  }
  await clearIpFailures(d.store, ipH);
  return "ok";
}
