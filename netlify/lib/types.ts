// Shared types for the EnergyIQ expert chat server code.
export type ModelTier = "opus" | "sonnet" | "haiku";

export interface Doc { path: string; content: string }

export interface Skill { name: string; description: string; path: string; body: string }

export interface Agent {
  id: string;
  name: string;
  title: string;
  model: ModelTier;
  color: string;
  group: string;
  description: string;
  purpose: string;
  tools: string[];
  skills: string[];
  definitionPath: string;
  definition: string; // the raw .md file (frontmatter + body)
  body: string; // the system prompt body from the .md file
  knowledge: Doc[]; // knowledge/<agent>/ files
}

export interface TeamData {
  builtFrom: { agents: number; skills: number; knowledgeDocs: number; researchDocs: number };
  agents: Agent[];
  skills: Record<string, Skill>;
  research: Doc[];
}

/** A plain-text chat turn as the browser keeps it. */
export interface ChatTurn { role: "user" | "assistant"; content: string }

export interface PlanExpert { agent: string; stage: number; brief: string; attachments: string[] }
export interface TeamPlan { triage: string; experts: PlanExpert[]; notesForSynthesis: string }

export interface ExpertResult { agent: string; name: string; title: string; brief: string; text: string; ok: boolean }

/** One unit of work the browser asks the server to run. */
export type Step =
  | { kind: "chat"; agent: string; messages: ChatTurn[] }
  | { kind: "plan"; question: string; history: ChatTurn[] }
  | { kind: "expert"; question: string; history: ChatTurn[]; expert: PlanExpert; prior: ExpertResult[] }
  | { kind: "audit"; question: string; results: ExpertResult[] }
  | { kind: "synthesize"; question: string; history: ChatTurn[]; plan: TeamPlan; results: ExpertResult[]; audit: string | null };

/** Progress events streamed (or polled) back to the browser. */
export type StepEvent =
  | { type: "status"; message: string }
  | { type: "text"; text: string }
  | { type: "tool"; name: string; input: string; output: string }
  | { type: "done"; text: string; plan?: TeamPlan; model: string; usage: Usage }
  | { type: "error"; message: string };

export interface Usage { input_tokens: number; output_tokens: number; cache_read_input_tokens: number; cache_creation_input_tokens: number }
