// Read-only audit log view (spec §5). The server never logs bodies, passwords, cookies or tokens.
import { useCallback, useEffect, useState } from "react";
import { formatTime, getAudit, todayUtc, type AuditEntry } from "./api";

export function AuditLog({ onError }: { onError: (e: unknown) => void }) {
  const [entries, setEntries] = useState<AuditEntry[] | null>(null);
  const [error, setError] = useState("");
  const [date, setDate] = useState(todayUtc());
  const reload = useCallback(async () => {
    setEntries(null);
    try { setEntries(await getAudit(date)); setError(""); }
    catch (e) { try { onError(e); } catch { setError("Could not load the audit log."); setEntries([]); } }
  }, [onError, date]);
  useEffect(() => { void reload(); }, [reload]);

  return (
    <section aria-labelledby="st-audit-h">
      <div className="st-row">
        <h2 id="st-audit-h" className="st-h2">Audit log</h2>
        <div className="st-row">
          <label htmlFor="st-audit-date" className="st-inline-label">Day (UTC)</label>
          <input id="st-audit-date" type="date" value={date} max={todayUtc()} onChange={(e) => e.target.value && setDate(e.target.value)} />
          <button type="button" className="st-btn st-btn-ghost" onClick={() => void reload()}>Refresh</button>
        </div>
      </div>
      <p className="st-muted small">Append-only, kept 90 days. Message and file contents, passwords, cookies and tokens are never recorded.</p>
      {error && <p className="st-error" role="alert">{error}</p>}
      {entries === null ? <p className="st-muted" role="status">Loading…</p> : entries.length === 0 ? <p className="st-muted">No audit entries.</p> : (
        <div className="st-table-wrap" tabIndex={0} role="region" aria-label="Audit entries">
          <table className="st-table">
            <caption className="st-visually-hidden">Studio audit entries for {date}</caption>
            <thead><tr><th scope="col">Time</th><th scope="col">Event</th><th scope="col">Agent</th><th scope="col">Proposal</th><th scope="col">Paths</th><th scope="col">Commit</th><th scope="col">Reason</th><th scope="col">Context</th><th scope="col">Request</th></tr></thead>
            <tbody>
              {entries.map((e, i) => (
                <tr key={`${e.requestId ?? ""}-${i}`}>
                  <td>{formatTime(e.ts)}</td>
                  <td><code>{e.event}</code></td>
                  <td>{e.agent ?? "—"}</td>
                  <td>{e.proposalId ? <code>{e.proposalId}</code> : "—"}</td>
                  <td>{e.paths?.length ? e.paths.join(", ") : "—"}</td>
                  <td>{e.commitSha ? <code>{e.commitSha.slice(0, 12)}</code> : "—"}</td>
                  <td>{e.reason ?? "—"}</td>
                  <td>{e.ctx ?? "—"}</td>
                  <td>{e.requestId ? <code>{e.requestId.slice(0, 8)}</code> : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
