import { useEffect, useRef, useState, type ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { fetchAgentInfo, type AgentInfo } from "./api";
import { agentById, agentColor, MODEL_LABEL, roster } from "./roster";
import type { AppConfig, ExpertRun, RosterAgent, TeamRun, UiMessage } from "./types";

export function Logo({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <defs>
        <linearGradient id="eiq" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#22d3ee" />
          <stop offset="1" stopColor="#f59e0b" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="8" fill="#0b1f3a" />
      <path d="M18.5 4 8 18h7l-2 10 11-15h-7.2z" fill="url(#eiq)" />
    </svg>
  );
}

export function Avatar({ agent, size = 34 }: { agent: RosterAgent | "team"; size?: number }) {
  if (agent === "team") {
    return <span className="avatar team" style={{ width: size, height: size }} aria-hidden="true">★</span>;
  }
  return (
    <span className="avatar" style={{ width: size, height: size, background: agentColor(agent.color), fontSize: size * 0.42 }} aria-hidden="true">
      {agent.name.slice(0, 1)}
    </span>
  );
}

export function ModelBadge({ tier, config }: { tier: RosterAgent["model"]; config: AppConfig | null }) {
  return <span className={`badge model-${tier}`} title={config ? `Model: ${config.models[tier]}` : undefined}>{MODEL_LABEL[tier]}</span>;
}

export function Markdown({ text }: { text: string }) {
  return (
    <div className="md">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={{ table: ({ children }) => <div className="table-wrap"><table>{children}</table></div>, a: ({ href, children }) => <a href={href} target="_blank" rel="noreferrer noopener">{children}</a> }}>
        {text}
      </ReactMarkdown>
    </div>
  );
}

// ---------------------------------------------------------------------------- Sidebar
export function Sidebar({ active, onSelect, config, busy, open }: { active: string; onSelect: (id: string) => void; config: AppConfig | null; busy: Set<string>; open: boolean }) {
  const [filter, setFilter] = useState("");
  const q = filter.trim().toLowerCase();
  const match = (a: RosterAgent) => !q || [a.name, a.title, a.id, a.purpose].some((s) => s.toLowerCase().includes(q));
  return (
    <aside className={`sidebar ${open ? "open" : ""}`} aria-label="Expert agents">
      <button className={`team-button ${active === "team" ? "active" : ""}`} onClick={() => onSelect("team")}>
        <Avatar agent="team" size={36} />
        <span className="who">
          <strong>Ask the Whole Team</strong>
          <small>Olivia coordinates the experts{busy.has("team") ? " · working…" : ""}</small>
        </span>
      </button>
      <input className="search" placeholder={`Search ${roster.agents.length} experts…`} value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Search experts" />
      <nav className="agent-list">
        {roster.groups.map((g) => {
          const agents = roster.agents.filter((a) => a.group === g && match(a));
          if (!agents.length) return null;
          return (
            <section key={g}>
              <h3>{g}</h3>
              {agents.map((a) => (
                <button key={a.id} className={`agent-item ${active === a.id ? "active" : ""}`} onClick={() => onSelect(a.id)} title={a.purpose}>
                  <Avatar agent={a} size={32} />
                  <span className="who">
                    <span className="name-row"><strong>{a.name}</strong><ModelBadge tier={a.model} config={config} />{busy.has(a.id) && <span className="dot" aria-label="working" />}</span>
                    <small>{a.title}</small>
                  </span>
                </button>
              ))}
            </section>
          );
        })}
      </nav>
      <p className="sidebar-foot">{roster.builtFrom.agents} agents · {roster.builtFrom.skills} skills · {roster.builtFrom.knowledgeDocs + roster.builtFrom.researchDocs} knowledge docs, compiled from the repository at build time.</p>
    </aside>
  );
}

// ---------------------------------------------------------------------------- Messages
function elapsed(m: UiMessage) {
  if (!m.startedAt) return "";
  const s = Math.round(((m.finishedAt ?? Date.now()) - m.startedAt) / 1000);
  return s >= 60 ? `${Math.floor(s / 60)}m ${s % 60}s` : `${s}s`;
}

function StatusPill({ status }: { status: ExpertRun["status"] }) {
  const label = { queued: "Queued", running: "Working", done: "Done", error: "Failed" }[status];
  return <span className={`pill ${status}`}>{label}</span>;
}

function Activity({ lines }: { lines: string[] }) {
  if (!lines.length) return null;
  const last = lines[lines.length - 1];
  return <div className="activity" title={lines.join("\n")}>{last.split("\n")[0]}</div>;
}

function ExpertCard({ run, config, defaultOpen = false }: { run: ExpertRun; config: AppConfig | null; defaultOpen?: boolean }) {
  const agent = agentById(run.agent);
  const [open, setOpen] = useState(defaultOpen);
  if (!agent) return null;
  return (
    <div className={`expert-card ${run.status}`}>
      <button className="expert-head" onClick={() => setOpen(!open)} aria-expanded={open}>
        <Avatar agent={agent} size={28} />
        <span className="who"><strong>{agent.name}</strong> <small>{agent.title}</small></span>
        <ModelBadge tier={agent.model} config={config} />
        <StatusPill status={run.status} />
        <span className="chev">{open ? "▾" : "▸"}</span>
      </button>
      {run.status === "running" && <Activity lines={run.activity} />}
      {open && (
        <div className="expert-body">
          {run.stage < 99 && <details className="brief"><summary>Brief from Olivia (stage {run.stage})</summary><Markdown text={run.brief} /></details>}
          {run.error ? <p className="error-text">{run.error}</p> : run.text ? <Markdown text={run.text} /> : <p className="muted">Waiting for {agent.name}…</p>}
        </div>
      )}
    </div>
  );
}

function TeamRunView({ run, config }: { run: TeamRun; config: AppConfig | null }) {
  const phases: [TeamRun["phase"], string][] = [["planning", "Triage"], ["experts", "Experts"], ["audit", "Verification"], ["synthesis", "Consolidation"]];
  const idx = phases.findIndex(([p]) => p === run.phase);
  return (
    <div className="team-run">
      <ol className="phases">
        {phases.map(([p, label], i) => (
          <li key={p} className={run.phase === "done" || i < idx ? "done" : i === idx ? "current" : ""}>{label}</li>
        ))}
      </ol>
      {run.phase === "planning" && <Activity lines={run.planActivity.length ? run.planActivity : ["Olivia is triaging the question…"]} />}
      {run.triage && <details className="triage"><summary>Olivia's triage: {run.experts.length} expert{run.experts.length === 1 ? "" : "s"} engaged</summary><Markdown text={run.triage} /></details>}
      {run.experts.map((e) => <ExpertCard key={e.agent} run={e} config={config} />)}
      {run.audit && <ExpertCard run={run.audit} config={config} />}
    </div>
  );
}

export function MessageView({ m, config }: { m: UiMessage; config: AppConfig | null }) {
  if (m.role === "user") {
    return <div className="msg user"><div className="bubble">{m.text}</div></div>;
  }
  const agent = m.agent ? agentById(m.agent) : undefined;
  return (
    <div className="msg assistant">
      <div className="msg-head">
        {agent ? <Avatar agent={agent} size={28} /> : null}
        <strong>{m.team ? "EnergyIQ Team · Olivia (Orchestrator)" : agent ? `${agent.name}, ${agent.title}` : "Assistant"}</strong>
        {m.status === "running" && <span className="pill running">Working · {elapsed(m)}</span>}
        {m.status === "done" && <span className="meta">{elapsed(m)}{m.model ? ` · ${m.model}` : ""}</span>}
      </div>
      {m.team && <TeamRunView run={m.team} config={config} />}
      {m.text ? <Markdown text={m.text} /> : m.status === "running" && !m.team ? <div className="typing"><span /><span /><span /></div> : null}
      {m.status === "running" && !m.team && <Activity lines={m.activity} />}
      {m.status === "running" && m.team?.phase === "synthesis" && <Activity lines={m.activity.length ? m.activity : ["Olivia is consolidating the team's inputs…"]} />}
      {m.error && <p className="error-text">⚠ {m.error}</p>}
    </div>
  );
}

// ---------------------------------------------------------------------------- Composer
export function Composer({ onSend, onStop, busy, disabled, placeholder }: { onSend: (text: string) => void; onStop: () => void; busy: boolean; disabled: boolean; placeholder: string }) {
  const [text, setText] = useState("");
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (el) { el.style.height = "auto"; el.style.height = Math.min(el.scrollHeight, 240) + "px"; }
  }, [text]);
  const send = () => { const t = text.trim(); if (!t || busy || disabled) return; onSend(t); setText(""); };
  return (
    <div className="composer">
      <textarea ref={ref} value={text} placeholder={placeholder} rows={1} aria-label="Message" disabled={disabled}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); } }} />
      {busy ? <button className="stop" onClick={onStop}>Stop</button> : <button className="send" onClick={send} disabled={disabled || !text.trim()}>Send</button>}
    </div>
  );
}

// ---------------------------------------------------------------------------- Profile drawer
export function ProfileDrawer({ agentId, config, onClose }: { agentId: string; config: AppConfig | null; onClose: () => void }) {
  const agent = agentById(agentId)!;
  const [info, setInfo] = useState<AgentInfo | null>(null);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<"overview" | "definition" | "skills" | "knowledge">("overview");
  useEffect(() => {
    setInfo(null); setError("");
    fetchAgentInfo(agentId).then(setInfo).catch((e) => setError(e.message));
  }, [agentId]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  const tabs: [typeof tab, string][] = [["overview", "Overview"], ["definition", "Agent definition"], ["skills", `Skills (${agent.skills.length})`], ["knowledge", `Knowledge (${agent.knowledgeDocs.length})`]];
  let body: ReactNode = <p className="muted">Loading…</p>;
  if (error) body = <p className="error-text">{error}</p>;
  else if (tab === "overview") body = (
    <div>
      <p className="purpose">{agent.purpose}</p>
      <dl className="facts">
        <dt>Agent ID</dt><dd><code>{agent.id}</code></dd>
        <dt>Model</dt><dd>{MODEL_LABEL[agent.model]} {config && <code>{config.models[agent.model]}</code>}</dd>
        <dt>Definition</dt><dd><code>{agent.definitionPath}</code></dd>
        <dt>Knowledge folder</dt><dd><code>knowledge/{agent.id}/</code> ({agent.knowledgeDocs.length} docs) + <code>docs/research/</code></dd>
      </dl>
      <h4>Description</h4>
      <p>{agent.description}</p>
      <h4>Preloaded skills</h4>
      <ul className="skill-list">{(info?.skills ?? agent.skills.map((s) => ({ name: s, description: "" }))).map((s) => <li key={s.name}><code>{s.name}</code>{s.description && <span> {s.description}</span>}</li>)}</ul>
    </div>
  );
  else if (!info) body = <p className="muted">Loading…</p>;
  else if (tab === "definition") body = <pre className="source">{info.definition}</pre>;
  else if (tab === "skills") body = info.skills.map((s) => (
    <details key={s.name} className="doc"><summary><code>{s.path}</code></summary><Markdown text={s.body} /></details>
  ));
  else body = (
    <>
      {info.knowledge.map((d) => <details key={d.path} className="doc"><summary><code>{d.path}</code></summary><Markdown text={d.content} /></details>)}
      <p className="muted small">Also provided to every expert: {info.research.map((r) => r.path).join(", ")}</p>
    </>
  );
  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <aside className="drawer" role="dialog" aria-label={`${agent.name} profile`} onClick={(e) => e.stopPropagation()}>
        <header>
          <Avatar agent={agent} size={44} />
          <div><h2>{agent.name}</h2><p>{agent.title}</p></div>
          <button className="close" onClick={onClose} aria-label="Close">×</button>
        </header>
        <div className="tabs" role="tablist">
          {tabs.map(([k, label]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? "active" : ""} onClick={() => setTab(k)}>{label}</button>)}
        </div>
        <div className="drawer-body">{body}</div>
      </aside>
    </div>
  );
}

// ---------------------------------------------------------------------------- Login
export function Login({ onSubmit, error }: { onSubmit: (pw: string) => void; error: string }) {
  const [pw, setPw] = useState("");
  return (
    <div className="login">
      <form onSubmit={(e) => { e.preventDefault(); onSubmit(pw); }}>
        <Logo size={48} />
        <h1>EnergyIQ</h1>
        <p>Expert team for Energy Marketing &amp; Trading</p>
        <input type="password" placeholder="App password" value={pw} onChange={(e) => setPw(e.target.value)} autoFocus aria-label="App password" />
        {error && <p className="error-text">{error}</p>}
        <button type="submit" disabled={!pw}>Sign in</button>
      </form>
    </div>
  );
}
