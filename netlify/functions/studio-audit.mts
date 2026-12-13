// GET /api/studio/audit?date=YYYY-MM-DD  ->  200 { date, entries: [...] }  (session required; read-only, no delete endpoint)
import type { Config } from "@netlify/functions";
import { auditDay, readAudit } from "../lib/studio/audit.ts";
import { guard, studioJson, shielded } from "../lib/studio/guard.ts";

export default shielded(async (req: Request, context: unknown) => {
  const g = await guard(req, context, { methods: ["GET"], session: "required" });
  if (g instanceof Response) return g;
  const date = new URL(req.url).searchParams.get("date") ?? auditDay(Date.now());
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return studioJson({ error: "date must be YYYY-MM-DD" }, 400);
  return studioJson({ date, entries: await readAudit(g.store, date) });
});

export const config: Config = { path: "/api/studio/audit" };
