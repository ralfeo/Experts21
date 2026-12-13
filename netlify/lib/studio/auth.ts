// Studio authentication (security spec section 2): scrypt password check, signed __Host- cookie,
// server-side session records in Blobs (8 h max, 30 min idle), CSRF checks, lockout counters
// (compare-and-swap) and HKDF-derived subkeys. Secrets are never logged.
import { createHmac, hkdfSync, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import type { AuditLog } from "./audit.ts";
import type { StudioConfig } from "./config.ts";
import type { StudioStore } from "./store.ts";
import { updateJSON } from "./store.ts";

export const COOKIE_NAME = "__Host-eiq_studio";
export const CSRF_HEADER = "x-energyiq-studio";
export const SESSION_MAX_MS = 8 * 3600_000;
export const IDLE_MS = 30 * 60_000;
const TOUCH_MS = 5 * 60_000;

export interface StudioCtx { deployContext: string; siteId: string; ip: string; requestId: string }

let failDelayMs = 1000;
/** Tests set this to 0; production keeps the 1 s delay per failure. */
export function setFailDelay(ms: number) { failDelayMs = ms; }
const sleep = (ms: number) => (ms > 0 ? new Promise((r) => setTimeout(r, ms)) : Promise.resolve());

const b64u = (b: Buffer) => b.toString("base64url");

/** HKDF-SHA256 subkey, separate per purpose ("session", "iphash"). */
export function subkey(cfg: Pick<StudioConfig, "sessionSecret">, purpose: string): Buffer {
  return Buffer.from(hkdfSync("sha256", Buffer.from(cfg.sessionSecret, "utf8"), Buffer.from("energyiq-studio-v1"), Buffer.from(purpose), 32));
}

export const ipHash = (cfg: Pick<StudioConfig, "sessionSecret">, ip: string) =>
  createHmac("sha256", subkey(cfg, "iphash")).update(ip || "unknown").digest("hex").slice(0, 32);

// ---------- password ----------
const scryptAsync = (pw: string, salt: Buffer, N: number, r: number, p: number) =>
  new Promise<Buffer>((resolve, reject) =>
    scrypt(pw, salt, 32, { N, r, p, maxmem: Math.max(64 * 1024 * 1024, 128 * N * r * 2) }, (e, key) => (e ? reject(e) : resolve(key))));

/** Derives with the stored parameters and compares in constant time. */
export async function verifyPassword(cfg: Pick<StudioConfig, "passwordHash">, password: string): Promise<boolean> {
  const h = cfg.passwordHash;
  const key = await scryptAsync(String(password).normalize("NFKC"), h.salt, h.N, h.r, h.p);
  return key.length === h.hash.length && timingSafeEqual(key, h.hash);
}

// ---------- cookie ----------
export interface CookiePayload { v: 1; sid: string; iat: number; exp: number; ctx: string; site: string }

export function signCookie(cfg: Pick<StudioConfig, "sessionSecret">, payload: CookiePayload): string {
  const body = b64u(Buffer.from(JSON.stringify(payload)));
  const mac = createHmac("sha256", subkey(cfg, "session")).update(body).digest();
  return `${body}.${b64u(mac)}`;
}

export function verifyCookie(cfg: Pick<StudioConfig, "sessionSecret">, token: string, ctx: StudioCtx, now = Date.now()): CookiePayload | null {
  const [body, mac, extra] = token.split(".");
  if (!body || !mac || extra !== undefined) return null;
  const expected = createHmac("sha256", subkey(cfg, "session")).update(body).digest();
  const given = Buffer.from(mac, "base64url");
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  let p: CookiePayload;
  try { p = JSON.parse(Buffer.from(body, "base64url").toString("utf8")); } catch { return null; }
  if (p?.v !== 1 || typeof p.sid !== "string" || typeof p.exp !== "number" || p.exp <= now) return null;
  if (p.ctx !== ctx.deployContext || p.site !== ctx.siteId) return null;
  return p;
}

export const cookieHeader = (value: string, maxAgeSec = SESSION_MAX_MS / 1000) =>
  `${COOKIE_NAME}=${value}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${maxAgeSec}`;
export const clearCookieHeader = () => `${COOKIE_NAME}=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0`;

export function readCookie(req: Request): string | null {
  const raw = req.headers.get("cookie") ?? "";
  for (const part of raw.split(";")) {
    const i = part.indexOf("=");
    if (i > 0 && part.slice(0, i).trim() === COOKIE_NAME) return part.slice(i + 1).trim();
  }
  return null;
}

// ---------- sessions ----------
export interface SessionRecord { iat: number; exp: number; lastSeen: number }

export async function createSession(store: StudioStore, cfg: StudioConfig, ctx: StudioCtx, now = Date.now()): Promise<{ sid: string; cookie: string }> {
  const sid = randomBytes(16).toString("hex");
  const rec: SessionRecord = { iat: now, exp: now + SESSION_MAX_MS, lastSeen: now };
  await store.put(`sessions/${sid}`, rec);
  const cookie = cookieHeader(signCookie(cfg, { v: 1, sid, iat: now, exp: rec.exp, ctx: ctx.deployContext, site: ctx.siteId }));
  return { sid, cookie };
}

export type SessionCheck = { ok: true; sid: string; expiresAt: number } | { ok: false; reason: string };

export async function validateSession(req: Request, cfg: StudioConfig, ctx: StudioCtx, store: StudioStore, now = Date.now()): Promise<SessionCheck> {
  const token = readCookie(req);
  if (!token) return { ok: false, reason: "no_cookie" };
  const p = verifyCookie(cfg, token, ctx, now);
  if (!p) return { ok: false, reason: "bad_cookie" };
  if (!/^[0-9a-f]{32}$/.test(p.sid)) return { ok: false, reason: "bad_cookie" };
  const rec = await store.get<SessionRecord>(`sessions/${p.sid}`);
  if (!rec) return { ok: false, reason: "no_session" };
  if (rec.data.exp <= now) return { ok: false, reason: "expired" };
  if (now - rec.data.lastSeen > IDLE_MS) return { ok: false, reason: "idle" };
  if (now - rec.data.lastSeen > TOUCH_MS) await store.cas(`sessions/${p.sid}`, { ...rec.data, lastSeen: now }, rec.etag); // best effort
  return { ok: true, sid: p.sid, expiresAt: rec.data.exp };
}

export async function destroySession(store: StudioStore, sid: string) { await store.delete(`sessions/${sid}`); }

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

// ---------- login and step-up ----------
interface AuthDeps { cfg: StudioConfig; store: StudioStore; ctx: StudioCtx; log: AuditLog }

/**
 * Shared password gate for login and step-up. The scrypt derivation always runs, so a wrong
 * password, a right password and a locked-out right password cost the same.
 */
async function checkPassword(d: AuthDeps, password: string, failEvent: "login_fail"): Promise<"ok" | "bad" | "locked"> {
  const ipH = ipHash(d.cfg, d.ctx.ip);
  const locked = await lockState(d.store, ipH);
  let ok = false;
  try { ok = await verifyPassword(d.cfg, password); } catch { ok = false; }
  if (locked) {
    await d.log("lockout", { reason: `blocked_${locked}` });
    await sleep(failDelayMs);
    return "locked";
  }
  if (!ok) {
    const t = await recordFailure(d.store, ipH);
    await d.log(failEvent);
    if (t.ip) await d.log("lockout", { reason: "ip_locked" });
    if (t.global) await d.log("lockout", { reason: "global_locked" });
    await sleep(failDelayMs);
    return "bad";
  }
  await clearIpFailures(d.store, ipH);
  return "ok";
}

export interface LoginResult { status: number; body: Record<string, unknown>; cookie?: string }

export async function attemptLogin(d: AuthDeps, password: unknown): Promise<LoginResult> {
  if (typeof password !== "string" || !password || password.length > 1000) {
    await sleep(failDelayMs);
    return { status: 400, body: { error: "Password required." } };
  }
  const r = await checkPassword(d, password, "login_fail");
  if (r === "locked") return { status: 429, body: { error: "Too many attempts. Try again later." } };
  if (r === "bad") return { status: 401, body: { error: "Incorrect password." } };
  const { cookie, sid } = await createSession(d.store, d.cfg, d.ctx);
  await d.log("login_ok", { actor: sid.slice(0, 8) });
  return { status: 200, body: { authenticated: true }, cookie };
}

/** Step-up re-authentication for approve: same lockout counters as login. */
export async function stepUp(d: AuthDeps, password: unknown): Promise<"ok" | "bad" | "locked"> {
  if (typeof password !== "string" || !password || password.length > 1000) return "bad";
  return checkPassword(d, password, "login_fail");
}
