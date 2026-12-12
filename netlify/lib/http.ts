// HTTP helpers shared by the Netlify Functions: password check, JSON responses, payload validation.
import { createHash, timingSafeEqual } from "node:crypto";
import { getPublicAgent, team } from "./team.ts";
import type { ChatTurn, ExpertResult, PlanExpert, Step, TeamPlan } from "./types.ts";

export const PASSWORD_HEADER = "x-energyiq-password";

export const passwordRequired = () => Boolean(process.env.APP_PASSWORD);

/** True when APP_PASSWORD is unset (open access) or the request carries the right password. */
export function isAuthorized(req: Request): boolean {
  const expected = process.env.APP_PASSWORD;
  if (!expected) return true;
  const given = req.headers.get(PASSWORD_HEADER) ?? "";
  const a = createHash("sha256").update(given).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}

export function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
}

export const unauthorized = () => json({ error: "Password required or incorrect." }, 401);

export class BadRequest extends Error {
  /** HTTP status a handler should return (functions that predate this field use 400). */
  readonly status: number = 400;
}

/**
 * A nonexistent agent id and a technical agent id (without a Studio session) produce this exact
 * error, so the response reveals nothing about which technical agents exist (spec §3a fix 5).
 */
export class UnknownAgent extends BadRequest {
  override readonly status = 404;
  constructor(id: string) { super(`Unknown agent '${id}'`); }
}

const MAX_TEXT = 60_000;
const str = (v: unknown, field: string, max = MAX_TEXT): string => {
  if (typeof v !== "string") throw new BadRequest(`${field} must be a string`);
  if (v.length > max) throw new BadRequest(`${field} is too long (max ${max} characters)`);
  return v;
};
const arr = (v: unknown, field: string, max: number): unknown[] => {
  if (!Array.isArray(v)) throw new BadRequest(`${field} must be an array`);
  if (v.length > max) throw new BadRequest(`${field} has too many items (max ${max})`);
  return v;
};
const agentId = (v: unknown, field: string): string => {
  const id = str(v, field, 100);
  if (!getPublicAgent(id)) throw new UnknownAgent(id);
  return id;
};

function turns(v: unknown, field: string): ChatTurn[] {
  const list = arr(v, field, 60).map((t, i) => {
    const o = (t ?? {}) as Record<string, unknown>;
    if (o.role !== "user" && o.role !== "assistant") throw new BadRequest(`${field}[${i}].role must be user or assistant`);
    return { role: o.role, content: str(o.content, `${field}[${i}].content`) } as ChatTurn;
  });
  return list.filter((t) => t.content.trim().length > 0);
}

function results(v: unknown, field: string): ExpertResult[] {
  return arr(v, field, team.agents.length).map((r, i) => {
    const o = (r ?? {}) as Record<string, unknown>;
    return {
      agent: agentId(o.agent, `${field}[${i}].agent`),
      name: str(o.name ?? "", `${field}[${i}].name`, 200),
      title: str(o.title ?? "", `${field}[${i}].title`, 300),
      brief: str(o.brief ?? "", `${field}[${i}].brief`),
      text: str(o.text ?? "", `${field}[${i}].text`),
      ok: Boolean(o.ok),
    };
  });
}

function expert(v: unknown): PlanExpert {
  const o = (v ?? {}) as Record<string, unknown>;
  return {
    agent: agentId(o.agent, "expert.agent"),
    stage: Number(o.stage) || 1,
    brief: str(o.brief, "expert.brief", 10_000),
    attachments: arr(o.attachments ?? [], "expert.attachments", 20).map((a, i) => str(a, `expert.attachments[${i}]`, 300)),
  };
}

function plan(v: unknown): TeamPlan {
  const o = (v ?? {}) as Record<string, unknown>;
  return {
    triage: str(o.triage ?? "", "plan.triage", 20_000),
    notesForSynthesis: str(o.notesForSynthesis ?? "", "plan.notesForSynthesis", 20_000),
    experts: arr(o.experts ?? [], "plan.experts", team.agents.length).map(expert),
  };
}

/** Validates an untrusted step payload from the browser. */
export function parseStep(v: unknown): Step {
  const o = (v ?? {}) as Record<string, unknown>;
  switch (o.kind) {
    case "chat": {
      const messages = turns(o.messages, "messages");
      if (!messages.length || messages[0].role !== "user" || messages[messages.length - 1].role !== "user") throw new BadRequest("messages must start and end with a user turn");
      return { kind: "chat", agent: agentId(o.agent, "agent"), messages };
    }
    case "plan":
      return { kind: "plan", question: str(o.question, "question", 20_000), history: turns(o.history ?? [], "history") };
    case "expert":
      return { kind: "expert", question: str(o.question, "question", 20_000), history: turns(o.history ?? [], "history"), expert: expert(o.expert), prior: results(o.prior ?? [], "prior") };
    case "audit":
      return { kind: "audit", question: str(o.question, "question", 20_000), results: results(o.results, "results") };
    case "synthesize":
      return {
        kind: "synthesize", question: str(o.question, "question", 20_000), history: turns(o.history ?? [], "history"),
        plan: plan(o.plan), results: results(o.results ?? [], "results"), audit: o.audit == null ? null : str(o.audit, "audit"),
      };
    default:
      throw new BadRequest("Unknown step kind");
  }
}

export async function readJson(req: Request, maxBytes = 2_000_000): Promise<unknown> {
  const text = await req.text();
  if (text.length > maxBytes) throw new BadRequest("Request body too large");
  try { return JSON.parse(text); } catch { throw new BadRequest("Request body must be JSON"); }
}

export const JOB_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
