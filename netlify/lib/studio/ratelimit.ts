// Daily caps (UTC day) kept as counters in the Studio store, updated with compare-and-swap.
import type { StudioStore } from "./store.ts";
import { updateJSON } from "./store.ts";

export type Counter = "chats" | "tokens" | "proposals" | "approvals";
const day = (now: number) => new Date(now).toISOString().slice(0, 10);
const key = (c: Counter, now: number) => `rate/${c}/${day(now)}`;

export async function used(store: StudioStore, c: Counter, now = Date.now()): Promise<number> {
  return (await store.get<{ n: number }>(key(c, now)))?.data.n ?? 0;
}

/** Takes one unit if the cap allows. Returns ok=false (and takes nothing) when the cap is reached. */
export async function consume(store: StudioStore, c: Counter, cap: number, now = Date.now()): Promise<{ ok: boolean; used: number }> {
  let allowed = false;
  const next = await updateJSON<{ n: number }>(store, key(c, now), (cur) => {
    const n = cur?.n ?? 0;
    allowed = n < cap;
    return { n: allowed ? n + 1 : n };
  });
  return { ok: allowed, used: next.n };
}

/** Adds usage unconditionally (tokens are counted after the fact, from the API's usage). */
export async function addUsage(store: StudioStore, c: Counter, amount: number, now = Date.now()): Promise<number> {
  const next = await updateJSON<{ n: number }>(store, key(c, now), (cur) => ({ n: (cur?.n ?? 0) + Math.max(0, Math.round(amount)) }));
  return next.n;
}
