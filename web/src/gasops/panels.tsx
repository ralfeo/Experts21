// Desk and detail panels of the Gas Operations control center. Every number comes from the deterministic engine
// (../sim/engine.ts); these components only format and call engine actions.
import { type ReactNode, useEffect, useRef, useState } from "react";
import { ASK_OFFLINE, AuthError, fetchConfig, runStep } from "../api";
import { Markdown } from "../components";
import {
  CONSTRAINED_SEGMENT, DEFAULT_ASSUMPTIONS, DEMAND_SPIKE_INCREMENT, JOURNEY, applyConstraint, closeGasDay, confirmSchedules, evaluateRoute,
  firmLimit, nodeName, nominate, purchase, routeById, routeRate, summarize, updateRequirement, utilityUsage,
} from "../sim/engine.ts";
import type { Assumptions, NaesbCycle, RouteEvaluation, Segment, SimState } from "../sim/types.ts";
import type { AppConfig } from "../types";
import { AgentAvatar, type AgentKey, type AvatarState } from "./Avatars";
import { AnimatedNumber } from "../ui/AnimatedNumber";

export const fmt = (n: number) => n.toLocaleString("en-US");
export const usd = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 });
export const price = (n: number) => `$${n.toFixed(2)}`;
export type Act = (fn: (s: SimState) => SimState) => void;

export function Kpis({ sim, summary }: { sim: SimState; summary: ReturnType<typeof summarize> }) {
  const tiles: [string, string, string?][] = [
    ["Requirement", fmt(sim.requirement), "MMBtu/d"],
    ["Purchased", fmt(summary.purchased), "MMBtu/d"],
    ["Nominated", fmt(summary.nominated), "MMBtu/d"],
    ["Scheduled", fmt(summary.scheduled), "MMBtu/d"],
    [sim.dayClosed ? "Delivered" : "Shortfall", sim.dayClosed ? fmt(summary.delivered) : fmt(summary.shortfall), "MMBtu/d"],
    sim.dayClosed
      ? ["Delivered cost", usd(summary.totalCost), `${summary.premiumVsBaseline >= 0 ? "+" : ""}${usd(summary.premiumVsBaseline)} vs plan ${usd(summary.baselineCost)}`]
      : ["Scheduled gas cost", usd(summary.totalCost), `plan ${usd(summary.baselineCost)} for ${fmt(sim.requirement)}`],
  ];
  return (
    <div className="gx-kpis" role="group" aria-label="Key figures (simulated)">
      {tiles.map(([k, v, u], i) => (
        <div key={k} className={`gx-kpi ${i === 4 && !sim.dayClosed && summary.shortfall > 0 && summary.purchased > 0 ? "alert" : ""}`}>
          <small>{k}</small><b>{v}</b>{u && <small className="u">{u}</small>}
        </div>
      ))}
    </div>
  );
}

// ---------------- Event log (engine log, plus UI-only acknowledgement entries) ----------------
export interface UiLog { at: number; clock: string; message: string }
export function Log({ sim, ui }: { sim: SimState; ui: UiLog[] }) {
  const ref = useRef<HTMLOListElement>(null);
  useEffect(() => { ref.current?.scrollTo({ top: ref.current.scrollHeight }); }, [sim.log.length, ui.length]);
  const rows: ReactNode[] = [];
  const pushUi = (at: number) => ui.filter((u) => u.at === at).forEach((u, i) => rows.push(<li key={`u${at}-${i}-${u.clock}`} className="info"><span>{u.clock}</span><b>UI</b> {u.message}</li>));
  pushUi(0);
  sim.log.forEach((l, i) => { rows.push(<li key={i} className={l.kind}><span>{l.clock}</span><b>{l.actor}</b> {l.message}</li>); pushUi(i + 1); });
  return <ol ref={ref} className="gx-logol" aria-label="Event log entries">{rows}</ol>;
}

// ---------------- Trading ----------------
const evaluateRouteFrom = (sim: SimState, node: string) =>
  sim.network.routes.filter((r) => r.from === node).map((r) => evaluateRoute(sim, r.id)).filter((e) => e.feasible).sort((a, b) => a.transportRate - b.transportRate)[0];

export function TradingDesk({ sim, act }: { sim: SimState; act: Act }) {
  const summary = summarize(sim);
  const [qty, setQty] = useState<Record<string, number>>({});
  return (
    <div>
      <p className="gx-who">Gas Trader · Marcus (AI agent)</p>
      <p className="gx-muted">Fuel requirement for gas day D: <b>{fmt(sim.requirement)} MMBtu/d</b>. Remaining shortfall on scheduled transport: <b>{fmt(summary.shortfall)}</b>. Buying gas does <b>not</b> confirm transport: the scheduler must nominate it and the pipeline must schedule it.</p>
      <div className="gx-scroll" role="region" aria-label="Supplier offers" tabIndex={0}>
        <table className="gx-table">
          <caption className="gx-sr">Supplier offers (fictional)</caption>
          <thead><tr><th scope="col">Supplier (fictional)</th><th scope="col">Receipt point</th><th scope="col">Commodity</th><th scope="col">Delivered*</th><th scope="col">Left</th><th scope="col">Buy</th></tr></thead>
          <tbody>
            {sim.network.offers.map((o) => {
              const left = o.available - sim.purchases.filter((p) => p.offerId === o.id).reduce((a, p) => a + p.quantity, 0);
              const r = evaluateRouteFrom(sim, o.receiptNode);
              const q = qty[o.id] ?? Math.max(0, Math.min(left, summary.shortfall));
              return (
                <tr key={o.id}>
                  <td>{o.supplier}</td><td>{nodeName(sim, o.receiptNode).replace(/ \(.*\)$/, "")}</td>
                  <td>{price(o.commodityPrice)}</td>
                  <td title={r ? `Via ${r.name}` : "No feasible route now"}>{r ? price(o.commodityPrice + r.transportRate) : "n/a"}</td>
                  <td>{fmt(left)}</td>
                  <td className="gx-buy">
                    <input type="number" min={0} step={1000} value={q} aria-label={`Quantity from ${o.supplier}`} onChange={(e) => setQty({ ...qty, [o.id]: Number(e.target.value) })} />
                    <button className="gx-btn small" disabled={sim.dayClosed || left <= 0} onClick={() => act((s) => purchase(s, o.id, q, s.step >= 9 ? "replacement" : "baseload"))}>Buy</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="gx-fine">*Delivered = commodity + usage rate on the cheapest route that is feasible right now. Prices are hypothetical.</p>
      <div className="gx-actions">
        <button className="gx-btn small" disabled={sim.dayClosed}
          onClick={() => act((s) => updateRequirement(s, s.requirement + DEMAND_SPIKE_INCREMENT, "Hypothetical weather update: afternoon highs revised up 3°F; dispatch adds a peaking block and more combined-cycle burn."))}>
          Weather update: +{fmt(DEMAND_SPIKE_INCREMENT)} MMBtu/d (hypothetical)
        </button>
      </div>
      <h3>Purchases sent to the scheduler</h3>
      <PurchasesTable sim={sim} />
    </div>
  );
}

export function PurchasesTable({ sim }: { sim: SimState }) {
  const s = summarize(sim);
  if (!s.byPurchase.length) return <p className="gx-muted">No purchases yet.</p>;
  return (
    <div className="gx-scroll" role="region" aria-label="Purchases" tabIndex={0}>
      <table className="gx-table">
        <caption className="gx-sr">Purchases and what happened to each</caption>
        <thead><tr><th scope="col">Deal</th><th scope="col">Supplier</th><th scope="col">Purchased</th><th scope="col">Nominated</th><th scope="col">Scheduled</th><th scope="col">Delivered</th><th scope="col">Unscheduled</th></tr></thead>
        <tbody>{s.byPurchase.map((p) => (
          <tr key={p.purchaseId}><td>{p.purchaseId}{p.purpose !== "baseload" && <em> {p.purpose === "replacement" ? "repl." : "incr."}</em>}</td><td>{p.supplier.replace(/ \(fictional\)/, "")}</td>
            <td>{fmt(p.purchased)}</td><td>{fmt(p.nominated)}</td><td>{fmt(p.scheduled)}</td><td>{sim.dayClosed ? fmt(p.delivered) : "–"}</td>
            <td className={p.stranded ? "warn" : ""}>{p.stranded ? "▲ " : ""}{fmt(p.stranded)}</td></tr>
        ))}</tbody>
      </table>
    </div>
  );
}

// ---------------- Scheduling ----------------
export function SchedulingDesk({ sim, act, evaluations, selectedRoute, setSelectedRoute }: { sim: SimState; act: Act; evaluations: RouteEvaluation[]; selectedRoute: string | null; setSelectedRoute: (id: string | null) => void }) {
  const [purchaseId, setPurchaseId] = useState("");
  const [qty, setQty] = useState(0);
  const [cycle, setCycle] = useState<NaesbCycle>("Timely");
  const open = sim.purchases.map((p) => ({ p, left: p.quantity - sim.nominations.filter((n) => n.purchaseId === p.id).reduce((a, n) => a + (n.status === "nominated" ? n.nominated : n.scheduled), 0) })).filter((x) => x.left > 0);
  const chosen = open.find((x) => x.p.id === purchaseId) ?? open[open.length - 1];
  useEffect(() => { if (chosen) { setPurchaseId(chosen.p.id); setQty(chosen.left); setCycle(sim.step >= 9 ? "Evening" : "Timely"); } }, [chosen?.p.id, chosen?.left, sim.step]); // eslint-disable-line react-hooks/exhaustive-deps
  const pending = sim.nominations.some((n) => n.status === "nominated");
  const constrained = sim.network.segments.find((s) => s.id === CONSTRAINED_SEGMENT)!;
  const route = selectedRoute ? evaluations.find((e) => e.routeId === selectedRoute) : undefined;
  const blocked = !!route && !route.feasible;
  return (
    <div>
      <p className="gx-who">Gas Scheduler · Gabriel (AI agent)</p>
      <PurchasesTable sim={sim} />
      <h3>Routes to {nodeName(sim, sim.plantId).replace(/ \(.*\)$/, "")}</h3>
      <ul className="gx-routes">
        {evaluations.map((e) => (
          <li key={e.routeId} className={`${e.feasible ? "ok" : "bad"} ${selectedRoute === e.routeId ? "sel" : ""}`}>
            <button aria-disabled={!e.feasible || undefined} onClick={() => setSelectedRoute(selectedRoute === e.routeId ? null : e.routeId)} aria-pressed={selectedRoute === e.routeId}>
              <b><span aria-hidden="true">{e.feasible ? "✓" : "✕"}</span> {e.name}<span className="gx-sr">{e.feasible ? " (feasible)" : " (not feasible)"}</span></b>
              <small>from {nodeName(sim, routeById(sim, e.routeId).from).replace(/ \(.*\)$/, "")} · usage {price(e.transportRate)}/MMBtu · {e.feasible ? `up to ${fmt(e.maxAdditional)} more MMBtu/d` : "cannot be selected"}</small>
              {e.reasons.map((r, i) => <small key={i} className="why">{r}</small>)}
            </button>
          </li>
        ))}
      </ul>
      {chosen ? (
        <div className="gx-form">
          <h3>Create nomination</h3>
          <label>Purchase <select value={chosen.p.id} onChange={(e) => setPurchaseId(e.target.value)}>{open.map((x) => <option key={x.p.id} value={x.p.id}>{x.p.id} · {x.p.supplier.replace(/ \(fictional\)/, "")} · {fmt(x.left)} open</option>)}</select></label>
          <label>Route <select value={route?.routeId ?? ""} onChange={(e) => setSelectedRoute(e.target.value || null)}>
            <option value="">Select on the list or map…</option>
            {evaluations.filter((e) => routeById(sim, e.routeId).from === chosen.p.receiptNode).map((e) => <option key={e.routeId} value={e.routeId}>{e.feasible ? "" : "✕ "}{e.name}</option>)}
          </select></label>
          <label>Quantity (MMBtu/d) <input type="number" min={0} step={1000} value={qty} onChange={(e) => setQty(Number(e.target.value))} /></label>
          <label>NAESB cycle <select value={cycle} onChange={(e) => setCycle(e.target.value as NaesbCycle)}>{["Timely", "Evening", "Intraday 1", "Intraday 2", "Intraday 3"].map((c) => <option key={c}>{c}</option>)}</select></label>
          <button className="gx-btn primary" disabled={!route || blocked} aria-describedby="nom-help" onClick={() => route && act((s) => nominate(s, chosen.p.id, route.routeId, qty, cycle))}>Submit nomination</button>
          <p id="nom-help" className="gx-fine">{blocked ? `Why not: ${route!.reasons[0] ?? "this route is not feasible"}` : !route ? "Select a feasible route first." : "Intraday cycles are accepted for teaching, but this prototype schedules a full-day quantity; real intraday nominations deliver only the hours that remain (see docs)."}</p>
        </div>
      ) : <p className="gx-muted">{sim.purchases.length ? "All purchased gas is nominated." : "Waiting for the trader to buy gas."}</p>}
      <div className="gx-actions">
        <button className="gx-btn" disabled={!pending} onClick={() => act(confirmSchedules)}>Pipeline: confirm schedules</button>
        <button className="gx-btn warn" disabled={sim.dayClosed || constrained.status !== "normal"} onClick={() => act((s) => applyConstraint(s, CONSTRAINED_SEGMENT, s.assumptions.restrictedOperationalCapacity, "Unplanned maintenance at the Big Bend Compressor Station (hypothetical)."))}>Trigger constraint</button>
        <button className="gx-btn" disabled={sim.dayClosed || pending || !sim.nominations.length} onClick={() => act(closeGasDay)}>Close gas day</button>
      </div>
    </div>
  );
}

// ---------------- Segment inspector content ----------------
export function SegmentDetails({ sim, id, flows }: { sim: SimState; id: string; flows: Record<string, number> }) {
  const seg: Segment = sim.network.segments.find((s) => s.id === id)!;
  const used = utilityUsage(sim, seg.id);
  const rows: [string, string][] = [
    ["Flow direction", `${nodeName(sim, seg.from)} → ${nodeName(sim, seg.to)}${seg.bidirectional ? " (bidirectional)" : " (one way)"}`],
    ["Status", seg.status.toUpperCase()],
    ["Operational capacity today", `${fmt(seg.operationalCapacity)} of ${fmt(seg.designCapacity)} design MMBtu/d`],
    ["Utility firm rights", `${fmt(seg.firmRights)} MMBtu/d (usable ${fmt(firmLimit(seg))})`],
    ["Utility scheduled flow", `${fmt(flows[seg.id] ?? 0)} MMBtu/d`],
    ["Available to the utility", `${fmt(Math.max(0, (seg.firmRights > 0 ? firmLimit(seg) : Math.max(0, seg.operationalCapacity - seg.othersScheduled)) - used))} MMBtu/d`],
    ["Usage rate", `${price(seg.rate)}/MMBtu`],
  ];
  const more: [string, string][] = [
    ["Scheduled by other shippers", `${fmt(seg.othersScheduled)} MMBtu/d`],
    ["Utility nominated or scheduled", `${fmt(used)} MMBtu/d`],
    ["Total scheduled (all shippers)", `${fmt(seg.othersScheduled + (flows[seg.id] ?? 0))} MMBtu/d`],
  ];
  const dl = (r: [string, string][]) => <dl className="gx-dl">{r.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>;
  return (
    <div>
      {dl(rows)}
      <details className="gx-more"><summary>More details</summary>{dl(more)}</details>
      {seg.constraintNote && <p className="gx-alert"><span aria-hidden="true">▲ </span>{seg.constraintNote}</p>}
      {seg.rightsNote && <p className="gx-fine">{seg.rightsNote}</p>}
      <p className="gx-fine">[HYPOTHETICAL] Illustrative segment. Not a real pipeline's capacity, contract or tariff.</p>
    </div>
  );
}

// ---------------- Results ----------------
export function Results({ sim, assumptions, onApply }: { sim: SimState; assumptions: Assumptions; onApply: (a: Assumptions) => void }) {
  const s = summarize(sim);
  const money = (n: number) => <AnimatedNumber value={n} format={usd} />;
  const rows: [string, ReactNode][] = [
    ["Planned cost (requirement × planned delivered price)", money(s.baselineCost)],
    ["Commodity cost (scheduled volumes)", money(s.commodityCost)],
    ["Transport usage cost", money(s.transportCost)],
    [sim.dayClosed ? "Total delivered cost" : "Total cost of scheduled gas", money(s.totalCost)],
    ["Premium vs plan", s.shortfall > 0 && s.purchased > 0 ? <>{money(s.premiumVsBaseline)} (not like-for-like: {fmt(s.shortfall)} MMBtu short)</> : money(s.premiumVsBaseline)],
    ["Average delivered price", s.averageDeliveredPrice ? `$${s.averageDeliveredPrice.toFixed(4)}/MMBtu` : "–"],
    ["Purchased but unscheduled (tracked separately)", `${fmt(s.strandedVolume)} MMBtu`],
    ["Shortfall vs requirement", `${fmt(s.shortfall)} MMBtu`],
    ["Plant imbalance (delivered − burn)", s.imbalance === null ? "after the gas day closes" : `${fmt(s.imbalance)} MMBtu`],
  ];
  return (
    <div>
      <dl className="gx-dl">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      <PurchasesTable sim={sim} />
      <h3>Excluded from these costs</h3>
      <ul className="gx-excl">{s.exclusions.map((e) => <li key={e}>{e}</li>)}</ul>
      <p className="gx-fine">Calculated by the deterministic simulation engine (unit-tested), not by AI. Simulated results are illustrations, not guaranteed outcomes.</p>
      <details className="gx-more"><summary>Scenario assumptions</summary><AssumptionsPanel value={assumptions} onApply={onApply} /></details>
    </div>
  );
}

function AssumptionsPanel({ value, onApply }: { value: Assumptions; onApply: (a: Assumptions) => void }) {
  const [a, setA] = useState(value);
  const field = (k: keyof Assumptions, label: string, step: number) => (
    <label>{label}<input type="number" step={step} value={a[k]} onChange={(e) => setA({ ...a, [k]: Number(e.target.value) })} /></label>
  );
  return (
    <div className="gx-form">
      {field("requirement", "Fuel requirement (MMBtu/d)", 1000)}
      {field("primaryCommodityPrice", "Primary commodity price ($/MMBtu)", 0.01)}
      {field("replacementCommodityPrice", "Replacement commodity price ($/MMBtu)", 0.01)}
      {field("restrictedOperationalCapacity", "Restricted Peninsula Lateral capacity (MMBtu/d, of 600,000)", 10000)}
      {field("alternativeFirmRights", "Utility firm rights on Gulf Crossing (MMBtu/d)", 1000)}
      <div className="gx-actions">
        <button className="gx-btn primary" onClick={() => onApply(a)}>Apply and reset</button>
        <button className="gx-btn" onClick={() => { setA(DEFAULT_ASSUMPTIONS); onApply(DEFAULT_ASSUMPTIONS); }}>Restore defaults</button>
      </div>
      <p className="gx-fine">Defaults reproduce the reference scenario: 100,000 MMBtu/d at $3.50 delivered ($3.10 + $0.40 transport); the restriction cuts firm service pro rata to 65,000; 35,000 of replacement gas at $4.25 delivered ($3.95 + $0.30). Planned $350,000 → revised $376,250, premium $26,250.</p>
    </div>
  );
}

// ---------------- AI agents with simulation context ----------------
export const EXPERTS: { id: AgentKey; name: string; role: string }[] = [
  { id: "gas-scheduler", name: "Gabriel", role: "Gas Scheduler" },
  { id: "natural-gas-trader", name: "Marcus", role: "Gas Trader" },
  { id: "pipeline-transportation-specialist", name: "Penelope", role: "Pipelines" },
  { id: "financial-analyst", name: "Fiona", role: "Financial Analyst" },
  { id: "commodity-risk-analyst", name: "Raj", role: "Risk Analyst" },
];

export function simContext(sim: SimState): string {
  const s = summarize(sim);
  const lines = [
    "SIMULATION CONTEXT (hypothetical teaching scenario from the EnergyIQ Gas Operations prototype; all numbers computed by its deterministic engine; do not recompute them, explain them):",
    `- Gas-day step ${sim.step}/13: ${JOURNEY[sim.step - 1].title} (${JOURNEY[sim.step - 1].clock} CCT, simplified timeline).`,
    `- Requirement ${fmt(s.requirement)} MMBtu/d at ${nodeName(sim, sim.plantId)}. Purchased ${fmt(s.purchased)}, nominated ${fmt(s.nominated)}, scheduled ${fmt(s.scheduled)}, delivered ${sim.dayClosed ? fmt(s.delivered) : "n/a (day open)"}, shortfall ${fmt(s.shortfall)}.`,
    ...sim.network.segments.filter((g) => g.status !== "normal").map((g) => `- Constraint: ${g.name} ${g.status}, operational capacity ${fmt(g.operationalCapacity)} MMBtu/d; utility firm cut to ${fmt(firmLimit(g))}. ${g.constraintNote ?? ""}`),
    ...sim.network.routes.map((r) => { const e = evaluateRoute(sim, r.id); return `- Route "${r.name}": ${e.feasible ? `feasible, up to ${fmt(e.maxAdditional)} more MMBtu/d, usage $${routeRate(sim, r.id).toFixed(2)}` : `NOT feasible: ${e.reasons.join(" ")}`}`; }),
    ...s.byPurchase.map((p) => `- Deal ${p.purchaseId} (${p.purpose}) ${p.supplier} at $${p.commodityPrice.toFixed(2)}: purchased ${fmt(p.purchased)}, scheduled ${fmt(p.scheduled)}, unscheduled ${fmt(p.stranded)}.`),
    `- Costs: planned $${fmt(s.baselineCost)}; current total $${fmt(s.totalCost)} (commodity $${fmt(s.commodityCost)}, transport $${fmt(s.transportCost)}); premium $${fmt(s.premiumVsBaseline)}.`,
    `- Excluded: ${s.exclusions.join(" ")}`,
  ];
  return lines.join("\n");
}

export function AskExpert({ sim, onStatus }: { sim: SimState; onStatus?: (s: "idle" | "running" | "error") => void }) {
  const [config, setConfig] = useState<AppConfig | null>(null);
  const [agent, setAgent] = useState<AgentKey>(EXPERTS[0].id);
  const [q, setQ] = useState("What should I do next, and why?");
  const [answer, setAnswer] = useState("");
  const [status, setStatus] = useState<"idle" | "running" | "error">("idle");
  const [activity, setActivity] = useState<string[]>([]);
  const [offline, setOffline] = useState("");
  const ctrl = useRef<AbortController | null>(null);
  useEffect(() => { onStatus?.(status); }, [status, onStatus]);
  useEffect(() => { fetchConfig().then(setConfig).catch((e) => { setOffline(e instanceof AuthError ? "This site needs the app password. Sign in on the Expert Chat page first." : ASK_OFFLINE); }); }, []);
  useEffect(() => () => ctrl.current?.abort(), []);
  const ask = async () => {
    if (!config) return;
    ctrl.current?.abort(); ctrl.current = new AbortController();
    setStatus("running"); setAnswer(""); setActivity([]);
    try {
      const content = `${simContext(sim).slice(0, 3000)}\n\nQUESTION FROM THE USER (answer briefly, for the current step of the simulation): ${q.slice(0, 600)}`; // public API caps a message at 4,000 chars
      const r = await runStep(config.transport, { kind: "chat", agent, messages: [{ role: "user", content }] },
        (p) => { setAnswer(p.text); setActivity(p.activity); }, ctrl.current.signal);
      setAnswer(r.text); setStatus("idle");
    } catch (e) { setStatus("error"); setAnswer((e as Error).message + (config.passwordRequired ? " (Sign in on the Expert Chat page first.)" : "")); }
  };
  const who = EXPERTS.find((e) => e.id === agent)!;
  const avState = (id: AgentKey): AvatarState => (id !== agent ? "idle" : status === "running" ? (answer ? "speaking" : "thinking") : "idle");
  return (
    <div>
      <p className="gx-who">Real Claude responses grounded in the current simulation state. AI agents, not people.</p>
      <div className="gx-avatars" role="radiogroup" aria-label="Expert">
        {EXPERTS.map((e) => (
          <button key={e.id} role="radio" aria-checked={agent === e.id} className={`gx-avatar ${agent === e.id ? "on" : ""}`} onClick={() => setAgent(e.id)}>
            <AgentAvatar agent={e.id} size={40} state={avState(e.id)} />
            <b>{e.name}</b><small>{e.role}</small>
          </button>
        ))}
      </div>
      <textarea className="gx-q" rows={3} value={q} onChange={(e) => setQ(e.target.value)} aria-label="Your question" />
      <div className="gx-actions">
        <button className="gx-btn primary" onClick={ask} disabled={!config || status === "running"}>{status === "running" ? `${who.name} is thinking…` : `Ask ${who.name}`}</button>
        {status === "running" && <button className="gx-btn" onClick={() => { ctrl.current?.abort(); setStatus("idle"); }}>Stop</button>}
      </div>
      {offline && <p className="gx-answer err" role="status">{offline}</p>}
      {activity.length > 0 && <p className="gx-fine">{activity[activity.length - 1]}</p>}
      {answer && <div className={`gx-answer ${status === "error" ? "err" : ""}`}><Markdown text={answer} /></div>}
      <details className="gx-fine"><summary>Context sent with your question</summary><pre>{simContext(sim)}</pre></details>
    </div>
  );
}
