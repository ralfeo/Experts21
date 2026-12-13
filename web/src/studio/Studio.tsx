// Technical Development Studio (#/studio): owner-only console for the technical agents.
// Authorization is enforced server-side on every endpoint (spec §3b); this UI only reflects it.
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { getSession, login, logout, StudioDisabled, StudioError, type StudioSession } from "./api";
import { StudioChat } from "./StudioChat";
import { Proposals } from "./Proposals";
import { AuditLog } from "./AuditLog";
import "../gasops/motion.css"; // gx design tokens (durations, easing, radii, glows)
import "./studio.css";

type Phase = "loading" | "disabled" | "unavailable" | "login" | "ready";
type Tab = "chat" | "proposals" | "audit";

export const BANNER = "Admin only · commits go to the development branch, never production · every change needs your approval";

export default function Studio() {
  const [phase, setPhase] = useState<Phase>("loading");
  const [session, setSession] = useState<StudioSession | null>(null);
  const [notice, setNotice] = useState<string>("");
  const [tab, setTab] = useState<Tab>("chat");
  const [openProposal, setOpenProposal] = useState<string | null>(null);

  const handleError = useCallback((e: unknown) => {
    if (e instanceof StudioDisabled) setPhase("disabled");
    else if (e instanceof StudioError && e.status === 503) setPhase("unavailable");
    else if (e instanceof StudioError && e.status === 401) { setSession(null); setNotice(e.message); setPhase("login"); }
    else throw e;
  }, []);

  const refreshSession = useCallback(async () => {
    try {
      const s = await getSession();
      setSession(s);
      setPhase(s?.authenticated ? "ready" : "login");
    } catch (e) {
      try { handleError(e); } catch { setNotice("Could not reach the Studio. Check your connection and reload."); setPhase("login"); }
    }
  }, [handleError]);

  useEffect(() => { void refreshSession(); }, [refreshSession]);

  const onSignedIn = (s: StudioSession) => { setSession(s); setNotice(""); setPhase("ready"); void refreshSession(); };
  const onLogout = async () => {
    try { await logout(); } catch { /* the cookie is cleared server-side; ignore network errors */ }
    setSession(null); setNotice("Signed out."); setPhase("login");
  };
  const showProposal = (id: string) => { setOpenProposal(id); setTab("proposals"); };

  return (
    <div className="st-app gx-root">
      <header className="st-header">
        <div className="st-brand"><span aria-hidden="true">⚙</span> EnergyIQ <strong>Technical Development Studio</strong></div>
        <nav className="st-header-links" aria-label="Studio">
          <a href="#/chat">Expert Chat</a>
          {phase === "ready" && <button type="button" className="st-btn st-btn-ghost" onClick={onLogout}>Sign out</button>}
        </nav>
      </header>
      <p className="st-banner" role="note"><span aria-hidden="true">🔒 </span>{BANNER}</p>

      <main className="st-main" id="studio-main">
        {phase === "loading" && <p className="st-muted" role="status">Checking your Studio session…</p>}
        {phase === "disabled" && (
          <section className="st-card st-center" aria-labelledby="st-disabled-h">
            <h1 id="st-disabled-h">Studio is not enabled on this deployment</h1>
            <p className="st-muted">The Technical Development Studio runs only on approved development deployments. Production never enables it.</p>
            <p><a href="#/chat">Back to Expert Chat</a></p>
          </section>
        )}
        {phase === "unavailable" && (
          <section className="st-card st-center" aria-labelledby="st-unavail-h">
            <h1 id="st-unavail-h">Studio unavailable</h1>
            <p className="st-muted">The Studio is switched on but its server configuration is incomplete. An administrator must check the deployment settings.</p>
          </section>
        )}
        {phase === "login" && <LoginForm notice={notice} onSignedIn={onSignedIn} onError={handleError} />}
        {phase === "ready" && session && (
          <>
            <div className="st-tabs" role="tablist" aria-label="Studio sections">
              {(["chat", "proposals", "audit"] as Tab[]).map((t) => (
                <button key={t} type="button" role="tab" id={`st-tab-${t}`} aria-selected={tab === t} aria-controls={`st-panel-${t}`}
                  className={`st-tab${tab === t ? " is-active" : ""}`} onClick={() => setTab(t)}>
                  {t === "chat" ? "Technical agents" : t === "proposals" ? "Change proposals" : "Audit log"}
                </button>
              ))}
            </div>
            <section role="tabpanel" id={`st-panel-${tab}`} aria-labelledby={`st-tab-${tab}`} className="st-panel">
              {tab === "chat" && <StudioChat onError={handleError} onOpenProposal={showProposal} />}
              {tab === "proposals" && <Proposals session={session} initialId={openProposal} onError={handleError} />}
              {tab === "audit" && <AuditLog onError={handleError} />}
            </section>
          </>
        )}
      </main>
    </div>
  );
}

function LoginForm({ notice, onSignedIn, onError }: { notice: string; onSignedIn: (s: StudioSession) => void; onError: (e: unknown) => void }) {
  // The password lives only in this component's state while typing and is cleared after every attempt.
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => { inputRef.current?.focus(); }, []);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!password || busy) return;
    setBusy(true); setError("");
    try {
      const s = await login(password);
      onSignedIn(s ?? { authenticated: true });
    } catch (err) {
      if (err instanceof StudioError && err.status === 401) setError("Sign-in failed. Check the password and try again.");
      else if (err instanceof StudioError && err.status === 429) setError("Too many attempts. Sign-in is locked for a while; try again later.");
      else {
        try { onError(err); } catch { setError("Could not sign in. Check your connection and try again."); }
      }
    } finally {
      setPassword("");
      setBusy(false);
      inputRef.current?.focus();
    }
  }

  return (
    <section className="st-card st-login" aria-labelledby="st-login-h">
      <svg className="st-lock" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fbbf24" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="4.5" y="10.5" width="15" height="10" rx="2.5" /><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" /><circle cx="12" cy="15.5" r="1.2" fill="#fbbf24" stroke="none" /></svg>
      <h1 id="st-login-h">Administrator sign-in</h1>
      <p className="st-muted">Only the product owner may use the Studio. Your password is checked on the server and is never stored in this browser.</p>
      {notice && <p className="st-note" role="status">{notice}</p>}
      <form onSubmit={submit}>
        <label htmlFor="st-password">Studio password</label>
        <input id="st-password" ref={inputRef} type="password" autoComplete="current-password" required value={password}
          onChange={(e) => setPassword(e.target.value)} disabled={busy} aria-describedby={error ? "st-login-err" : undefined} />
        {error && <p id="st-login-err" className="st-error" role="alert">{error}</p>}
        <button type="submit" className="st-btn st-btn-primary" disabled={busy || !password}>{busy ? "Signing in…" : "Sign in"}</button>
      </form>
    </section>
  );
}
