// Change proposals: list, detail with escaped plain-text unified diff and per-file SHA-256,
// high-impact highlighting, step-up approve (password again + contentHash) and reject.
import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import {
  approveProposal, diffTouchesFrontmatter, formatTime, getProposal, isHighImpactPath, listProposals, rejectProposal,
  sessionBranch, StudioError, type Proposal, type ProposalFile, type ProposalSummary, type StudioSession,
} from "./api";

const STATUS_LABEL: Record<string, string> = {
  pending: "Pending review", approving: "Approving…", committed: "Committed", rejected: "Rejected", stale: "Stale (branch moved)", expired: "Expired", failed: "Failed",
};

export function Proposals({ session, initialId, onError }: { session: StudioSession; initialId: string | null; onError: (e: unknown) => void }) {
  const [list, setList] = useState<ProposalSummary[] | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(initialId);
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    try { setList(await listProposals()); setError(""); }
    catch (e) { try { onError(e); } catch { setError("Could not load proposals."); setList([]); } }
  }, [onError]);
  useEffect(() => { void reload(); }, [reload]);
  useEffect(() => { if (initialId) setSelectedId(initialId); }, [initialId]);

  return (
    <div className="st-proposals">
      <section className="st-proposal-list" aria-labelledby="st-plist-h">
        <div className="st-row">
          <h2 id="st-plist-h" className="st-h2">Change proposals</h2>
          <button type="button" className="st-btn st-btn-ghost" onClick={() => void reload()}>Refresh</button>
        </div>
        {error && <p className="st-error" role="alert">{error}</p>}
        {list === null ? <p className="st-muted" role="status">Loading…</p> : list.length === 0 ? <p className="st-muted">No proposals yet. Ask a technical agent for a change.</p> : (
          <ul>
            {list.map((p) => {
              const high = (p.files ?? []).some((f) => f.highImpact || isHighImpactPath(f.path));
              return (
                <li key={p.id}>
                  <button type="button" className={`st-proposal-item${p.id === selectedId ? " is-active" : ""}`} aria-pressed={p.id === selectedId} onClick={() => setSelectedId(p.id)}>
                    <span className="st-proposal-summary">{p.summary || p.id}</span>
                    <span className="st-proposal-meta">
                      <StatusChip status={p.status} /> {high && <span className="st-chip st-chip-high">▲ High impact</span>} · {p.agent} · {formatTime(p.createdAt)}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
      <section className="st-proposal-detail" aria-live="polite">
        {selectedId ? <ProposalDetail key={selectedId} id={selectedId} session={session} onChanged={reload} onError={onError} /> : <p className="st-muted">Select a proposal to review its diff.</p>}
      </section>
    </div>
  );
}

function StatusChip({ status }: { status: string }) {
  const icon = status === "committed" ? "✓" : status === "rejected" ? "✕" : status === "failed" ? "!" : status === "stale" || status === "expired" ? "⟲" : "●";
  return <span className={`st-chip st-chip-${status}`}><span aria-hidden="true">{icon} </span>{STATUS_LABEL[status] ?? status}</span>;
}

function ProposalDetail({ id, session, onChanged, onError }: { id: string; session: StudioSession; onChanged: () => void; onError: (e: unknown) => void }) {
  const [p, setP] = useState<Proposal | null>(null);
  const [error, setError] = useState("");
  const [dialog, setDialog] = useState<"approve" | "reject" | null>(null);
  const [result, setResult] = useState("");

  const load = useCallback(async () => {
    try { setP(await getProposal(id)); setError(""); }
    catch (e) {
      if (e instanceof StudioError && e.status === 404) { setError("Proposal not found. It may have expired."); return; }
      try { onError(e); } catch { setError("Could not load this proposal."); }
    }
  }, [id, onError]);
  useEffect(() => { void load(); }, [load]);

  if (error) return <p className="st-error" role="alert">{error}</p>;
  if (!p) return <p className="st-muted" role="status">Loading proposal…</p>;

  const files: ProposalFile[] = p.files ?? [];
  const highFiles = files.filter((f) => f.highImpact || isHighImpactPath(f.path));
  const frontmatter = files.some((f) => f.frontmatterChanged || ((f.highImpact || isHighImpactPath(f.path)) && diffTouchesFrontmatter(f.diff)));
  const pending = p.status === "pending";
  const commitsOff = session.commitsEnabled === false;

  const finished = (msg: string) => { setDialog(null); setResult(msg); void load(); onChanged(); };

  return (
    <article aria-labelledby="st-pd-h">
      <h2 id="st-pd-h" className="st-h2">{p.summary || p.id}</h2>
      <dl className="st-facts">
        <dt>Status</dt><dd><StatusChip status={p.status} /></dd>
        <dt>Proposed by</dt><dd>{p.agent}</dd>
        <dt>Created</dt><dd>{formatTime(p.createdAt)}</dd>
        <dt>Target branch</dt><dd><code>{p.branch ?? sessionBranch(session) ?? "development branch"}</code></dd>
        {p.baseCommit && <><dt>Base commit</dt><dd><code>{p.baseCommit}</code></dd></>}
        <dt>Content hash</dt><dd><code className="st-hash">{p.contentHash}</code></dd>
        {p.commitSha && <><dt>Commit</dt><dd><code>{p.commitSha}</code></dd></>}
        {p.reason && <><dt>Reason</dt><dd>{p.reason}</dd></>}
      </dl>

      {highFiles.length > 0 && (
        <div className="st-warn" role="note">
          <strong>▲ High-impact change.</strong> {highFiles.length} file(s) under <code>.claude/agents</code> or <code>.claude/skills</code> feed the public agents' prompts and Claude Code tool grants.
          {frontmatter && <> <strong>Frontmatter changes detected</strong> (name, tools, model or skills): review them line by line.</>}
        </div>
      )}

      <h3 className="st-h3">Files ({files.length})</h3>
      <table className="st-table">
        <caption className="st-visually-hidden">Files in this proposal with their SHA-256</caption>
        <thead><tr><th scope="col">Path</th><th scope="col">Change</th><th scope="col">Size</th><th scope="col">SHA-256 (proposed content)</th></tr></thead>
        <tbody>
          {files.map((f) => (
            <tr key={f.path} className={f.highImpact || isHighImpactPath(f.path) ? "is-high" : undefined}>
              <td><code>{f.path}</code>{(f.highImpact || isHighImpactPath(f.path)) && <span className="st-chip st-chip-high">▲ High impact</span>}</td>
              <td>{f.op}</td>
              <td>{typeof f.bytes === "number" ? `${f.bytes.toLocaleString()} B` : "—"}</td>
              <td><code className="st-hash">{f.op === "delete" ? "(deleted)" : f.sha256 ?? "—"}</code></td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3 className="st-h3">Diff</h3>
      {files.map((f) => <DiffBlock key={f.path} file={f} />)}

      {result && <p className="st-ok" role="status">{result}</p>}
      <div className="st-actions">
        <button type="button" className="st-btn st-btn-primary" disabled={!pending || commitsOff} onClick={() => setDialog("approve")}>Approve and commit…</button>
        <button type="button" className="st-btn st-btn-danger" disabled={!pending} onClick={() => setDialog("reject")}>Reject…</button>
        {commitsOff && <span className="st-muted small">Commits are switched off on this deployment (approve disabled).</span>}
        {!pending && <span className="st-muted small">Only pending proposals can be approved or rejected.</span>}
      </div>

      {dialog === "approve" && <ApproveDialog proposal={p} high={highFiles.length > 0} branch={p.branch ?? sessionBranch(session)} onClose={() => setDialog(null)} onDone={finished} onError={onError} />}
      {dialog === "reject" && <RejectDialog proposal={p} onClose={() => setDialog(null)} onDone={finished} onError={onError} />}
    </article>
  );
}

function DiffBlock({ file }: { file: ProposalFile }) {
  return <DiffText text={file.diff ?? ""} label={`Diff for ${file.path}`} />;
}

/** Unified diff as escaped plain text: React text nodes only, never innerHTML. */
function DiffText({ text, label }: { text: string; label: string }) {
  if (!text) return <p className="st-muted">No diff available.</p>;
  const lines = text.split("\n");
  return (
    <pre className="st-diff" aria-label={label} tabIndex={0}>
      {lines.map((l, i) => {
        const cls = l.startsWith("+++") || l.startsWith("---") ? "meta" : l.startsWith("@@") ? "hunk" : l.startsWith("+") ? "add" : l.startsWith("-") ? "del" : "ctx";
        return <span key={i} className={`st-dl st-dl-${cls}`}>{l}{"\n"}</span>;
      })}
    </pre>
  );
}

/** Modal built on <dialog>: native focus trap and Esc; returns focus to the trigger when closed. */
function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    const trigger = document.activeElement as HTMLElement | null;
    if (d && !d.open) { if (typeof d.showModal === "function") d.showModal(); else d.setAttribute("open", ""); }
    return () => { trigger?.focus?.(); };
  }, []);
  return (
    <dialog ref={ref} className="st-dialog" aria-labelledby="st-dialog-h" onCancel={(e) => { e.preventDefault(); onClose(); }}>
      <h2 id="st-dialog-h" className="st-h2">{title}</h2>
      {children}
    </dialog>
  );
}

function ApproveDialog({ proposal, high, branch, onClose, onDone, onError }: {
  proposal: Proposal; high: boolean; branch?: string; onClose: () => void; onDone: (msg: string) => void; onError: (e: unknown) => void;
}) {
  const [password, setPassword] = useState("");
  const [confirmHigh, setConfirmHigh] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!password || busy || (high && !confirmHigh)) return;
    setBusy(true); setError("");
    try {
      const r = await approveProposal(proposal.id, password, proposal.contentHash, high && confirmHigh);
      onDone(r?.commitSha ? `Committed ${r.commitSha.slice(0, 12)} to ${r.branch ?? branch ?? "the development branch"}.` : "Approved.");
    } catch (err) {
      // Every failure is shown in the dialog. A 401 here is usually the step-up password; the
      // session check on the next request moves the owner to sign-in if the session really ended.
      if (err instanceof StudioError && err.status === 401 && err.code !== "password_incorrect") setError("Your session ended or the password was not accepted. Nothing was committed.");
      else if (err instanceof StudioError) setError(err.message.includes("Nothing was committed") ? err.message : `${err.message} Nothing was committed.`);
      else { try { onError(err); } catch { setError("Approval failed. Nothing was committed."); } }
    } finally {
      setPassword(""); // never kept after the attempt
      setBusy(false);
    }
  }

  return (
    <Modal title="Approve and commit this proposal" onClose={onClose}>
      <form onSubmit={submit}>
        <p>This commits {proposal.files?.length ?? 0} file(s) to <code>{branch ?? "the development branch"}</code>. It does <strong>not</strong> touch <code>main</code> or production.</p>
        <p className="small">You are approving content hash <code className="st-hash">{proposal.contentHash}</code>. If the proposal changed since you reviewed it, the server refuses.</p>
        {high && (
          <div className="st-warn" role="note">
            <label className="st-check">
              <input type="checkbox" checked={confirmHigh} onChange={(e) => setConfirmHigh(e.target.checked)} />
              <span><strong>Confirm high-impact change.</strong> This proposal edits files under <code>.claude/agents</code> or <code>.claude/skills</code>,
              which change agent prompts and tool grants. I reviewed those changes line by line and confirm them.</span>
            </label>
          </div>
        )}
        <label htmlFor="st-approve-pw">Re-enter your account password to confirm</label>
        <input id="st-approve-pw" type="password" autoComplete="current-password" required autoFocus value={password} onChange={(e) => setPassword(e.target.value)} disabled={busy} />
        {error && <p className="st-error" role="alert">{error}</p>}
        <div className="st-actions">
          <button type="submit" className="st-btn st-btn-primary" disabled={busy || !password || (high && !confirmHigh)}>{busy ? "Committing…" : "Approve and commit"}</button>
          <button type="button" className="st-btn st-btn-ghost" onClick={onClose} disabled={busy}>Cancel</button>
        </div>
      </form>
    </Modal>
  );
}

function RejectDialog({ proposal, onClose, onDone, onError }: { proposal: Proposal; onClose: () => void; onDone: (msg: string) => void; onError: (e: unknown) => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true); setError("");
    try { await rejectProposal(proposal.id); onDone("Proposal rejected. Nothing was committed."); }
    catch (err) {
      if (err instanceof StudioError && err.status !== 401) setError(err.message);
      else { try { onError(err); } catch { setError("Could not reject the proposal."); } }
    } finally { setBusy(false); }
  }
  return (
    <Modal title="Reject this proposal" onClose={onClose}>
      <form onSubmit={submit}>
        <p>Reject <strong>{proposal.summary || proposal.id}</strong>? Nothing is committed and the proposal cannot be approved afterwards. The rejection is recorded in the audit log.</p>
        {error && <p className="st-error" role="alert">{error}</p>}
        <div className="st-actions">
          <button type="submit" className="st-btn st-btn-danger" disabled={busy} autoFocus>{busy ? "Rejecting…" : "Reject proposal"}</button>
          <button type="button" className="st-btn st-btn-ghost" onClick={onClose} disabled={busy}>Cancel</button>
        </div>
      </form>
    </Modal>
  );
}
