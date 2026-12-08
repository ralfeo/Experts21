// Job records for background execution, stored in Netlify Blobs and polled by the browser.
import { getStore } from "@netlify/blobs";
import type { StepEvent, TeamPlan, Usage } from "./types.ts";

export interface JobRecord {
  id: string;
  status: "running" | "done" | "error";
  text: string; // response text so far
  activity: Array<{ type: "status" | "tool"; message: string; at: number }>; // recent status lines and calculations
  plan?: TeamPlan;
  model?: string;
  usage?: Usage;
  error?: string;
  startedAt: number;
  updatedAt: number;
}

export interface JobStore {
  get(id: string): Promise<JobRecord | null>;
  set(rec: JobRecord): Promise<void>;
  delete(id: string): Promise<void>;
}

let override: JobStore | null = null;
/** Tests inject an in-memory store; production uses Netlify Blobs. */
export function setJobStore(store: JobStore | null) { override = store; }

export function jobStore(): JobStore {
  if (override) return override;
  const store = getStore({ name: "energyiq-jobs", consistency: "strong" });
  return {
    async get(id) { return (await store.get(id, { type: "json" })) as JobRecord | null; },
    async set(rec) { await store.setJSON(rec.id, rec); },
    async delete(id) { await store.delete(id); },
  };
}

/** Applies step events to a job record and persists it at most every `intervalMs` (plus on completion). */
export function jobRecorder(store: JobStore, id: string, intervalMs = 700) {
  const now = Date.now();
  const rec: JobRecord = { id, status: "running", text: "", activity: [], startedAt: now, updatedAt: now };
  let lastFlush = 0;
  let pending: Promise<void> = Promise.resolve();
  const flush = () => {
    rec.updatedAt = Date.now();
    lastFlush = rec.updatedAt;
    const snapshot = JSON.parse(JSON.stringify(rec)) as JobRecord;
    pending = pending.then(() => store.set(snapshot)).catch((e) => console.error("job flush failed", e));
    return pending;
  };
  return {
    record: rec,
    start: () => flush(),
    onEvent(e: StepEvent) {
      if (e.type === "text") rec.text += e.text;
      else if (e.type === "status") rec.activity.push({ type: "status", message: e.message, at: Date.now() });
      else if (e.type === "tool") rec.activity.push({ type: "tool", message: e.output, at: Date.now() });
      else if (e.type === "done") Object.assign(rec, { status: "done", text: e.text, plan: e.plan, model: e.model, usage: e.usage });
      else if (e.type === "error") Object.assign(rec, { status: "error", error: e.message });
      rec.activity = rec.activity.slice(-20);
      if (e.type === "done" || e.type === "error" || Date.now() - lastFlush >= intervalMs) void flush();
    },
    finish: () => flush(),
  };
}
