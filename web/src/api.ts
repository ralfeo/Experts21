// Talks to the Netlify Functions. Two transports for running a step:
//  - "background" (default): POST to a Netlify Background Function (15-minute limit) and poll Netlify Blobs.
//  - "stream": a synchronous function that streams NDJSON (simpler, but bound by the synchronous time limit).
import type { AppConfig, Progress, Step, StepResult } from "./types";

const PW_KEY = "energyiq.password";
export const getPassword = () => sessionStorage.getItem(PW_KEY) ?? "";
export const setPassword = (pw: string) => (pw ? sessionStorage.setItem(PW_KEY, pw) : sessionStorage.removeItem(PW_KEY));
const authHeaders = (): Record<string, string> => ({ "x-energyiq-password": getPassword() });

export class AuthError extends Error {}
/** Shown when /api cannot be reached (static preview, no server functions) instead of a raw error. */
export const ASK_OFFLINE = "Ask is offline here: needs server functions";

async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(url, { headers: authHeaders(), signal });
  if (res.status === 401) throw new AuthError("Password required");
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.message ?? body.error ?? `${res.status} ${res.statusText}`);
  return body as T;
}

export const fetchConfig = async () => {
  const c = await getJson<AppConfig>("/api/config");
  if (!c || typeof c !== "object" || !c.models) throw new Error("the /api/config function did not answer (static preview without Netlify Functions?)");
  return c;
};
export const fetchAgentInfo = (id: string) => getJson<AgentInfo>(`/api/agent?id=${encodeURIComponent(id)}`);

export interface AgentInfo {
  id: string; name: string; title: string; model: string; modelId: string; definitionPath: string; definition: string;
  skills: { name: string; description: string; path: string; body: string }[];
  knowledge: { path: string; content: string }[];
  research: { path: string }[];
}

const sleep = (ms: number, signal?: AbortSignal) => new Promise<void>((resolve, reject) => {
  const t = setTimeout(resolve, ms);
  signal?.addEventListener("abort", () => { clearTimeout(t); reject(new DOMException("Stopped", "AbortError")); }, { once: true });
});

interface JobRecord { status: "running" | "done" | "error"; text: string; activity: { type: string; message: string }[]; plan?: StepResult["plan"]; model?: string; usage?: StepResult["usage"]; error?: string; updatedAt: number }

async function runBackground(step: Step, onProgress: (p: Progress) => void, signal?: AbortSignal): Promise<StepResult> {
  const jobId = crypto.randomUUID();
  const start = await fetch("/.netlify/functions/step-background", {
    method: "POST", headers: { "content-type": "application/json", ...authHeaders() }, body: JSON.stringify({ jobId, step }), signal,
  });
  if (start.status === 401) throw new AuthError("Password required");
  if (!start.ok && start.status !== 202) throw new Error(`Could not start the background function (${start.status}).`);

  const begun = Date.now();
  let lastSeen = Date.now();
  let lastUpdate = 0;
  for (;;) {
    await sleep(900, signal);
    const res = await fetch(`/api/step-status?id=${jobId}`, { headers: authHeaders(), signal });
    if (res.status === 401) throw new AuthError("Password required");
    if (res.status === 404) {
      if (Date.now() - begun > 60_000) throw new Error("The background function never started. Check that APP_PASSWORD matches, that Netlify Blobs and Background Functions are available on your plan, and the function log (Netlify > Logs > Functions > step-background).");
      continue;
    }
    if (!res.ok) throw new Error(`Status check failed (${res.status}).`);
    const rec = (await res.json()) as JobRecord;
    if (rec.updatedAt !== lastUpdate) { lastUpdate = rec.updatedAt; lastSeen = Date.now(); }
    onProgress({ text: rec.text, activity: rec.activity.map((a) => a.message) });
    if (rec.status === "done" || rec.status === "error") {
      void fetch(`/api/step-status?id=${jobId}&ack=1`, { headers: authHeaders() }).catch(() => {});
      if (rec.status === "error") throw new Error(rec.error ?? "The step failed.");
      return { text: rec.text, plan: rec.plan, model: rec.model ?? "", usage: rec.usage };
    }
    if (Date.now() - lastSeen > 180_000) throw new Error("No progress for 3 minutes: the background function appears to have stopped (time limit or crash). Check the Netlify function log.");
  }
}

async function runStream(step: Step, onProgress: (p: Progress) => void, signal?: AbortSignal): Promise<StepResult> {
  const res = await fetch("/api/step-stream", {
    method: "POST", headers: { "content-type": "application/json", ...authHeaders() }, body: JSON.stringify({ step }), signal,
  });
  if (res.status === 401) throw new AuthError("Password required");
  if (!res.ok || !res.body) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message ?? body.error ?? `Request failed (${res.status}).`);
  }
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buf = "";
  const p: Progress = { text: "", activity: [] };
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });
    let nl: number;
    while ((nl = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, nl).trim();
      buf = buf.slice(nl + 1);
      if (!line) continue;
      const e = JSON.parse(line);
      if (e.type === "text") p.text += e.text;
      else if (e.type === "status") p.activity = [...p.activity, e.message].slice(-20);
      else if (e.type === "tool") p.activity = [...p.activity, e.output].slice(-20);
      else if (e.type === "error") throw new Error(e.message);
      else if (e.type === "done") return { text: e.text, plan: e.plan, model: e.model, usage: e.usage };
      onProgress({ ...p });
    }
  }
  throw new Error("The response ended early. The function probably hit Netlify's synchronous time limit: switch EXECUTION_MODE to background (the default) or ask a narrower question.");
}

export function runStep(transport: AppConfig["transport"], step: Step, onProgress: (p: Progress) => void, signal?: AbortSignal) {
  return transport === "stream" ? runStream(step, onProgress, signal) : runBackground(step, onProgress, signal);
}
