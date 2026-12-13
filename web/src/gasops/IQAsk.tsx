// IQ companion ask panel (owner: ai-integration-engineer). Mounted by GasOps via ./optional.tsx (IQAskPanel).
// It reuses the public Expert Chat transport (runStep in ../api, "chat" step): same server functions, same
// APP_PASSWORD gate, and the Anthropic key stays server-side. Agents get the engine's numbers as context and
// are told not to recompute them; this component never computes money or volumes itself.
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { ASK_OFFLINE, AuthError, fetchConfig, runStep } from "../api";
import { Markdown } from "../components";
import type { AppConfig } from "../types";
import { AgentAvatar, type AvatarState } from "./Avatars";

export type IQState = "idle" | "attentive" | "thinking" | "alert" | "celebrating";
export interface IQAskProps {
  /** Text snapshot of the live simulation (GasOps passes simContext(sim)). */
  context: string;
  /** Drives the IQ orb: thinking while waiting, attentive when the answer arrives, alert on errors. */
  onStateChange?(s: IQState): void;
}

const IQ_EXPERTS = [
  { id: "gas-scheduler", name: "Gabriel", role: "Gas Scheduler" },
  { id: "pipeline-transportation-specialist", name: "Penelope", role: "Pipeline Transportation" },
] as const;
type IQExpertId = (typeof IQ_EXPERTS)[number]["id"];

/** Exported for tests: the exact user message sent to the agent. */
export function buildIQPrompt(context: string, question: string): string {
  return [
    "Current simulation state (HYPOTHETICAL):",
    context.trim().slice(0, 3000), // the public API caps a user message at 4,000 characters
    "",
    "Use only the numbers above; they come from the deterministic simulation engine. Do not recompute or invent figures.",
    "This is a teaching simulation: never suggest executing real trades, nominations or purchases.",
    "",
    `QUESTION FROM THE USER (answer briefly, for the current step of the simulation): ${question.trim().slice(0, 600)}`,
  ].join("\n");
}

export function IQAsk({ context, onStateChange }: IQAskProps) {
  const [config, setConfig] = useState<AppConfig | null>(null);
  const [configError, setConfigError] = useState("");
  const [agent, setAgent] = useState<IQExpertId>("gas-scheduler");
  const [q, setQ] = useState("What should I do next, and why?");
  const [answer, setAnswer] = useState("");
  const [activity, setActivity] = useState("");
  const [running, setRunning] = useState(false);
  const [error, setError] = useState("");
  const ctrl = useRef<AbortController | null>(null);
  const emitRef = useRef(onStateChange);
  emitRef.current = onStateChange;
  const emit = (s: IQState) => emitRef.current?.(s);
  const uid = useId();

  useEffect(() => {
    emit("idle");
    fetchConfig().then(setConfig).catch((e) => { setConfigError(e instanceof AuthError ? "This site needs the app password. Sign in on the Expert Chat page first, then ask again." : ASK_OFFLINE); emit("alert"); });
    return () => ctrl.current?.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const keyMissing = config ? !config.apiKeyConfigured : false;
  const blocked = !config || keyMissing || running || !q.trim();
  const who = IQ_EXPERTS.find((e) => e.id === agent)!;

  async function ask(e?: FormEvent) {
    e?.preventDefault();
    if (blocked || !config) return;
    ctrl.current?.abort();
    ctrl.current = new AbortController();
    setRunning(true); setAnswer(""); setActivity(""); setError("");
    emit("thinking");
    try {
      const r = await runStep(config.transport, { kind: "chat", agent, messages: [{ role: "user", content: buildIQPrompt(context, q) }] },
        (p) => { setAnswer(p.text); setActivity(p.activity.at(-1) ?? ""); }, ctrl.current.signal);
      setAnswer(r.text);
      emit("attentive");
    } catch (err) {
      if ((err as Error).name === "AbortError") { emit("idle"); return; }
      const msg = err instanceof AuthError
        ? "This site needs the app password. Sign in on the Expert Chat page first, then ask again."
        : (err as Error).message || "The agent could not answer.";
      setError(msg);
      emit("alert");
    } finally {
      setRunning(false);
      setActivity("");
    }
  }

  const avState = (id: IQExpertId): AvatarState => (id !== agent || !running ? "idle" : answer ? "speaking" : "thinking");

  return (
    <form className="gx-iqask" onSubmit={ask} aria-labelledby={`${uid}-h`}>
      <h3 id={`${uid}-h`}>Ask IQ</h3>
      <p className="gx-who">Real Claude responses (AI agents, not people) grounded in the current hypothetical simulation state.</p>

      {keyMissing && (
        <p className="gx-answer err" role="alert">
          The AI assistant is unavailable: <code>ANTHROPIC_API_KEY</code> is not set on the server. An administrator must add it in
          Netlify environment variables and redeploy. The simulation itself works without it.
        </p>
      )}
      {configError && <p className="gx-answer err" role="status">{configError}</p>}

      <div className="gx-avatars" role="radiogroup" aria-label="Expert to ask">
        {IQ_EXPERTS.map((x) => (
          <button key={x.id} type="button" role="radio" aria-checked={agent === x.id} className={`gx-avatar ${agent === x.id ? "on" : ""}`}
            onClick={() => setAgent(x.id)} disabled={running}>
            <AgentAvatar agent={x.id} size={40} state={avState(x.id)} />
            <b>{x.name}</b><small>{x.role}</small>
          </button>
        ))}
      </div>

      <label htmlFor={`${uid}-q`} className="gx-fine">Your question for {who.name}</label>
      <textarea id={`${uid}-q`} className="gx-q" rows={3} value={q} onChange={(e) => setQ(e.target.value)} disabled={running}
        onKeyDown={(e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); void ask(); } }} />
      <div className="gx-actions">
        <button type="submit" className="gx-btn primary" disabled={blocked}>{running ? `${who.name} is thinking…` : `Ask ${who.name}`}</button>
        {running && <button type="button" className="gx-btn" onClick={() => ctrl.current?.abort()}>Stop</button>}
      </div>

      <p className="gx-fine" role="status" aria-live="polite">{running ? (activity || `${who.name} is reading the simulation state…`) : ""}</p>
      {error && <p className="gx-answer err" role="alert">{error}</p>}
      {answer && (
        <div className="gx-answer" aria-live="polite" aria-busy={running}>
          <Markdown text={answer} />
        </div>
      )}
      <details className="gx-fine"><summary>Context sent with your question</summary><pre>{buildIQPrompt(context, q)}</pre></details>
    </form>
  );
}

export default IQAsk;
