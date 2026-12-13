// #/account: optional EnergyIQ account (Supabase email + password, Step 11).
// Nothing public needs an account: the intro, challenge, landing page, Operations Center, Expert Chat,
// AI Workforce, How it works and Resources all stay open. Accounts matter only for administrators;
// the server grants Studio access only to role super_admin, which a user can never give themselves.
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { callbackAtLoad, getAuth, redirectTo, type AuthClient } from "../auth/supabase";
import "../gasops/motion.css";
import "../studio/studio.css";

type View = "loading" | "unavailable" | "signin" | "signup" | "forgot" | "recovery" | "signedin";
interface Me { email: string; role: "user" | "super_admin" }

const MIN_PW = 8;

function friendly(e: unknown): string {
  const m = e instanceof Error ? e.message : String(e ?? "");
  if (/invalid login credentials/i.test(m)) return "Email or password is incorrect.";
  if (/email not confirmed/i.test(m)) return "Please confirm your email first. Check your inbox for the confirmation link.";
  if (/rate limit|too many/i.test(m)) return "Too many emails or attempts right now. Please wait and try again later.";
  if (/already registered|already been registered/i.test(m)) return "An account with this email already exists. Sign in instead.";
  if (/same.*password|different from the old/i.test(m)) return "Choose a password different from your current one.";
  if (/password/i.test(m) && /(weak|short|at least|characters)/i.test(m)) return `Choose a stronger password (at least ${MIN_PW} characters).`;
  return m && m.length < 200 ? m : "Something went wrong. Please try again.";
}

export default function Account() {
  const [auth, setAuth] = useState<AuthClient | null>(null);
  const [view, setView] = useState<View>("loading");
  const [me, setMe] = useState<Me | null>(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState(callbackAtLoad.kind === "error" ? `${callbackAtLoad.error} You can request a new link below.` : "");
  const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");

  const loadMe = useCallback(async (a: AuthClient) => {
    const { data } = await a.getSession();
    const token = data.session?.access_token;
    if (!token) { setMe(null); return false; }
    const r = await fetch("/api/auth/me", { headers: { authorization: `Bearer ${token}` }, cache: "no-store" });
    if (r.ok) { setMe(await r.json()); return true; }
    const j = await r.json().catch(() => ({}));
    setError(typeof j.error === "string" && r.status === 403 ? j.error : "");
    setMe({ email: data.session?.user.email ?? "", role: "user" });
    return true;
  }, []);

  useEffect(() => {
    let off = () => {};
    (async () => {
      const a = await getAuth();
      if (!a) { setView("unavailable"); return; }
      setAuth(a);
      // A callback URL (#access_token=… or #error=…) has been consumed; show the normal account route.
      if (callbackAtLoad.kind && location.hash !== "#/account") history.replaceState(null, "", "#/account");
      const sub = a.onAuthStateChange((event) => {
        if (event === "PASSWORD_RECOVERY") setView("recovery");
        if (event === "SIGNED_OUT") { setMe(null); setView("signin"); }
      });
      off = () => sub.data.subscription.unsubscribe();
      if (callbackAtLoad.kind === "recovery") { setView("recovery"); return; }
      const signedIn = await loadMe(a);
      if (signedIn && callbackAtLoad.kind === "signup") setNotice("Your email is confirmed and you are signed in.");
      setView(signedIn ? "signedin" : "signin");
    })();
    return () => off();
  }, [loadMe]);

  const go = (v: View) => { setView(v); setError(""); setNotice(""); setPw(""); setPw2(""); };

  async function run(task: () => Promise<void>) {
    if (busy) return;
    setBusy(true); setError(""); setNotice("");
    try { await task(); } catch (e) { setError(friendly(e)); } finally { setBusy(false); }
  }

  const signIn = (e: FormEvent) => { e.preventDefault(); void run(async () => {
    const { error: err } = await auth!.signInWithPassword({ email: email.trim(), password: pw });
    setPw("");
    if (err) throw err;
    await loadMe(auth!); setView("signedin");
  }); };

  const signUp = (e: FormEvent) => { e.preventDefault(); void run(async () => {
    if (pw.length < MIN_PW) throw new Error(`Choose a stronger password (at least ${MIN_PW} characters).`);
    if (pw !== pw2) throw new Error("The two passwords do not match.");
    const { data, error: err } = await auth!.signUp({ email: email.trim(), password: pw, options: { emailRedirectTo: redirectTo() } });
    setPw(""); setPw2("");
    if (err) throw err;
    if (data.session) { await loadMe(auth!); setView("signedin"); return; }
    setView("signin");
    setNotice(`Check ${email.trim()} for a confirmation link, then sign in. If no email arrives within a few minutes, check spam.`);
  }); };

  const forgot = (e: FormEvent) => { e.preventDefault(); void run(async () => {
    const { error: err } = await auth!.resetPasswordForEmail(email.trim(), { redirectTo: redirectTo() });
    if (err) throw err;
    setView("signin");
    setNotice(`If an account exists for ${email.trim()}, a password reset link is on its way.`);
  }); };

  const setNewPassword = (e: FormEvent) => { e.preventDefault(); void run(async () => {
    if (pw.length < MIN_PW) throw new Error(`Choose a stronger password (at least ${MIN_PW} characters).`);
    if (pw !== pw2) throw new Error("The two passwords do not match.");
    const { error: err } = await auth!.updateUser({ password: pw });
    setPw(""); setPw2("");
    if (err) throw err;
    await loadMe(auth!); setView("signedin"); setNotice("Your password has been updated.");
  }); };

  const signOut = () => void run(async () => {
    await auth!.signOut();
    setMe(null); setView("signin"); setNotice("Signed out.");
  });

  const emailField = (
    <>
      <label htmlFor="ac-email">Email</label>
      <input id="ac-email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} disabled={busy} />
    </>
  );
  const msgs = (
    <>
      {notice && <p className="st-note" role="status">{notice}</p>}
      {error && <p className="st-error" role="alert">{error}</p>}
    </>
  );

  return (
    <div className="st-app gx-root">
      <main className="st-main" id="account-main">
        <section className="st-card st-login" aria-labelledby="ac-h">
          {view === "loading" && <p className="st-muted" role="status">Loading your account…</p>}

          {view === "unavailable" && (<>
            <h1 id="ac-h">Accounts unavailable</h1>
            <p className="st-muted">Accounts are not configured on this deployment. Everything public still works without one.</p>
          </>)}

          {view === "signin" && (<>
            <h1 id="ac-h">Sign in</h1>
            <p className="st-muted">You do not need an account to explore EnergyIQ. Accounts are for administrators of the Technical Development Studio.</p>
            {msgs}
            <form onSubmit={signIn}>
              {emailField}
              <label htmlFor="ac-pw">Password</label>
              <input id="ac-pw" type="password" autoComplete="current-password" required value={pw} onChange={(e) => setPw(e.target.value)} disabled={busy} />
              <button type="submit" className="st-btn st-btn-primary" disabled={busy || !email || !pw}>{busy ? "Signing in…" : "Sign in"}</button>
            </form>
            <p className="small"><button type="button" className="st-btn st-btn-ghost" onClick={() => go("forgot")}>Forgot password?</button>{" "}
              <button type="button" className="st-btn st-btn-ghost" onClick={() => go("signup")}>Create an account</button></p>
          </>)}

          {view === "signup" && (<>
            <h1 id="ac-h">Create an account</h1>
            <p className="st-muted">New accounts are ordinary users. Only the product owner can grant administrator access.</p>
            {msgs}
            <form onSubmit={signUp}>
              {emailField}
              <label htmlFor="ac-pw">Password (at least {MIN_PW} characters)</label>
              <input id="ac-pw" type="password" autoComplete="new-password" required minLength={MIN_PW} value={pw} onChange={(e) => setPw(e.target.value)} disabled={busy} />
              <label htmlFor="ac-pw2">Confirm password</label>
              <input id="ac-pw2" type="password" autoComplete="new-password" required minLength={MIN_PW} value={pw2} onChange={(e) => setPw2(e.target.value)} disabled={busy} />
              <button type="submit" className="st-btn st-btn-primary" disabled={busy || !email || !pw || !pw2}>{busy ? "Creating…" : "Create account"}</button>
            </form>
            <p className="small"><button type="button" className="st-btn st-btn-ghost" onClick={() => go("signin")}>I already have an account</button></p>
          </>)}

          {view === "forgot" && (<>
            <h1 id="ac-h">Reset your password</h1>
            <p className="st-muted">Enter your email and we will send a link to choose a new password.</p>
            {msgs}
            <form onSubmit={forgot}>
              {emailField}
              <button type="submit" className="st-btn st-btn-primary" disabled={busy || !email}>{busy ? "Sending…" : "Send reset link"}</button>
            </form>
            <p className="small"><button type="button" className="st-btn st-btn-ghost" onClick={() => go("signin")}>Back to sign in</button></p>
          </>)}

          {view === "recovery" && (<>
            <h1 id="ac-h">Choose a new password</h1>
            {msgs}
            <form onSubmit={setNewPassword}>
              <label htmlFor="ac-pw">New password (at least {MIN_PW} characters)</label>
              <input id="ac-pw" type="password" autoComplete="new-password" required minLength={MIN_PW} value={pw} onChange={(e) => setPw(e.target.value)} disabled={busy} />
              <label htmlFor="ac-pw2">Confirm new password</label>
              <input id="ac-pw2" type="password" autoComplete="new-password" required minLength={MIN_PW} value={pw2} onChange={(e) => setPw2(e.target.value)} disabled={busy} />
              <button type="submit" className="st-btn st-btn-primary" disabled={busy || !pw || !pw2}>{busy ? "Saving…" : "Save new password"}</button>
            </form>
          </>)}

          {view === "signedin" && (<>
            <h1 id="ac-h">Your account</h1>
            {msgs}
            <p>Signed in as <strong>{me?.email}</strong></p>
            <p className="st-muted">Role: {me?.role === "super_admin" ? "Super administrator" : "User"}</p>
            {me?.role === "super_admin"
              ? <p><a className="st-btn st-btn-primary" href="#/studio">Open the Technical Development Studio</a></p>
              : <p className="st-muted small">Ordinary accounts have the same access as visitors. The Studio is limited to the product owner.</p>}
            <p><button type="button" className="st-btn" onClick={signOut} disabled={busy}>Sign out</button></p>
          </>)}
        </section>
      </main>
    </div>
  );
}
