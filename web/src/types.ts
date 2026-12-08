// Browser-side types (mirrors netlify/lib/types.ts for the wire format).
export type ModelTier = "opus" | "sonnet" | "haiku";

export interface RosterAgent {
  id: string; name: string; title: string; model: ModelTier; color: string; group: string;
  description: string; purpose: string; skills: string[]; definitionPath: string; knowledgeDocs: string[];
}

export interface AppConfig {
  passwordRequired: boolean; authorized: boolean; apiKeyConfigured: boolean;
  transport: "background" | "stream";
  models: Record<ModelTier, string>;
  maxTeamExperts: number;
  builtFrom: { agents: number; skills: number; knowledgeDocs: number; researchDocs: number };
}

export interface ChatTurn { role: "user" | "assistant"; content: string }
export interface PlanExpert { agent: string; stage: number; brief: string; attachments: string[] }
export interface TeamPlan { triage: string; experts: PlanExpert[]; notesForSynthesis: string }
export interface ExpertResult { agent: string; name: string; title: string; brief: string; text: string; ok: boolean }
export interface Usage { input_tokens: number; output_tokens: number; cache_read_input_tokens: number; cache_creation_input_tokens: number }

export type Step =
  | { kind: "chat"; agent: string; messages: ChatTurn[] }
  | { kind: "plan"; question: string; history: ChatTurn[] }
  | { kind: "expert"; question: string; history: ChatTurn[]; expert: PlanExpert; prior: ExpertResult[] }
  | { kind: "audit"; question: string; results: ExpertResult[] }
  | { kind: "synthesize"; question: string; history: ChatTurn[]; plan: TeamPlan; results: ExpertResult[]; audit: string | null };

export interface Progress { text: string; activity: string[] }
export interface StepResult { text: string; plan?: TeamPlan; model: string; usage?: Usage }

export type RunStatus = "queued" | "running" | "done" | "error";

export interface ExpertRun { agent: string; stage: number; brief: string; status: RunStatus; text: string; activity: string[]; model?: string; error?: string }

export interface TeamRun {
  phase: "planning" | "experts" | "audit" | "synthesis" | "done" | "error";
  triage?: string;
  plan?: TeamPlan;
  experts: ExpertRun[];
  audit?: ExpertRun;
  planActivity: string[];
}

export interface UiMessage {
  id: string;
  role: "user" | "assistant";
  agent?: string; // who answered (assistant)
  text: string;
  status: RunStatus;
  activity: string[];
  error?: string;
  model?: string;
  usage?: Usage;
  team?: TeamRun;
  startedAt?: number;
  finishedAt?: number;
}
