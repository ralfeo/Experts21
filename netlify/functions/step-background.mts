// POST /.netlify/functions/step-background  { jobId, step }
// A Netlify Background Function (the "-background" file suffix): Netlify answers 202 at once
// and lets this run for up to 15 minutes. Progress is written to Netlify Blobs and the
// browser polls /api/step-status. This is the default transport because a full team
// engagement takes minutes, longer than a synchronous function may run.
import type { Context } from "@netlify/functions";
import { executeStep } from "../lib/engine.ts";
import { isAuthorized, JOB_ID, parseStep, readJson } from "../lib/http.ts";
import { enforcePublicLimits, LIMIT_MESSAGE } from "../lib/public-limits.ts";
import { jobRecorder, jobStore } from "../lib/jobs.ts";

export default async (req: Request, context?: Context) => {
  if (req.method !== "POST" || !isAuthorized(req)) {
    console.warn("step-background: rejected request (method or password)");
    return;
  }
  let jobId: string;
  let raw: { jobId?: unknown; step?: unknown };
  try {
    raw = (await readJson(req)) as typeof raw;
    jobId = String(raw?.jobId ?? "");
    if (!JOB_ID.test(jobId)) throw new Error("invalid jobId");
  } catch (e) {
    console.warn("step-background: bad request", (e as Error).message);
    return;
  }
  const store = jobStore();
  const recorder = jobRecorder(store, jobId);
  await recorder.start();
  try {
    const step = parseStep(raw.step);
    // Netlify has already answered 202, so a refusal is delivered to the browser as the job's error text.
    const denied = await enforcePublicLimits(step.kind, context);
    if (denied) {
      recorder.onEvent({ type: "error", message: denied.message || LIMIT_MESSAGE });
      await recorder.finish();
      return;
    }
    await executeStep(step, recorder.onEvent);
  } catch (e) {
    recorder.onEvent({ type: "error", message: (e as Error).message || "Invalid request" });
  }
  await recorder.finish();
};
