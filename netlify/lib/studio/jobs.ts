// Studio chat job records in the Studio store (not the public jobs store). Key: chat/<sid>/<jobId>,
// written with onlyIfNew, so a replayed jobId cannot overwrite another job.
import type { StepEvent, Usage } from "../types.ts";
import type { StudioStore } from "./store.ts";

export const JOB_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export const jobKey = (sid: string, id: string) => `chat/${sid}/${id}`;

export interface StudioJob {
  id: string;
  status: "running" | "done" | "error";
  text: string;
  activity: Array<{ type: "status" | "tool"; message: string; at: number }>;
  proposals: Array<{ id: string; contentHash: string }>;
  model?: string;
  usage?: Usage;
  error?: string;
  code?: string; // e.g. "rate_limited"
  httpStatus?: number; // 429 for caps
  startedAt: number;
  updatedAt: number;
}

export function newJob(id: string): StudioJob {
  const now = Date.now();
  return { id, status: "running", text: "", activity: [], proposals: [], startedAt: now, updatedAt: now };
}

/** Applies events to a job record and persists it at most every `intervalMs` (and on completion). */
export function studioJobRecorder(store: StudioStore, key: string, job: StudioJob, intervalMs = 700) {
  let last = 0;
  let pending: Promise<void> = Promise.resolve();
  const flush = () => {
    job.updatedAt = Date.now();
    last = job.updatedAt;
    const snap = JSON.parse(JSON.stringify(job)) as StudioJob;
    pending = pending.then(() => store.put(key, snap)).catch((e) => console.error("studio job flush failed", (e as Error).message));
    return pending;
  };
  return {
    job,
    onEvent(e: StepEvent) {
      if (e.type === "text") job.text += e.text;
      else if (e.type === "status") job.activity.push({ type: "status", message: e.message, at: Date.now() });
      else if (e.type === "tool") job.activity.push({ type: "tool", message: `${e.name}: ${e.input}`, at: Date.now() });
      job.activity = job.activity.slice(-20);
      if (Date.now() - last >= intervalMs) void flush();
    },
    flush,
  };
}
