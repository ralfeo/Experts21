import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ASK_OFFLINE, AuthError, fetchConfig, runStep, setPassword, getPassword } from "./api";
import { Avatar, Composer, Login, Logo, MessageView, ModelBadge, ProfileDrawer, Sidebar } from "./components";
import { agentById, roster } from "./roster";
import { suggestionsFor, TEAM_SUGGESTIONS } from "./suggestions";
import { runTeam } from "./team";
import type { AppConfig, ChatTurn, TeamRun, UiMessage } from "./types";

type Conversations = Record<string, UiMessage[]>;
const uid = () => crypto.randomUUID();

/** Completed turns of a conversation, as plain text for the API. */
function historyOf(messages: UiMessage[]): ChatTurn[] {
  const turns: ChatTurn[] = [];
  for (const m of messages) {
    if (m.role === "user") turns.push({ role: "user", content: m.text });
    else if (m.status === "done" && m.text) turns.push({ role: "assistant", content: m.text });
    else if (turns.length && turns[turns.length - 1].role === "user") turns.pop(); // drop questions that never got an answer
  }
  // The public API accepts at most 20 turns; keep the most recent ones, starting with a user turn.
  let recent = turns.slice(-18);
  while (recent.length && recent[0].role !== "user") recent = recent.slice(1);
  return recent;
}

export default function App() {
  const [config, setConfig] = useState<AppConfig | null>(null);
  const [loadError, setLoadError] = useState("");
  const [needsLogin, setNeedsLogin] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [active, setActive] = useState<string>("team");
  const [convos, setConvos] = useState<Conversations>({});
  const [busy, setBusy] = useState<Set<string>>(new Set());
  const [profile, setProfile] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const controllers = useRef<Record<string, AbortController>>({});
  const scroller = useRef<HTMLDivElement>(null);

  const loadConfig = useCallback(async () => {
    try {
      const c = await fetchConfig();
      setConfig(c);
      setNeedsLogin(c.passwordRequired && !c.authorized);
      if (c.passwordRequired && !c.authorized && getPassword()) setLoginError("Incorrect password.");
    } catch (e) {
      setLoadError((e as Error).message);
    }
  }, []);
  useEffect(() => { void loadConfig(); }, [loadConfig]);

  const messages = convos[active] ?? [];
  const lastText = messages[messages.length - 1]?.text.length ?? 0;
  useEffect(() => { scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" }); }, [active, messages.length, lastText]);

  const updateMessage = useCallback((key: string, id: string, fn: (m: UiMessage) => UiMessage) => {
    setConvos((c) => ({ ...c, [key]: (c[key] ?? []).map((m) => (m.id === id ? fn(m) : m)) }));
  }, []);

  const setBusyFlag = (key: string, on: boolean) => setBusy((b) => { const n = new Set(b); if (on) n.add(key); else n.delete(key); return n; });

  const send = useCallback(async (text: string) => {
    if (!config) return;
    const key = active;
    const prior = convos[key] ?? [];
    const history = historyOf(prior);
    const userMsg: UiMessage = { id: uid(), role: "user", text, status: "done", activity: [] };
    const isTeam = key === "team";
    const reply: UiMessage = {
      id: uid(), role: "assistant", agent: isTeam ? "orchestrator" : key, text: "", status: "running", activity: [], startedAt: Date.now(),
      team: isTeam ? { phase: "planning", experts: [], planActivity: [] } : undefined,
    };
    setConvos((c) => ({ ...c, [key]: [...(c[key] ?? []), userMsg, reply] }));
    setBusyFlag(key, true);
    const ctrl = new AbortController();
    controllers.current[key] = ctrl;
    try {
      const result = isTeam
        ? await runTeam(config.transport, text, history, {
            update: (fn) => updateMessage(key, reply.id, (m) => ({ ...m, team: fn(m.team as TeamRun) })),
            onFinalProgress: (t, activity) => updateMessage(key, reply.id, (m) => ({ ...m, text: t, activity })),
          }, ctrl.signal)
        : await runStep(config.transport, { kind: "chat", agent: key, messages: [...history, { role: "user", content: text }] },
            (p) => updateMessage(key, reply.id, (m) => ({ ...m, text: p.text, activity: p.activity })), ctrl.signal);
      updateMessage(key, reply.id, (m) => ({ ...m, text: result.text, status: "done", model: result.model, usage: result.usage, finishedAt: Date.now() }));
    } catch (e) {
      const err = e as Error;
      if (err instanceof AuthError) { setPassword(""); setNeedsLogin(true); }
      const stopped = err.name === "AbortError";
      updateMessage(key, reply.id, (m) => ({
        ...m, status: "error", finishedAt: Date.now(), error: stopped ? "Stopped." : err.message,
        team: m.team ? { ...m.team, phase: "error" } : undefined,
      }));
    } finally {
      setBusyFlag(key, false);
      delete controllers.current[key];
    }
  }, [active, config, convos, updateMessage]);

  const stop = () => controllers.current[active]?.abort();
  const newChat = () => { stop(); setConvos((c) => ({ ...c, [active]: [] })); };
  const select = (id: string) => { setActive(id); setSidebarOpen(false); };

  const agent = active === "team" ? undefined : agentById(active);
  const suggestions = useMemo(() => (active === "team" ? TEAM_SUGGESTIONS : suggestionsFor(active)), [active]);

  if (needsLogin) {
    return <Login error={loginError} onSubmit={(pw) => { setPassword(pw); setLoginError(""); void loadConfig(); }} />;
  }

  return (
    <div className="app">
      <header className="topbar">
        <button className="menu" onClick={() => setSidebarOpen(!sidebarOpen)} aria-label="Toggle expert list">☰</button>
        <Logo />
        <div className="brand"><span className="wordmark">Energy<b>IQ</b></span><span className="tagline">Expert Team · Energy Marketing &amp; Trading</span></div>
        <a className="chip gx-chip-link" href="#/gas-ops">Gas Operations prototype →</a>
        <span className="chip" title="EnergyIQ agents support human decision-making. They never execute trades, nominations or purchases.">Decision support only · No trades executed</span>
      </header>
      {loadError && <div className="banner offline" role="status" title={loadError}>{ASK_OFFLINE}. Run the app with <code>netlify dev</code> or deploy it to Netlify to chat with the experts.</div>}
      {config && !config.apiKeyConfigured && <div className="banner error">ANTHROPIC_API_KEY is not set on the server. Add it in Netlify (Site configuration → Environment variables) and redeploy.</div>}
      {config && !config.passwordRequired && <div className="banner offline" role="note">Public demo: chat with the energy experts freely. Usage is limited per visitor to keep the service available. Simulated figures are hypothetical.</div>}
      <div className="layout">
        <Sidebar active={active} onSelect={select} config={config} busy={busy} open={sidebarOpen} />
        <main className="chat">
          <div className="chat-head">
            {agent ? <Avatar agent={agent} size={40} /> : <Avatar agent="team" size={40} />}
            <div className="title">
              <h1>{agent ? agent.name : "Ask the Whole Team"} {agent && <ModelBadge tier={agent.model} config={config} />}</h1>
              <p>{agent ? agent.title : `Olivia (Orchestrator) triages your question, briefs up to ${config?.maxTeamExperts ?? 8} experts, has Quinn verify every number, and returns one consolidated answer.`}</p>
            </div>
            <div className="actions">
              <button onClick={() => setProfile(agent ? agent.id : "orchestrator")}>{agent ? "Profile & knowledge" : "About Olivia"}</button>
              <button onClick={newChat} disabled={!messages.length}>New chat</button>
            </div>
          </div>
          <div className="messages" ref={scroller}>
            {messages.length === 0 ? (
              <div className="empty">
                <p className="lead">{agent ? agent.purpose : "Bring a multi-part business question. The orchestrator assembles the minimum set of experts, in dependency order (weather → load → gas burn → procurement → risk → finance → compliance), and reconciles their views."}</p>
                <p className="muted small">{agent ? `${agent.name} answers using the agent definition, ${agent.skills.length} preloaded skills and the knowledge folder from the EnergyIQ repository.` : `${roster.agents.length} experts available. A full team run takes several minutes.`}</p>
                <div className="suggestions">
                  {suggestions.map((s) => <button key={s} onClick={() => void send(s)} disabled={!config || busy.has(active)}>{s}</button>)}
                </div>
              </div>
            ) : messages.map((m) => <MessageView key={m.id} m={m} config={config} />)}
          </div>
          <Composer busy={busy.has(active)} disabled={!config} onSend={(t) => void send(t)} onStop={stop}
            placeholder={!config ? "Connecting to the EnergyIQ server…" : agent ? `Message ${agent.name} (${agent.title})…` : "Ask the whole team…"} />
          <p className="disclaimer">AI-generated analysis for decision support. Figures are modeled, not guaranteed. Verify before acting. Do not enter confidential or proprietary utility data.</p>
        </main>
      </div>
      {profile && <ProfileDrawer agentId={profile} config={config} onClose={() => setProfile(null)} />}
    </div>
  );
}
