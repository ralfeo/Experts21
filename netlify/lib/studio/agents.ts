// Thin adapter between the Studio and netlify/lib/team.ts. The ai-integration-engineer adds
// `getStudioAgent(id)` (and `team.technicalAgents`) to team.ts; until then this falls back to
// filtering team.agents by group. Nothing else in the Studio imports team.ts directly.
import * as teamModule from "../team.ts";
import type { Agent } from "../types.ts";

interface TeamExtras {
  getStudioAgent?: (id: string) => Agent | undefined;
  team?: { agents: Agent[]; technicalAgents?: Agent[] };
}
const mod = teamModule as unknown as TeamExtras;
const TECHNICAL_GROUP = "Technical development team";

export function studioRoster(): Agent[] {
  const t = mod.team ?? teamModule.team;
  return t.technicalAgents ?? t.agents.filter((a) => a.group === TECHNICAL_GROUP);
}

/** A technical agent by id, or undefined for anything else (public agents are not Studio agents). */
export function studioAgent(id: string): Agent | undefined {
  if (typeof mod.getStudioAgent === "function") {
    const a = mod.getStudioAgent(id);
    if (a) return a;
  }
  return studioRoster().find((a) => a.id === id);
}

export const studioSystemPrompt = (agent: Agent) => teamModule.buildSystemPrompt(agent);
export const studioModel = (agent: Agent) => teamModule.resolveModel(agent.model);
