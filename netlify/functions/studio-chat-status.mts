// GET /api/studio/chat-status?id=<jobId>[&ack=1]  ->  the job record (status running|done|error, text, activity, proposals, usage).
// 404 { status:"pending" } until the background function has written the job. Jobs live under the caller's own
// session id, so another session cannot read them. ack=1 deletes a finished job.
import type { Config } from "@netlify/functions";
import { guard, studioJson, shielded } from "../lib/studio/guard.ts";
import { JOB_ID, jobKey, type StudioJob } from "../lib/studio/jobs.ts";

export default shielded(async (req: Request, context: unknown) => {
  const g = await guard(req, context, { methods: ["GET"], session: "required" });
  if (g instanceof Response) return g;
  const url = new URL(req.url);
  const id = url.searchParams.get("id") ?? "";
  if (!JOB_ID.test(id)) return studioJson({ error: "Invalid job id" }, 400);
  const key = jobKey(g.sid!, id);
  const rec = await g.store.get<StudioJob>(key);
  if (!rec) return studioJson({ status: "pending" }, 404);
  if (url.searchParams.get("ack") === "1" && rec.data.status !== "running") await g.store.delete(key);
  return studioJson(rec.data);
});

export const config: Config = { path: "/api/studio/chat-status" };
