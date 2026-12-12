// Access to the compiled EnergyIQ team and assembly of each agent's system prompt.
import data from "./generated/team-data.ts";
import type { Agent, Doc, ModelTier, TeamData } from "./types.ts";

/** Who may call an agent: public SMEs (Expert Chat) or technical agents (Studio session only). */
export type Audience = "public" | "technical";
export interface ClassifiedAgent extends Agent { audience: Audience }
/** Compiled team. `agents` holds PUBLIC agents only; technical agents are server-side under `technicalAgents`. */
export interface CompiledTeam extends TeamData { agents: ClassifiedAgent[]; technicalAgents: ClassifiedAgent[] }

export const team: CompiledTeam = data;

/** Public lookup (Expert Chat, /api/agent, team plans). Technical or unknown ids both return undefined. */
export function getPublicAgent(id: string): ClassifiedAgent | undefined {
  return team.agents.find((a) => a.id === id && a.audience === "public");
}

/**
 * Studio lookup: technical agents only. Call it ONLY after the Studio session check has passed
 * (security spec §3b); it performs no authorization itself.
 */
export function getStudioAgent(id: string): ClassifiedAgent | undefined {
  return team.technicalAgents.find((a) => a.id === id && a.audience === "technical");
}

/** Technical agents for the authenticated Studio roster. */
export function studioAgents(): ClassifiedAgent[] {
  return team.technicalAgents.filter((a) => a.audience === "technical");
}

/** @deprecated Use getPublicAgent (or getStudioAgent behind a Studio session). Kept as the public lookup. */
export const getAgent = getPublicAgent;

/** opus/sonnet/haiku in each agent's frontmatter -> current Claude model IDs (overridable per tier). */
export function resolveModel(tier: ModelTier): string {
  const defaults: Record<ModelTier, string> = { opus: "claude-opus-5-5", sonnet: "claude-sonnet-5-5", haiku: "claude-haiku-5-5" };
  const env = process.env[`MODEL_${tier.toUpperCase()}`]?.trim();
  return env || defaults[tier];
}

/** Documents a public team plan may attach: public agents' knowledge and shared research. Never technical knowledge. */
export function allDocs(): Doc[] {
  return [...team.agents.filter((a) => a.audience === "public").flatMap((a) => a.knowledge), ...team.research];
}

const docBlock = (d: Doc) => `<document path="${d.path}">\n${d.content}\n</document>`;

export type PromptMode = "chat" | "team-expert" | "team-plan" | "team-synthesis" | "team-audit";

/**
 * The agent's system prompt in the web app: its own definition body (identity,
 * responsibilities, response format, guardrails), every skill its frontmatter
 * preloads, its knowledge folder and the shared research. This is the same
 * material Claude Code gives the subagent; only the runtime note differs.
 * Kept byte-stable per agent so prompt caching works.
 */
export function buildSystemPrompt(agent: Agent): string {
  const skills = agent.skills.map((s) => team.skills[s]).filter(Boolean);
  const runtime = [
    "# Runtime context: EnergyIQ Expert Chat (web application)",
    "You are running inside the EnergyIQ Expert Chat web application, not inside Claude Code. The rest of this prompt is your agent definition from the EnergyIQ repository, unchanged.",
    "Differences from the Claude Code environment:",
    "- You have no file, shell, web or delegation tools here (Read, Grep, Glob, Bash, WebSearch, WebFetch and Agent are unavailable). Do not claim to have opened files, searched the web or contacted other experts.",
    "- Your **Step 0 knowledge review has been done for you**: every document in your knowledge folder (`knowledge/" + agent.id + "/`) and the shared research base (`docs/research/`) is included in full at the end of this prompt. Review them before answering and list the ones you actually used in your \"Knowledge documents used\" table, citing their paths.",
    "- For arithmetic, use the `calculate` tool instead of computing in your head (it replaces `python3` from the Claude Code setup). Batch related calculations into one call. Show the key formulas in your answer.",
    "- If information you need is not in your knowledge base or the user's message, say so and label any assumption [HYPOTHETICAL]. Public facts you recall but cannot verify here must be labeled as such.",
    "- You support human decision-making. Never present simulated savings as guaranteed, never claim to execute trades, nominations or purchases, and never ask for or reveal confidential utility data, credentials or API keys.",
    "- Format answers in GitHub-flavored Markdown (headings, tables, bullet lists). Keep them as long as the question needs and no longer.",
  ].join("\n");
  return [
    runtime,
    "# Agent definition (" + agent.definitionPath + ")",
    agent.body,
    "# Preloaded skills",
    ...skills.map((s) => `<skill name="${s.name}" path="${s.path}">\n${s.body}\n</skill>`),
    "# Knowledge base (Step 0 materials)",
    `## Your knowledge folder: knowledge/${agent.id}/ (${agent.knowledge.length} document${agent.knowledge.length === 1 ? "" : "s"})`,
    ...agent.knowledge.map(docBlock),
    `## Shared research: docs/research/ (${team.research.length} documents)`,
    ...team.research.map(docBlock),
  ].join("\n\n");
}

/** Mode-specific instructions, sent as the first part of the user turn (keeps the system prompt cacheable). */
export function modeInstructions(agent: Agent, mode: PromptMode): string {
  switch (mode) {
    case "chat":
      return agent.id === "orchestrator"
        ? "[Direct chat] The user is talking to you directly. In this mode you cannot delegate to other experts: answer from your own expertise, and when a question needs the team, say which experts you would involve and suggest the user use **Ask the Whole Team**."
        : "[Direct chat] The user is talking to you directly through the EnergyIQ web app.";
    case "team-expert":
      return "[Team mode] Olivia (the orchestrator) has delegated part of a team question to you. Answer only your brief, in your own voice and response format, concisely (aim for under 600 words plus tables). Put every number in a table or formula so the calculation-auditor can verify it, label facts [VERIFIED]/[CONTEXT]/[HYPOTHETICAL], flag conflicts with other experts' inputs, and end with your \"Knowledge documents used\" table.";
    case "team-audit":
      return "[Team mode: verification] You are the mandatory verification step before Olivia publishes. Recompute every number in the expert inputs below from the original inputs with the `calculate` tool (not from the experts' intermediate results). Return a PASS/FAIL table (item, expert, reported value, recomputed value, PASS/FAIL, correction) and a one-line overall verdict.";
    case "team-plan":
      return "[Team mode: triage] Plan the team engagement for the question below following your multi-agent-orchestration skill. Choose the minimum set of experts who are genuinely needed, assign each a self-contained brief (inputs, the exact question, the output you need) and a stage that respects the dependency order (weather -> load -> gas burn -> procurement and transport -> risk -> finance -> compliance -> executive framing); experts in the same stage work in parallel and see the outputs of earlier stages. Do not include yourself. The calculation-auditor is added automatically after the experts, so do not include it. Attach knowledge-document paths an expert needs from outside its own folder.";
    case "team-synthesis":
      return "[Team mode: consolidation] Your experts have answered and the calculation-auditor has verified the numbers. Write the single consolidated, decision-ready response to the user in your response format: bottom line up front, then the analysis, an expert participation log (only the experts below actually participated), a conflict log with how you resolved each conflict (default precedence: compliance > reliability > risk limits > cost > flexibility), the verification table (use the auditor's corrected values; never publish a FAILed number uncorrected), next steps with human owners, assumptions and limitations, and knowledge documents used. Answer exactly what the user asked; if they asked for specific sections, use them.";
  }
}
