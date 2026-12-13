// Chat with one technical agent: POST studio-chat-background, then poll chat-status.
// Agent output is rendered as plain text (never HTML or Markdown): it is a prompt-injection surface.
import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { chatStatus, getRoster, monogram, safeColor, startChat, StudioError, type ChatTurn, type StudioAgent } from "./api";

/** Avatar-like monogram ring in the agent's roster colour. Decorative: the name is always shown as text. */
function Monogram({ agent, large }: { agent: StudioAgent; large?: boolean }) {
  const c = safeColor(agent.color);
  return (
    <span className={`st-mono${large ? " st-mono-lg" : ""}`} aria-hidden="true" style={c ? ({ "--st-agent-c": c } as CSSProperties) : undefined}>
      {monogram(agent.name)}
    </span>
  );
}

const POLL_MS = 1000; // contract: poll about every second
const MAX_WAIT_MS = 15 * 60 * 1000; // background functions run up to 15 minutes
const MAX_MISSING_POLLS = 15; // ~15 s with no job record → the request was rejected (contract: errors only via polling)

interface Thread { turns: ChatTurn[]; proposals: Array<{ id: string; summary?: string }> }

export function StudioChat({ onError, onOpenProposal }: { onError: (e: unknown) => void; onOpenProposal: (id: string) => void }) {
  const [agents, setAgents] = useState<StudioAgent[] | null>(null);
  const [selected, setSelected] = useState<string>("");
  // Conversations stay in memory for this tab only; nothing is persisted in the browser.
  const [threads, setThreads] = useState<Record<string, Thread>>({});
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const abort = useRef(false);

  useEffect(() => {
    abort.current = false;
    getRoster().then((a) => { setAgents(a); if (a[0]) setSelected((s) => s || a[0].id); }).catch((e) => {
      try { onError(e); } catch { setError("Could not load the technical agents."); setAgents([]); }
    });
    return () => { abort.current = true; };
  }, [onError]);

  const agent = agents?.find((a) => a.id === selected);
  const thread = threads[selected] ?? { turns: [], proposals: [] };

  async function send(e: FormEvent) {
    e.preventDefault();
    const text = draft.trim();
    if (!text || !agent || busy) return;
    const turns: ChatTurn[] = [...thread.turns, { role: "user", content: text }];
    const id = agent.id;
    setThreads((t) => ({ ...t, [id]: { ...thread, turns } }));
    setDraft(""); setBusy(true); setError(""); setStatus(`Sending to ${agent.name}…`);
    try {
      const jobId = await startChat(id, turns);
      const started = Date.now();
      let missing = 0;
      for (;;) {
        await new Promise((r) => setTimeout(r, POLL_MS));
        if (abort.current) return;
        const s = await chatStatus(jobId);
        if (!s) {
          if (++missing > MAX_MISSING_POLLS) throw new StudioError(0, "The chat did not start. Your session may have ended or a daily limit was reached; check the audit log.");
          continue;
        }
        const last = s.activity?.at(-1)?.message;
        setStatus(last ? `${agent.name}: ${last}` : `${agent.name} is working…`);
        if (s.status === "done") {
          setThreads((t) => {
            const cur = t[id] ?? { turns, proposals: [] };
            return { ...t, [id]: { turns: [...turns, { role: "assistant", content: s.text }], proposals: [...cur.proposals, ...(s.proposals ?? [])] } };
          });
          setStatus(s.proposals?.length ? `${agent.name} created ${s.proposals.length} change proposal(s) for your review.` : "");
          break;
        }
        if (s.status === "error") throw new StudioError(0, s.code === "rate_limited" ? "The Studio daily limit has been reached. Try again tomorrow." : s.error || "The agent could not complete this turn.");
        if (Date.now() - started > MAX_WAIT_MS) throw new StudioError(0, "Timed out waiting for the agent.");
      }
    } catch (err) {
      if (err instanceof StudioError && err.status === 0) setError(err.message);
      else if (err instanceof StudioError && err.status === 429) setError(err.message || "Daily Studio limit reached.");
      else { try { onError(err); } catch { setError("The request failed. Try again."); } }
      // Roll back the unanswered user turn so the conversation still alternates user/assistant.
      setThreads((t) => ({ ...t, [id]: { ...(t[id] ?? thread), turns: thread.turns } }));
      setDraft(text);
      setStatus("");
    } finally {
      setBusy(false);
    }
  }

  if (agents === null) return <p className="st-muted" role="status">Loading technical agents…</p>;
  if (!agents.length) return <p className="st-muted">{error || "No technical agents are available."}</p>;

  return (
    <div className="st-chat">
      <aside className="st-agent-list" aria-label="Technical agents">
        <h2 className="st-h2">Technical agents</h2>
        <ul>
          {agents.map((a) => (
            <li key={a.id}>
              <button type="button" className={`st-agent${a.id === selected ? " is-active" : ""}`} aria-pressed={a.id === selected}
                onClick={() => { setSelected(a.id); setError(""); }} disabled={busy && a.id !== selected}>
                <Monogram agent={a} />
                <span className="st-agent-text">
                  <span className="st-agent-name">{a.name}</span>
                  <span className="st-agent-title">{a.title}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </aside>

      <section className="st-conversation" aria-labelledby="st-conv-h">
        {agent && (
          <>
            <div className="st-conv-head">
              <Monogram agent={agent} large />
              <h2 id="st-conv-h" className="st-h2">{agent.name} <span className="st-muted">· {agent.title}{agent.model ? ` · ${agent.model}` : ""}</span></h2>
            </div>
            {agent.purpose && <p className="st-muted small">{agent.purpose}</p>}
            <p className="st-muted small">Agents can read repository files and propose changes. They cannot commit; every proposal waits for your approval under Change proposals.</p>
            <ol className="st-transcript" aria-live="polite" aria-relevant="additions">
              {thread.turns.map((t, i) => (
                <li key={i} className={`st-turn st-turn-${t.role}`}>
                  <span className="st-turn-who">{t.role === "user" ? "You" : agent.name}</span>
                  <div className="st-turn-text">{t.content}</div>
                </li>
              ))}
            </ol>
            {thread.proposals.length > 0 && (
              <div className="st-note">
                <strong>Proposals from this conversation:</strong>
                <ul>{thread.proposals.map((p) => <li key={p.id}><button type="button" className="st-link" onClick={() => onOpenProposal(p.id)}>{p.summary || `Proposal ${p.id.slice(0, 8)}`}</button></li>)}</ul>
              </div>
            )}
            <p className="st-muted small" role="status" aria-live="polite">{status}</p>
            {error && <p className="st-error" role="alert">{error}</p>}
            <form className="st-compose" onSubmit={send}>
              <label htmlFor="st-draft" className="st-visually-hidden">Message to {agent.name}</label>
              <textarea id="st-draft" rows={3} value={draft} onChange={(e) => setDraft(e.target.value)} disabled={busy}
                placeholder={`Ask ${agent.name} for a review, an explanation or an improvement…`}
                onKeyDown={(e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); e.currentTarget.form?.requestSubmit(); } }} />
              <button type="submit" className="st-btn st-btn-primary" disabled={busy || !draft.trim()}>{busy ? "Working…" : "Send"}</button>
            </form>
            <p className="st-muted small">Ctrl+Enter sends. Conversations are kept only in this tab.</p>
          </>
        )}
      </section>
    </div>
  );
}
