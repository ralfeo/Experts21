// GET /api/studio/roster  ->  200 { agents: [{ id, name, title, purpose, model, color, group }] }  (technical agents only)
// Without a session this answers 404, like an unknown route.
import type { Config } from "@netlify/functions";
import { studioRoster } from "../lib/studio/agents.ts";
import { guard, studioJson, shielded } from "../lib/studio/guard.ts";

export default shielded(async (req: Request, context: unknown) => {
  const g = await guard(req, context, { methods: ["GET"], session: "optional" });
  if (g instanceof Response) return g;
  if (!g.sid) { await g.log("authz_denied", { reason: "roster_no_session" }); return studioJson({ error: "Not found" }, 404); }
  return studioJson({ agents: studioRoster().map((a) => ({ id: a.id, name: a.name, title: a.title, purpose: a.purpose, model: a.model, color: a.color, group: a.group })) });
});

export const config: Config = { path: "/api/studio/roster" };
