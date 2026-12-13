// POST /api/step-stream: runs one step synchronously and streams NDJSON progress events.
// Used when EXECUTION_MODE=stream. Subject to Netlify's synchronous function time limit,
// so long team steps are better served by the background transport (the default).
import type { Config, Context } from "@netlify/functions";
import { executeStep } from "../lib/engine.ts";
import { BadRequest, isAuthorized, json, limited, parseStep, readJson, unauthorized } from "../lib/http.ts";
import { enforcePublicLimits } from "../lib/public-limits.ts";

export default async (req: Request, context?: Context) => {
  if (req.method !== "POST") return json({ error: "Use POST" }, 405);
  if (!isAuthorized(req)) return unauthorized();
  let step;
  try {
    step = parseStep(((await readJson(req)) as { step?: unknown })?.step);
  } catch (e) {
    return json({ error: e instanceof BadRequest ? e.message : "Invalid request" }, 400);
  }
  const denied = await enforcePublicLimits(step.kind, context);
  if (denied) return limited(denied);
  const encoder = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      await executeStep(step, (event) => controller.enqueue(encoder.encode(JSON.stringify(event) + "\n")));
      controller.close();
    },
  });
  return new Response(body, { headers: { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store", "x-accel-buffering": "no" } });
};

export const config: Config = { path: "/api/step-stream" };
