// GET /api/step-status?id=<jobId>[&ack=1]: progress of a background step. ack=1 deletes a finished job.
import type { Config } from "@netlify/functions";
import { isAuthorized, JOB_ID, json, unauthorized } from "../lib/http.ts";
import { jobStore } from "../lib/jobs.ts";

export default async (req: Request) => {
  if (!isAuthorized(req)) return unauthorized();
  const url = new URL(req.url);
  const id = url.searchParams.get("id") ?? "";
  if (!JOB_ID.test(id)) return json({ error: "Invalid job id" }, 400);
  const store = jobStore();
  const rec = await store.get(id);
  if (!rec) return json({ status: "pending" }, 404);
  if (url.searchParams.get("ack") === "1" && rec.status !== "running") await store.delete(id);
  return json(rec);
};

export const config: Config = { path: "/api/step-status" };
