// Usage limits for the open public demo (no APP_PASSWORD). Fixed-window counters in the Netlify Blobs
// store `energyiq-public`, updated with compare-and-swap (onlyIfNew / onlyIfMatch). Clients are keyed
// by an HMAC-SHA256 of the Netlify-provided client IP; the raw IP is never stored or logged.
import { createHmac } from "node:crypto";
import { getStore } from "@netlify/blobs";
import { type StudioStore, updateJSON } from "./studio/store.ts";

export const PUBLIC_STORE_NAME = "energyiq-public";
export const LIMIT_MESSAGE = "The public demo limit has been reached. Please try again later.";
export const UNAVAILABLE_MESSAGE = "Usage limits are temporarily unavailable. Please try again later.";

export type PublicStore = StudioStore;
let override: PublicStore | null = null;
/** Tests inject an in-memory store; production uses Netlify Blobs. */
export function setPublicStore(s: PublicStore | null) { override = s; }

export function publicStore(): PublicStore {
  if (override) return override;
  const store = getStore({ name: PUBLIC_STORE_NAME, consistency: "strong" });
  return {
    async get<T>(key: string) {
      const r = await store.getWithMetadata(key, { type: "json", consistency: "strong" });
      return r ? { data: r.data as T, etag: r.etag ?? "" } : null;
    },
    async create(key, data) { return (await store.setJSON(key, data, { onlyIfNew: true })).modified; },
    async put(key, data) { await store.setJSON(key, data); },
    async cas(key, data, etag) { return (await store.setJSON(key, data, { onlyIfMatch: etag })).modified; },
    async delete(key) { await store.delete(key); },
    async list() { return []; },
  };
}

const intEnv = (name: string, fallback: number) => {
  const n = Number.parseInt(process.env[name] ?? "", 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
};
export const publicLimits = () => ({
  stepsPerIpHour: intEnv("PUBLIC_STEPS_PER_IP_HOUR", 30),
  dailyStepCap: intEnv("PUBLIC_DAILY_STEP_CAP", 400),
  teamRunsPerIpDay: intEnv("PUBLIC_TEAM_RUNS_PER_IP_DAY", 3),
  dailyTeamCap: intEnv("PUBLIC_DAILY_TEAM_CAP", 25),
});

/** HMAC of the client IP. Set PUBLIC_LIMIT_SALT (server-side) so hashes cannot be reversed by enumerating IPs. */
export function clientKey(ip: string): string {
  return createHmac("sha256", process.env.PUBLIC_LIMIT_SALT || "energyiq-public-v1").update(ip).digest("hex").slice(0, 32);
}

const HOUR = 3_600_000;
const DAY = 86_400_000;

/** Takes one unit from a fixed window if below `cap`. Returns seconds until the window resets when full. */
async function take(store: PublicStore, key: string, cap: number, windowMs: number, now: number): Promise<number | null> {
  const start = Math.floor(now / windowMs) * windowMs;
  let allowed = false;
  await updateJSON<{ n: number }>(store, `${key}/${start}`, (cur) => {
    const n = cur?.n ?? 0;
    allowed = n < cap;
    return { n: allowed ? n + 1 : n };
  });
  return allowed ? null : Math.max(1, Math.ceil((start + windowMs - now) / 1000));
}

export interface Denied { status: 429 | 503; message: string; retryAfter: number }

/**
 * Charges one model step (and, for the orchestrator's planning step, one team run) against the limits.
 * Returns null when allowed. When no Netlify context is supplied (unit tests calling a handler
 * directly) nothing is enforced; Netlify always supplies one. If the store fails, it fails closed.
 */
export async function enforcePublicLimits(stepKind: string, context: { ip?: string } | undefined, now = Date.now()): Promise<Denied | null> {
  if (!context) return null;
  const lim = publicLimits();
  const id = clientKey(context.ip || "unknown");
  try {
    const store = publicStore();
    const checks: Array<[string, number, number]> = [];
    if (stepKind === "plan") checks.push([`team/ip/${id}`, lim.teamRunsPerIpDay, DAY]);
    checks.push([`steps/ip/${id}`, lim.stepsPerIpHour, HOUR]);
    if (stepKind === "plan") checks.push(["team/all", lim.dailyTeamCap, DAY]);
    checks.push(["steps/all", lim.dailyStepCap, DAY]);
    for (const [key, cap, win] of checks) {
      const retry = await take(store, key, cap, win, now);
      if (retry !== null) return { status: 429, message: LIMIT_MESSAGE, retryAfter: retry };
    }
    return null;
  } catch (e) {
    console.error("public limits store error:", (e as Error).message);
    return { status: 503, message: UNAVAILABLE_MESSAGE, retryAfter: 60 };
  }
}
