// Storage for the Technical Development Studio: Netlify Blobs store `energyiq-studio`, behind a
// small interface so tests can inject an in-memory fake. Conditional writes (onlyIfNew /
// onlyIfMatch) give compare-and-swap for lockout counters and proposal state changes.
import { getStore } from "@netlify/blobs";

export interface StudioStore {
  get<T = unknown>(key: string): Promise<{ data: T; etag: string } | null>;
  /** Write only if the key does not exist. Returns false if it already did. */
  create(key: string, data: unknown): Promise<boolean>;
  /** Unconditional write. */
  put(key: string, data: unknown): Promise<void>;
  /** Write only if the stored etag still equals `etag`. Returns false on a lost race. */
  cas(key: string, data: unknown, etag: string): Promise<boolean>;
  delete(key: string): Promise<void>;
  list(prefix: string): Promise<string[]>;
}

export const STORE_NAME = "energyiq-studio";

let override: StudioStore | null = null;
/** Tests inject an in-memory store; production uses Netlify Blobs. */
export function setStudioStore(s: StudioStore | null) { override = s; }

export function studioStore(): StudioStore {
  if (override) return override;
  const store = getStore({ name: STORE_NAME, consistency: "strong" });
  return {
    async get<T>(key: string) {
      const r = await store.getWithMetadata(key, { type: "json", consistency: "strong" });
      return r ? { data: r.data as T, etag: r.etag ?? "" } : null;
    },
    async create(key, data) { return (await store.setJSON(key, data, { onlyIfNew: true })).modified; },
    async put(key, data) { await store.setJSON(key, data); },
    async cas(key, data, etag) { return (await store.setJSON(key, data, { onlyIfMatch: etag })).modified; },
    async delete(key) { await store.delete(key); },
    async list(prefix) {
      const keys: string[] = [];
      for await (const page of store.list({ prefix, paginate: true })) for (const b of page.blobs) keys.push(b.key);
      return keys;
    },
  };
}

/** In-memory implementation with real etag semantics (used by tests). */
export class MemoryStudioStore implements StudioStore {
  data = new Map<string, { json: string; etag: number }>();
  private counter = 0;
  async get<T>(key: string) {
    const e = this.data.get(key);
    return e ? { data: JSON.parse(e.json) as T, etag: String(e.etag) } : null;
  }
  async create(key: string, data: unknown) {
    if (this.data.has(key)) return false;
    this.data.set(key, { json: JSON.stringify(data), etag: ++this.counter });
    return true;
  }
  async put(key: string, data: unknown) { this.data.set(key, { json: JSON.stringify(data), etag: ++this.counter }); }
  async cas(key: string, data: unknown, etag: string) {
    const e = this.data.get(key);
    if (!e || String(e.etag) !== etag) return false;
    this.data.set(key, { json: JSON.stringify(data), etag: ++this.counter });
    return true;
  }
  async delete(key: string) { this.data.delete(key); }
  async list(prefix: string) { return [...this.data.keys()].filter((k) => k.startsWith(prefix)); }
}

/** Read-modify-write with compare-and-swap, retrying on a lost race. */
export async function updateJSON<T>(store: StudioStore, key: string, fn: (cur: T | null) => T, retries = 8): Promise<T> {
  for (let i = 0; i < retries; i++) {
    const cur = await store.get<T>(key);
    const next = fn(cur ? cur.data : null);
    const ok = cur ? await store.cas(key, next, cur.etag) : await store.create(key, next);
    if (ok) return next;
  }
  throw new Error("studio store: too much contention");
}
