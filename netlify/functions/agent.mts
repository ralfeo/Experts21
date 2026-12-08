// GET /api/agent?id=<agent>: the agent's full definition, preloaded skills and knowledge documents.
import type { Config } from "@netlify/functions";
import { isAuthorized, json, unauthorized } from "../lib/http.ts";
import { getAgent, resolveModel, team } from "../lib/team.ts";

export default async (req: Request) => {
  if (!isAuthorized(req)) return unauthorized();
  const id = new URL(req.url).searchParams.get("id") ?? "";
  const agent = getAgent(id);
  if (!agent) return json({ error: `Unknown agent '${id}'` }, 404);
  return json({
    id: agent.id,
    name: agent.name,
    title: agent.title,
    model: agent.model,
    modelId: resolveModel(agent.model),
    definitionPath: agent.definitionPath,
    definition: agent.definition,
    skills: agent.skills.map((s) => team.skills[s]),
    knowledge: agent.knowledge,
    research: team.research.map((d) => ({ path: d.path })),
  });
};

export const config: Config = { path: "/api/agent" };
