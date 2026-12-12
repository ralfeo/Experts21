// Executes one step (a direct chat turn, or one stage of a team engagement) against
// the Claude API using the agent's own definition, skills and knowledge.
import Anthropic from "@anthropic-ai/sdk";
import { runCalculations, type CalcItem } from "./calculator.ts";
import { allDocs, buildSystemPrompt, getPublicAgent, modeInstructions, resolveModel, team, type PromptMode } from "./team.ts";
import type { Agent, ChatTurn, ExpertResult, PlanExpert, Step, StepEvent, TeamPlan, Usage } from "./types.ts";

type Emit = (e: StepEvent) => void;
type Effort = "low" | "medium" | "high" | "xhigh" | "max";
type MessageParam = Anthropic.Beta.Messages.BetaMessageParam;

export class StepError extends Error {}

const EFFORTS: Effort[] = ["low", "medium", "high", "xhigh", "max"];
const effortFromEnv = (name: string, fallback: Effort): Effort => {
  const v = process.env[name]?.trim().toLowerCase() as Effort | undefined;
  return v && EFFORTS.includes(v) ? v : fallback;
};
const intFromEnv = (name: string, fallback: number) => {
  const n = Number.parseInt(process.env[name] ?? "", 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
};

export const MAX_TEAM_EXPERTS = () => intFromEnv("TEAM_MAX_EXPERTS", 8);
const MAX_TOOL_ROUNDS = 8;

// The `calculate` tool: deterministic arithmetic for every published number.
const CALCULATE_TOOL = {
  name: "calculate",
  description:
    "Evaluate one or more arithmetic expressions exactly and return the results. Use it for every cost, volume, variance, percentage, unit conversion and total you report. " +
    "Supports + - * / ^ (power), parentheses, percentages like 18% (= 0.18), and functions sqrt, abs, round(x, digits), floor, ceil, min, max, ln, log10, exp. " +
    "Write plain numbers without thousands separators (3100000, not 3,100,000).",
  input_schema: {
    type: "object" as const,
    properties: {
      calculations: {
        type: "array",
        description: "The calculations to run, each with a short label.",
        items: {
          type: "object",
          properties: {
            label: { type: "string", description: "What this number is, e.g. 'Total July requirement (MMBtu)'." },
            expression: { type: "string", description: "Arithmetic expression, e.g. 3100000 + 10*100000*0.18" },
          },
          required: ["label", "expression"],
        },
      },
    },
    required: ["calculations"],
  },
  eager_input_streaming: true,
};

function parseCalcInput(input: unknown): CalcItem[] | null {
  const calcs = (input as { calculations?: unknown })?.calculations;
  if (!Array.isArray(calcs) || calcs.length === 0) return null;
  const items: CalcItem[] = [];
  for (const c of calcs) {
    if (!c || typeof c !== "object" || typeof (c as CalcItem).expression !== "string") return null;
    items.push({ label: String((c as CalcItem).label ?? ""), expression: (c as CalcItem).expression });
  }
  return items;
}

function planSchema() {
  // Public agents only (team.agents excludes technical agents): the orchestrator cannot plan a technical agent.
  const expertIds = team.agents.filter((a) => a.audience === "public").map((a) => a.id).filter((id) => id !== "orchestrator" && id !== "calculation-auditor");
  return {
    type: "object",
    additionalProperties: false,
    required: ["triage", "experts", "notesForSynthesis"],
    properties: {
      triage: { type: "string", description: "One paragraph: what the question really asks, the decision at stake and the workstreams." },
      experts: {
        type: "array",
        items: {
          type: "object",
          additionalProperties: false,
          required: ["agent", "stage", "brief", "attachments"],
          properties: {
            agent: { type: "string", enum: expertIds },
            stage: { type: "integer", description: "1 = first. Later stages see earlier stages' outputs." },
            brief: { type: "string", description: "Self-contained brief: inputs, the exact question, the output format needed." },
            attachments: { type: "array", items: { type: "string" }, description: "Knowledge-document paths from outside the expert's own folder." },
          },
        },
      },
      notesForSynthesis: { type: "string", description: "What the final consolidated answer must cover." },
    },
  };
}

function fallbackOptions(model: string) {
  if (process.env.DISABLE_MODEL_FALLBACKS === "true") return {};
  // Server-side refusal fallback for the Claude 5.5-generation Opus/Sonnet models.
  if (/^claude-(opus|sonnet)-5-5/.test(model)) return { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const };
  return {};
}

const clip = (s: string, n: number) => (s.length > n ? s.slice(0, n) + `\n\n[... truncated ${s.length - n} characters ...]` : s);

function historyBlock(history: ChatTurn[]): string {
  if (!history.length) return "";
  const recent = history.slice(-6).map((t) => `**${t.role === "user" ? "User" : "Team (Olivia)"}:** ${clip(t.content, 4000)}`);
  return `## Earlier in this conversation\n${recent.join("\n\n")}\n\n`;
}

function attachmentBlock(paths: string[]): string {
  const docs = allDocs();
  const found = paths.map((p) => docs.find((d) => d.path === p)).filter((d): d is NonNullable<typeof d> => Boolean(d));
  if (!found.length) return "";
  return "## Documents Olivia attached for you\n" + found.map((d) => `<document path="${d.path}">\n${d.content}\n</document>`).join("\n\n") + "\n\n";
}

function resultsBlock(results: ExpertResult[], perExpert: number): string {
  return results.map((r) => `<expert_input agent="${r.agent}" name="${r.name}" title="${r.title}">\n${r.ok ? clip(r.text, perExpert) : "[This expert did not return a response: " + r.text + "]"}\n</expert_input>`).join("\n\n");
}

function rosterBlock(): string {
  return team.agents
    .filter((a) => a.audience === "public" && a.id !== "orchestrator")
    .map((a) => `- \`${a.id}\`: ${a.name}, ${a.title}. ${a.purpose} Knowledge folder: ${a.knowledge.map((k) => k.path).join(", ") || "(empty)"}`)
    .join("\n");
}

interface CallSpec { agent: Agent; mode: PromptMode; messages: MessageParam[]; effort: Effort; maxTokens: number; tools: boolean; jsonSchema?: object; streamText: boolean }

/** One agent call with streaming and the calculate-tool loop. */
async function callAgent(spec: CallSpec, emit: Emit): Promise<{ text: string; model: string; usage: Usage }> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new StepError("ANTHROPIC_API_KEY is not set. Add it in Netlify: Site configuration > Environment variables, then redeploy.");
  const client = new Anthropic({ apiKey, maxRetries: 2 });
  const model = resolveModel(spec.agent.model);
  const usage: Usage = { input_tokens: 0, output_tokens: 0, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 };
  const messages = [...spec.messages];
  const texts: string[] = [];
  let servedBy = model;

  for (let round = 0; round <= MAX_TOOL_ROUNDS; round++) {
    const allowTools = spec.tools && round < MAX_TOOL_ROUNDS;
    const stream = client.beta.messages.stream({
      model,
      max_tokens: spec.maxTokens,
      system: [{ type: "text", text: buildSystemPrompt(spec.agent), cache_control: { type: "ephemeral" } }],
      messages,
      ...(allowTools ? { tools: [CALCULATE_TOOL] } : {}),
      output_config: { effort: spec.effort, ...(spec.jsonSchema ? { format: { type: "json_schema" as const, schema: spec.jsonSchema as Record<string, unknown> } } : {}) },
      ...fallbackOptions(model),
    });

    let roundText = "";
    for await (const event of stream) {
      if (event.type === "content_block_start") {
        if (event.content_block.type === "thinking") emit({ type: "status", message: `${spec.agent.name} is thinking…` });
        else if (event.content_block.type === "tool_use") emit({ type: "status", message: `${spec.agent.name} is calculating…` });
        else if (event.content_block.type === "text" && spec.streamText && texts.length && !roundText) emit({ type: "text", text: "\n\n" });
      } else if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
        roundText += event.delta.text;
        if (spec.streamText) emit({ type: "text", text: event.delta.text });
      }
    }
    const msg = await stream.finalMessage();
    servedBy = msg.model ?? servedBy;
    usage.input_tokens += msg.usage.input_tokens ?? 0;
    usage.output_tokens += msg.usage.output_tokens ?? 0;
    usage.cache_read_input_tokens += msg.usage.cache_read_input_tokens ?? 0;
    usage.cache_creation_input_tokens += msg.usage.cache_creation_input_tokens ?? 0;
    if (roundText) texts.push(roundText);

    if (msg.stop_reason === "refusal") {
      throw new StepError(`${spec.agent.name}'s model declined this request (refusal${msg.stop_details?.category ? ": " + msg.stop_details.category : ""}). Try rephrasing the question.`);
    }
    if (msg.stop_reason === "max_tokens") {
      const note = "\n\n_[Response reached its length limit and was cut off.]_";
      texts.push(note);
      if (spec.streamText) emit({ type: "text", text: note });
      break;
    }
    if (msg.stop_reason !== "tool_use") break;

    // Run every calculate call from this turn; return all results in one user message.
    const results: Anthropic.Beta.Messages.BetaToolResultBlockParam[] = [];
    for (const block of msg.content) {
      if (block.type !== "tool_use") continue;
      const items = block.name === "calculate" ? parseCalcInput(block.input) : null;
      if (!items) {
        results.push({ type: "tool_result", tool_use_id: block.id, is_error: true, content: "INVALID_INPUT: expected {\"calculations\": [{\"label\": string, \"expression\": string}, ...]}" });
        continue;
      }
      const output = runCalculations(items);
      emit({ type: "tool", name: "calculate", input: items.map((it) => `${it.label}: ${it.expression}`).join("\n"), output });
      results.push({ type: "tool_result", tool_use_id: block.id, content: output });
    }
    messages.push({ role: "assistant", content: msg.content as unknown as Anthropic.Beta.Messages.BetaContentBlockParam[] });
    messages.push({ role: "user", content: results });
  }
  return { text: texts.join("\n\n").trim(), model: servedBy, usage };
}

/** Public steps only: a technical id fails exactly like a nonexistent one (spec §3a fix 5). */
function requireAgent(id: string): Agent {
  const agent = getPublicAgent(id);
  if (!agent) throw new StepError(`Unknown agent '${id}'`);
  return agent;
}

/** Validates an orchestrator plan: public agents only, known attachments only (exported for tests). */
export function sanitizePlan(raw: unknown): TeamPlan {
  const p = (raw ?? {}) as Partial<TeamPlan>;
  const docs = new Set(allDocs().map((d) => d.path));
  const seen = new Set<string>();
  const experts: PlanExpert[] = [];
  for (const e of Array.isArray(p.experts) ? p.experts : []) {
    if (!e || typeof e.agent !== "string" || seen.has(e.agent)) continue;
    if (!getPublicAgent(e.agent) || e.agent === "orchestrator" || e.agent === "calculation-auditor") continue;
    seen.add(e.agent);
    experts.push({
      agent: e.agent,
      stage: Math.min(6, Math.max(1, Math.round(Number(e.stage) || 1))),
      brief: String(e.brief ?? "").slice(0, 6000),
      attachments: (Array.isArray(e.attachments) ? e.attachments : []).filter((a) => typeof a === "string" && docs.has(a)),
    });
  }
  experts.sort((a, b) => a.stage - b.stage);
  return { triage: String(p.triage ?? ""), experts: experts.slice(0, MAX_TEAM_EXPERTS()), notesForSynthesis: String(p.notesForSynthesis ?? "") };
}

const teamEffort = () => effortFromEnv("EFFORT_TEAM", "medium");

/** Runs one step and emits progress. Always ends with exactly one `done` or `error` event. */
export async function executeStep(step: Step, emit: Emit): Promise<void> {
  try {
    switch (step.kind) {
      case "chat": {
        const agent = requireAgent(step.agent);
        const turns = step.messages.map<MessageParam>((t, i) => ({
          role: t.role,
          content: i === 0 ? `${modeInstructions(agent, "chat")}\n\n${t.content}` : t.content,
        }));
        const r = await callAgent({ agent, mode: "chat", messages: turns, effort: effortFromEnv("EFFORT_CHAT", "medium"), maxTokens: 32000, tools: true, streamText: true }, emit);
        emit({ type: "done", text: r.text, model: r.model, usage: r.usage });
        return;
      }
      case "plan": {
        const agent = requireAgent("orchestrator");
        emit({ type: "status", message: "Olivia is triaging the question and choosing experts…" });
        const content = `${modeInstructions(agent, "team-plan")}\n\n## Available experts\n${rosterBlock()}\n\n${historyBlock(step.history)}## Question\n${step.question}`;
        const r = await callAgent({ agent, mode: "team-plan", messages: [{ role: "user", content }], effort: teamEffort(), maxTokens: 16000, tools: false, jsonSchema: planSchema(), streamText: false }, emit);
        let parsed: unknown;
        try { parsed = JSON.parse(r.text); } catch { throw new StepError("Olivia's plan was not valid JSON. Please try again."); }
        const plan = sanitizePlan(parsed);
        emit({ type: "done", text: plan.triage, plan, model: r.model, usage: r.usage });
        return;
      }
      case "expert": {
        const agent = requireAgent(step.expert.agent);
        if (agent.id === "orchestrator") throw new StepError("The orchestrator cannot be delegated to.");
        const prior = step.prior.length ? `## Inputs from experts in earlier stages\n${resultsBlock(step.prior, 8000)}\n\n` : "";
        const content = `${modeInstructions(agent, "team-expert")}\n\n## Team question (from the user)\n${step.question}\n\n${historyBlock(step.history)}## Your brief from Olivia\n${step.expert.brief}\n\n${attachmentBlock(step.expert.attachments)}${prior}`;
        const r = await callAgent({ agent, mode: "team-expert", messages: [{ role: "user", content: content.trim() }], effort: teamEffort(), maxTokens: 16000, tools: true, streamText: true }, emit);
        emit({ type: "done", text: r.text, model: r.model, usage: r.usage });
        return;
      }
      case "audit": {
        const agent = requireAgent("calculation-auditor");
        const content = `${modeInstructions(agent, "team-audit")}\n\n## Team question (original inputs)\n${step.question}\n\n## Expert inputs to verify\n${resultsBlock(step.results, 12000)}`;
        const r = await callAgent({ agent, mode: "team-audit", messages: [{ role: "user", content }], effort: teamEffort(), maxTokens: 16000, tools: true, streamText: true }, emit);
        emit({ type: "done", text: r.text, model: r.model, usage: r.usage });
        return;
      }
      case "synthesize": {
        const agent = requireAgent("orchestrator");
        const audit = step.audit ? `## Calculation-auditor verification (Quinn)\n${clip(step.audit, 16000)}\n\n` : "## Calculation-auditor verification\nNot available for this run: state that the numbers are unverified.\n\n";
        const content = `${modeInstructions(agent, "team-synthesis")}\n\n${historyBlock(step.history)}## Question\n${step.question}\n\n## Your triage\n${step.plan.triage}\n\nCover in the final answer: ${step.plan.notesForSynthesis || "(no extra notes)"}\n\n## Expert inputs\n${resultsBlock(step.results, 12000)}\n\n${audit}`;
        const r = await callAgent({ agent, mode: "team-synthesis", messages: [{ role: "user", content: content.trim() }], effort: effortFromEnv("EFFORT_SYNTHESIS", "medium"), maxTokens: 32000, tools: true, streamText: true }, emit);
        emit({ type: "done", text: r.text, model: r.model, usage: r.usage });
        return;
      }
    }
  } catch (err) {
    emit({ type: "error", message: describeError(err) });
  }
}

export function describeError(err: unknown): string {
  if (err instanceof StepError) return err.message;
  if (err instanceof Anthropic.AuthenticationError) return "The Anthropic API rejected the API key (401). Check ANTHROPIC_API_KEY in Netlify and redeploy.";
  if (err instanceof Anthropic.PermissionDeniedError) return "The API key does not have access to this model (403).";
  if (err instanceof Anthropic.NotFoundError) return "Model not found (404). Check the MODEL_OPUS / MODEL_SONNET / MODEL_HAIKU overrides.";
  if (err instanceof Anthropic.RateLimitError) return "Rate limited by the Anthropic API (429). Wait a moment and try again.";
  if (err instanceof Anthropic.BadRequestError) return `The Anthropic API rejected the request (400): ${err.message}`;
  if (err instanceof Anthropic.APIError) return `Anthropic API error${err.status ? " " + err.status : ""}: ${err.message}`;
  return `Unexpected server error: ${(err as Error)?.message ?? String(err)}`;
}
