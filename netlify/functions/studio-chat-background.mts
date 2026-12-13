// POST /.netlify/functions/studio-chat-background  { jobId, agent, messages }
// A Netlify Background Function (the "-background" suffix): Netlify answers 202 at once and this runs
// for up to 15 minutes; progress goes to the Studio store and the browser polls /api/studio/chat-status.
// Auth failures are logged and dropped (the 202 hides them); the poll then answers 401/404.
import { runStudioChat, ChatError } from "../lib/studio/chat.ts";
import { studioAgent } from "../lib/studio/agents.ts";
import { guard, readBody, shielded } from "../lib/studio/guard.ts";
import { JOB_ID, jobKey, newJob, studioJobRecorder } from "../lib/studio/jobs.ts";
import { consume } from "../lib/studio/ratelimit.ts";
import type { ChatTurn } from "../lib/types.ts";

const MAX_TURNS = 40, MAX_CHARS = 20_000;

function parseMessages(v: unknown): ChatTurn[] | null {
  if (!Array.isArray(v) || v.length === 0 || v.length > MAX_TURNS) return null;
  const out: ChatTurn[] = [];
  for (const t of v as Array<Record<string, unknown>>) {
    if ((t?.role !== "user" && t?.role !== "assistant") || typeof t.content !== "string" || t.content.length > MAX_CHARS) return null;
    if (t.content.trim()) out.push({ role: t.role, content: t.content });
  }
  return out.length && out[0].role === "user" && out[out.length - 1].role === "user" ? out : null;
}

export default shielded(async (req: Request, context: unknown) => {
  const g = await guard(req, context, { methods: ["POST"], session: "required" });
  if (g instanceof Response) { console.warn("studio-chat-background: rejected request"); return; }
  let raw: Record<string, unknown>;
  try { raw = await readBody(req); } catch { console.warn("studio-chat-background: bad body"); return; }
  const jobId = String(raw.jobId ?? "");
  const agent = studioAgent(String(raw.agent ?? ""));
  const messages = parseMessages(raw.messages);
  if (!JOB_ID.test(jobId) || !agent || !messages) { console.warn("studio-chat-background: invalid request"); return; }

  const key = jobKey(g.sid!, jobId);
  const job = newJob(jobId);
  if (!(await g.store.create(key, job))) { console.warn("studio-chat-background: job id already used"); return; }
  const rec = studioJobRecorder(g.store, key, job);
  try {
    const turn = await consume(g.store, "chats", g.cfg.caps.chats);
    if (!turn.ok) {
      await g.log("rate_limit", { reason: "chats", agent: agent.id });
      Object.assign(job, { status: "error", code: "rate_limited", httpStatus: 429, error: "The Studio daily chat cap has been reached." });
    } else {
      await g.log("chat_turn", { agent: agent.id, actor: g.sid!.slice(0, 8) });
      const r = await runStudioChat(g, { agent, sid: g.sid!, messages }, rec.onEvent);
      Object.assign(job, { status: "done", text: r.text, model: r.model, usage: r.usage, proposals: r.proposals });
    }
  } catch (e) {
    const code = e instanceof ChatError ? e.code : "error";
    Object.assign(job, { status: "error", code, httpStatus: code === "rate_limited" ? 429 : undefined, error: e instanceof ChatError ? e.message : "The agent call failed. Check the Anthropic key and model settings." });
    if (!(e instanceof ChatError)) console.error("studio chat failed", (e as Error).message);
  }
  await rec.flush();
});
