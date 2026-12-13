// Alert rail, toasts and critical banner for the control center. Alerts themselves come from the engine
// (operationalAlerts, a pure function of the state); this file only tracks UI state (seen, acknowledged, resolved).
import { useEffect, useState } from "react";
import type { AlertSeverity, OperationalAlert } from "../sim/types.ts";

export const SEVERITY: Record<AlertSeverity, { label: string; icon: string; toastMs: number | null; ackRequired: boolean }> = {
  info: { label: "Info", icon: "ⓘ", toastMs: 5000, ackRequired: false },
  watch: { label: "Watch", icon: "◉", toastMs: 8000, ackRequired: false },
  warning: { label: "Warning", icon: "▲", toastMs: null, ackRequired: true },
  critical: { label: "Critical", icon: "⬣", toastMs: null, ackRequired: true },
};
const ORDER: Record<AlertSeverity, number> = { critical: 0, warning: 1, watch: 2, info: 3 };

export interface RailItem { alert: OperationalAlert; firstClock: string; resolvedClock?: string; ackClock?: string }

/** Needs-attention count for the tab badge: unacknowledged, still-active warning and critical alerts. */
export const unackCount = (items: RailItem[]) => items.filter((i) => !i.resolvedClock && !i.ackClock && SEVERITY[i.alert.severity].ackRequired).length;
export const unackCritical = (items: RailItem[]) => items.filter((i) => !i.resolvedClock && !i.ackClock && i.alert.severity === "critical");

export function AlertsPanel({ items, onAck, onView, railRef }: {
  items: RailItem[]; onAck: (id: string) => void; onView: (a: OperationalAlert) => void; railRef?: React.Ref<HTMLUListElement>;
}) {
  // Unacknowledged and active first; then acknowledged; then resolved. Stable within a group (severity order from the engine).
  const rank = (i: RailItem) => (i.resolvedClock ? 2 : i.ackClock ? 1 : 0);
  const sorted = [...items].sort((a, b) => rank(a) - rank(b) || ORDER[a.alert.severity] - ORDER[b.alert.severity]);
  if (!sorted.length) return <p className="gx-muted">No alerts. Alerts appear here as the simulated gas day unfolds.</p>;
  return (
    <ul className="gx-rail" ref={railRef} aria-label="Operational alerts">
      {sorted.map((i) => {
        const sev = SEVERITY[i.alert.severity];
        const segs = i.alert.segmentIds;
        return (
          <li key={i.alert.id} className={`gx-alert-item ${i.alert.severity} ${i.resolvedClock ? "resolved" : ""} ${i.ackClock ? "acked" : ""}`}>
            <div className="hd"><span className="sev"><span aria-hidden="true">{sev.icon}</span> {sev.label}</span><span className="t">{i.firstClock} · {i.alert.source}</span></div>
            <b>{i.alert.title}</b>
            <p>{i.alert.message}</p>
            <div className="ft">
              {segs.length > 0 && <button type="button" className="gx-btn small" onClick={() => onView(i.alert)}>View segment</button>}
              {i.resolvedClock ? <span className="state">Resolved {i.resolvedClock}</span>
                : i.ackClock ? <span className="state">Acknowledged {i.ackClock}</span>
                : <button type="button" className="gx-btn small ack" onClick={() => onAck(i.alert.id)} aria-label={`Acknowledge: ${i.alert.title}`}>Acknowledge</button>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/** Transient toasts for new info, watch and warning alerts (critical uses the banner). They never take focus; timers pause on hover and focus. */
export interface Toast { id: string; severity: AlertSeverity; title: string }
export function Toasts({ toasts, dismiss, view }: { toasts: Toast[]; dismiss: (id: string) => void; view: (id: string) => void }) {
  return (
    <div className="gx-toasts">
      {toasts.slice(-3).map((t) => <ToastItem key={t.id} t={t} dismiss={dismiss} view={view} />)}
    </div>
  );
}
function ToastItem({ t, dismiss, view }: { t: Toast; dismiss: (id: string) => void; view: (id: string) => void }) {
  const [paused, setPaused] = useState(false);
  const ms = SEVERITY[t.severity].toastMs;
  useEffect(() => {
    if (ms === null || paused) return;
    const h = setTimeout(() => dismiss(t.id), ms);
    return () => clearTimeout(h);
  }, [ms, paused, dismiss, t.id]);
  return (
    <div className={`gx-toast ${t.severity}`} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <span className="sev"><span aria-hidden="true">{SEVERITY[t.severity].icon}</span> {SEVERITY[t.severity].label}</span>
      <span className="tt">{t.title}</span>
      <button type="button" className="gx-btn small" onClick={() => view(t.id)}>View</button>
      <button type="button" className="gx-x" onClick={() => dismiss(t.id)} aria-label={`Dismiss: ${t.title}`}>×</button>
    </div>
  );
}
