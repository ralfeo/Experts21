// EnergyIQ Gas Operations prototype: one centralized simulation state shared by the map, the animation,
// the trading desk, the scheduling desk, the gas-day timeline, the financial results and the AI agents.
// All operational and financial numbers come from the deterministic engine in ../sim/engine.ts.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { fetchConfig, runStep } from "../api";
import { Markdown } from "../components";
import {
  ALTERNATIVE_ROUTE, CONSTRAINED_SEGMENT, DEFAULT_ASSUMPTIONS, JOURNEY, PRIMARY_ROUTE, SimError,
  applyConstraint, closeGasDay, confirmSchedules, constraintScenario, createScenario, evaluateRoute, firmLimit,
  nodeName, nominate, purchase, routeById, routeRate, summarize, utilityUsage,
} from "../sim/engine.ts";
import type { Assumptions, NaesbCycle, RouteEvaluation, Segment, SimState } from "../sim/types.ts";
import type { AppConfig } from "../types";
import { GIS_SIZE, NET_SIZE, type Pt, type ViewMode, gulfLabel, midpoint, nodePoint, pointAt, segmentPoints, statePaths, toPath } from "./geo";
import "./gasops.css";

const fmt = (n: number) => n.toLocaleString("en-US");
const usd = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 });
const price = (n: number) => `$${n.toFixed(2)}`;
type Tab = "trading" | "scheduling" | "segment" | "results" | "assumptions" | "agents";
const SPEEDS = [0.5, 1, 2, 4];
const prefersReducedMotion = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function GasOps() {
  const [assumptions, setAssumptions] = useState<Assumptions>(DEFAULT_ASSUMPTIONS);
  const [sim, setSim] = useState<SimState>(() => createScenario(DEFAULT_ASSUMPTIONS));
  const [cursor, setCursor] = useState(0); // next action of the guided scenario
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [animate, setAnimate] = useState(() => !prefersReducedMotion());
  const [view, setView] = useState<ViewMode>("gis");
  const [layers, setLayers] = useState({ labels: true, capacity: true, particles: true, states: true });
  const [tab, setTab] = useState<Tab>("trading");
  const [selected, setSelected] = useState<string | null>(null);
  const [selectedRoute, setSelectedRoute] = useState<string | null>(null);
  const [error, setError] = useState("");

  const summary = useMemo(() => summarize(sim), [sim]);
  const evaluations = useMemo(() => sim.network.routes.map((r) => evaluateRoute(sim, r.id)), [sim]);
  const scenario = useMemo(() => constraintScenario(), []);

  const act = useCallback((fn: (s: SimState) => SimState) => {
    setSim((s) => {
      try { const n = fn(s); setError(""); return n; }
      catch (e) { setError(e instanceof SimError ? e.message : String(e)); return s; }
    });
  }, []);

  const reset = useCallback((a: Assumptions = assumptions) => {
    setPlaying(false); setCursor(0); setSelected(null); setSelectedRoute(null); setError("");
    try { setSim(createScenario(a)); } catch (e) { setError((e as Error).message); }
  }, [assumptions]);

  const stepGuided = useCallback(() => {
    setCursor((c) => {
      if (c >= scenario.length) { setPlaying(false); return c; }
      act(scenario[c].run);
      return c + 1;
    });
  }, [act, scenario]);

  // Guided autoplay: one scenario action per beat. Speed changes the pace of the demo, not physical transport time.
  useEffect(() => {
    if (!playing) return;
    if (cursor >= scenario.length) { setPlaying(false); return; }
    const t = setTimeout(stepGuided, 2200 / speed);
    return () => clearTimeout(t);
  }, [playing, cursor, speed, stepGuided, scenario.length]);

  // Follow the story in the side panel while the guided scenario plays.
  useEffect(() => {
    if (!playing) return;
    if (sim.step <= 4 || sim.step === 11) setTab("trading");
    else if (sim.step <= 12) setTab("scheduling");
    else setTab("results");
    if (sim.step === 9) setSelected(CONSTRAINED_SEGMENT);
    if (sim.step >= 10 && sim.step <= 12) setSelectedRoute(ALTERNATIVE_ROUTE);
  }, [sim.step, playing]);

  const current = JOURNEY[sim.step - 1];
  const day = sim.clockMinutes >= 48 * 60 ? "D+1" : sim.clockMinutes >= 24 * 60 ? "D" : "D-1";

  return (
    <div className="gx">
      <header className="gx-top">
        <a className="gx-brand" href="#/" aria-label="Back to the Expert Chat">
          <Orb />
          <span><span className="gx-word">Energy<b>IQ</b></span><small>Gas Operations Digital Twin · Prototype</small></span>
        </a>
        <span className="gx-badge" title="All operational quantities, prices and contracts are hypothetical. Not connected to any utility or pipeline system.">HYPOTHETICAL SIMULATION · No real trades or nominations</span>
        <a className="gx-link" href="#/">Expert Chat →</a>
      </header>

      <div className="gx-body">
        <aside className="gx-left" aria-label="Gas day timeline">
          <div className="gx-clock" aria-live="polite">
            <div className="gx-clock-time">{current.clock}<small> CCT</small></div>
            <div className="gx-clock-sub">Simulated gas-day clock · gas day D runs 9:00 a.m.–9:00 a.m. CCT · now on {day}</div>
          </div>
          <div className="gx-controls" role="group" aria-label="Scenario controls">
            <button className="gx-btn primary" onClick={() => setPlaying((p) => !p)} disabled={cursor >= scenario.length}>{playing ? "❚❚ Pause" : cursor ? "▶ Resume" : "▶ Play scenario"}</button>
            <button className="gx-btn" onClick={stepGuided} disabled={playing || cursor >= scenario.length}>Step ›</button>
            <button className="gx-btn" onClick={() => reset()}>Reset</button>
            <button className="gx-btn" onClick={() => { reset(); setTimeout(() => setPlaying(true), 50); }}>↻ Replay</button>
          </div>
          {cursor < scenario.length && <div className="gx-next">Guided scenario, next: {scenario[cursor].label}</div>}
          <div className="gx-speed">
            <span>Animation speed</span>
            {SPEEDS.map((s) => <button key={s} className={`gx-pill ${speed === s ? "on" : ""}`} aria-pressed={speed === s} onClick={() => setSpeed(s)}>{s}×</button>)}
            <button className={`gx-pill ${animate ? "on" : ""}`} aria-pressed={animate} onClick={() => setAnimate((a) => !a)}>{animate ? "Flow on" : "Flow paused"}</button>
          </div>
          <p className="gx-fine">Speed changes only the visualization and demo pace. Real gas moves at roughly walking-to-highway speeds and pipelines schedule a daily quantity; physical transit time is not modeled. Particles show scheduled flow, not tracked molecules.</p>
          <ol className="gx-steps">
            {JOURNEY.map((j) => (
              <li key={j.step} className={j.step < sim.step ? "done" : j.step === sim.step ? "now" : ""} aria-current={j.step === sim.step ? "step" : undefined}>
                <span className="n">{j.step}</span>
                <span><b>{j.title}</b><small>{j.clock} · {j.actor}</small></span>
              </li>
            ))}
          </ol>
        </aside>

        <main className="gx-center">
          <Kpis sim={sim} summary={summary} />
          <MapView sim={sim} view={view} setView={setView} layers={layers} setLayers={setLayers} speed={speed} animate={animate}
            selected={selected} onSelect={(id) => { setSelected(id); setTab("segment"); }}
            evaluations={evaluations} selectedRoute={selectedRoute} flows={summary.segmentFlows} />
          {error && <div className="gx-error" role="alert">{error}</div>}
          <Log sim={sim} />
        </main>

        <aside className="gx-right" aria-label="Desks and details">
          <nav className="gx-tabs" role="tablist">
            {([["trading", "Trading desk"], ["scheduling", "Scheduling desk"], ["segment", "Segment"], ["results", "Day results"], ["agents", "Ask an expert"], ["assumptions", "Assumptions"]] as [Tab, string][]).map(([id, label]) => (
              <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? "on" : ""} onClick={() => setTab(id)}>{label}</button>
            ))}
          </nav>
          <div className="gx-panel">
            {tab === "trading" && <TradingDesk sim={sim} act={act} />}
            {tab === "scheduling" && <SchedulingDesk sim={sim} act={act} evaluations={evaluations} selectedRoute={selectedRoute} setSelectedRoute={setSelectedRoute} />}
            {tab === "segment" && <SegmentPanel sim={sim} id={selected} flows={summary.segmentFlows} />}
            {tab === "results" && <Results sim={sim} />}
            {tab === "agents" && <AskExpert sim={sim} />}
            {tab === "assumptions" && <AssumptionsPanel value={assumptions} onApply={(a) => { setAssumptions(a); reset(a); }} />}
          </div>
        </aside>
      </div>
    </div>
  );
}

/** IQ: the animated intelligence orb (CSS animation; static under reduced motion). */
function Orb({ size = 34 }: { size?: number }) {
  return <span className="gx-orb" style={{ width: size, height: size }} aria-hidden="true"><span /></span>;
}

function Kpis({ sim, summary }: { sim: SimState; summary: ReturnType<typeof summarize> }) {
  const tiles: [string, string, string?][] = [
    ["Requirement", `${fmt(sim.requirement)}`, "MMBtu/d"],
    ["Purchased", fmt(summary.purchased), "MMBtu/d"],
    ["Nominated", fmt(summary.nominated), "MMBtu/d"],
    ["Scheduled", fmt(summary.scheduled), "MMBtu/d"],
    [sim.dayClosed ? "Delivered" : "Shortfall", sim.dayClosed ? fmt(summary.delivered) : fmt(summary.shortfall), "MMBtu/d"],
    sim.dayClosed
      ? ["Delivered cost", usd(summary.totalCost), `${summary.premiumVsBaseline >= 0 ? "+" : ""}${usd(summary.premiumVsBaseline)} vs plan ${usd(summary.baselineCost)}`]
      : ["Scheduled gas cost", usd(summary.totalCost), `plan ${usd(summary.baselineCost)} for ${fmt(sim.requirement)}`],
  ];
  return (
    <div className="gx-kpis">
      {tiles.map(([k, v, u], i) => (
        <div key={k} className={`gx-kpi ${i === 4 && !sim.dayClosed && summary.shortfall > 0 && summary.purchased > 0 ? "alert" : ""}`}>
          <small>{k}</small><b>{v}</b>{u && <small>{u}</small>}
        </div>
      ))}
    </div>
  );
}

// ---------------- Map ----------------
interface MapProps {
  sim: SimState; view: ViewMode; setView: (v: ViewMode) => void;
  layers: { labels: boolean; capacity: boolean; particles: boolean; states: boolean };
  setLayers: (fn: (l: MapProps["layers"]) => MapProps["layers"]) => void;
  speed: number; animate: boolean; selected: string | null; onSelect: (id: string) => void;
  evaluations: RouteEvaluation[]; selectedRoute: string | null; flows: Record<string, number>;
}

function MapView({ sim, view, setView, layers, setLayers, speed, animate, selected, onSelect, evaluations, selectedRoute, flows }: MapProps) {
  const size = view === "gis" ? GIS_SIZE : NET_SIZE;
  const [box, setBox] = useState({ x: 0, y: 0, w: size.w, h: size.h });
  useEffect(() => setBox({ x: 0, y: 0, w: size.w, h: size.h }), [size.w, size.h]);
  const svg = useRef<SVGSVGElement>(null);
  const drag = useRef<{ x: number; y: number; box: typeof box } | null>(null);

  // One animation clock for all particles.
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    if (!animate || !layers.particles) return;
    let raf = 0, last = performance.now();
    const loop = (t: number) => { setPhase((p) => (p + ((t - last) / 1000) * 0.12 * speed) % 1); last = t; raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [animate, speed, layers.particles]);

  const zoom = (f: number, cx = box.x + box.w / 2, cy = box.y + box.h / 2) => {
    const w = Math.min(size.w * 1.2, Math.max(size.w / 6, box.w * f)), h = (w * size.h) / size.w;
    setBox({ x: cx - ((cx - box.x) * w) / box.w, y: cy - ((cy - box.y) * h) / box.h, w, h });
  };
  const toSvg = (e: { clientX: number; clientY: number }) => {
    const r = svg.current!.getBoundingClientRect();
    return [box.x + ((e.clientX - r.left) / r.width) * box.w, box.y + ((e.clientY - r.top) / r.height) * box.h];
  };

  const alt = new Set(evaluations.filter((e) => e.feasible && sim.step >= 9 && e.routeId !== PRIMARY_ROUTE).flatMap((e) => routeById(sim, e.routeId).legs.map((l) => l.segment)));
  const chosen = selectedRoute ? evaluations.find((e) => e.routeId === selectedRoute) : undefined;
  const chosenSegs = new Set(chosen ? routeById(sim, chosen.routeId).legs.map((l) => l.segment) : []);
  const maxCap = Math.max(...sim.network.segments.map((s) => s.designCapacity));

  return (
    <section className="gx-map" aria-label="Pipeline network map">
      <div className="gx-maptools">
        <div role="group" aria-label="Map view">
          <button className={`gx-pill ${view === "gis" ? "on" : ""}`} aria-pressed={view === "gis"} onClick={() => setView("gis")}>GIS view</button>
          <button className={`gx-pill ${view === "network" ? "on" : ""}`} aria-pressed={view === "network"} onClick={() => setView("network")}>Operational network</button>
        </div>
        <div role="group" aria-label="Layers">
          {(Object.keys(layers) as (keyof MapProps["layers"])[]).filter((k) => view === "gis" || k !== "states").map((k) => (
            <label key={k} className="gx-check"><input type="checkbox" checked={layers[k]} onChange={() => setLayers((l) => ({ ...l, [k]: !l[k] }))} /> {k}</label>
          ))}
        </div>
        <div role="group" aria-label="Zoom">
          <button className="gx-pill" onClick={() => zoom(0.75)} aria-label="Zoom in">＋</button>
          <button className="gx-pill" onClick={() => zoom(1 / 0.75)} aria-label="Zoom out">－</button>
          <button className="gx-pill" onClick={() => setBox({ x: 0, y: 0, w: size.w, h: size.h })}>Fit</button>
        </div>
      </div>
      <svg ref={svg} viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`} className={`gx-svg ${view}`} role="img"
        aria-label="Illustrative gas pipeline network from Gulf Coast supply to a fictional Florida power plant"
        onWheel={(e) => { const [x, y] = toSvg(e); zoom(e.deltaY < 0 ? 0.85 : 1 / 0.85, x, y); }}
        onPointerDown={(e) => { if ((e.target as Element).closest("[data-seg]")) return; drag.current = { x: e.clientX, y: e.clientY, box }; (e.currentTarget as Element).setPointerCapture(e.pointerId); }}
        onPointerMove={(e) => {
          const d = drag.current; if (!d) return;
          const r = svg.current!.getBoundingClientRect();
          setBox({ ...d.box, x: d.box.x - ((e.clientX - d.x) / r.width) * d.box.w, y: d.box.y - ((e.clientY - d.y) / r.height) * d.box.h });
        }}
        onPointerUp={() => { drag.current = null; }}>
        <defs>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
          <marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#7dd3fc" /></marker>
        </defs>
        {view === "gis" && layers.states && (
          <g className="gx-states">
            {statePaths.map((s) => <path key={s.id} d={s.d}><title>{s.name}</title></path>)}
            <text x={gulfLabel[0]} y={gulfLabel[1]} className="gx-sea">Gulf of America</text>
          </g>
        )}
        {view === "network" && <rect x={0} y={0} width={size.w} height={size.h} className="gx-grid" />}

        {sim.network.segments.map((seg) => {
          const pts = segmentPoints(seg, view);
          const d = toPath(pts);
          const flow = flows[seg.id] ?? 0;
          const cls = ["gx-seg", seg.status, selected === seg.id ? "sel" : "", alt.has(seg.id) && flow === 0 ? "alt" : "", chosenSegs.has(seg.id) ? (chosen?.feasible || flow > 0 ? "chosen ok" : "chosen bad") : ""].join(" ");
          const width = layers.capacity ? 3 + (seg.designCapacity / maxCap) * 7 : 4;
          const m = midpoint(pts);
          return (
            <g key={seg.id} className={cls} data-seg={seg.id} role="button" tabIndex={0}
              aria-label={`${seg.name}: ${seg.status}, utility scheduled ${fmt(flow)} MMBtu per day`}
              onClick={() => onSelect(seg.id)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSelect(seg.id); } }}>
              <path d={d} className="hit" />
              <path d={d} className="pipe" style={{ strokeWidth: width }} markerEnd={!seg.bidirectional ? "url(#arrow)" : undefined} />
              {flow > 0 && <path d={d} className="flow" style={{ strokeWidth: 2 + (flow / 100_000) * 4 }} />}
              {seg.status !== "normal" && <text x={m[0]} y={m[1] - 10} className="gx-warn">⚠ {seg.status === "outage" ? "OUTAGE" : `RESTRICTED ${fmt(firmLimit(seg))}`}</text>}
              {layers.labels && <text x={m[0]} y={m[1] + 16} className="gx-seglabel">{seg.name.replace(/^Gulf Coast Mainline: /, "Mainline ")}</text>}
              {layers.particles && flow > 0 && <Particles pts={pts} flow={flow} phase={phase} restricted={seg.status !== "normal"} />}
            </g>
          );
        })}

        {sim.network.nodes.map((n) => {
          const [x, y] = nodePoint(n.id, view);
          return (
            <g key={n.id} className={`gx-node ${n.kind}`} transform={`translate(${x},${y})`}>
              {n.kind === "compressor" ? <rect x={-6} y={-6} width={12} height={12} transform="rotate(45)" />
                : n.kind === "delivery" ? <><circle r={13} className="halo" /><circle r={8} /></>
                : <circle r={n.kind === "supply" ? 9 : 7} />}
              <title>{n.name}</title>
              {layers.labels && <text x={12} y={-10}>{n.name.replace(/ \(.*\)$/, "")}</text>}
            </g>
          );
        })}
      </svg>
      <div className="gx-legend" aria-hidden="true">
        <span><i className="l flow" /> scheduled flow (utility)</span>
        <span><i className="l pipe" /> pipeline (width ∝ capacity)</span>
        <span><i className="l restricted" /> restricted</span>
        <span><i className="l alt" /> feasible alternative</span>
        <span><i className="d supply" /> supply pool</span><span><i className="d compressor" /> compressor</span><span><i className="d delivery" /> power plant</span>
      </div>
      <p className="gx-fine">[CONTEXT] Base map: US Census state boundaries (us-atlas). Supply areas and the Central Florida Hub follow public geography. [HYPOTHETICAL] Pipeline names, routes, capacities, rights, suppliers and prices are illustrative, not real pipeline data.</p>
    </section>
  );
}

function Particles({ pts, flow, phase, restricted }: { pts: Pt[]; flow: number; phase: number; restricted: boolean }) {
  const n = Math.max(3, Math.min(14, Math.round(flow / 8_000)));
  return (
    <g className={`gx-particles ${restricted ? "slow" : ""}`} aria-hidden="true">
      {Array.from({ length: n }, (_, i) => {
        const [x, y] = pointAt(pts, (phase * (restricted ? 0.6 : 1) + i / n) % 1);
        return <circle key={i} cx={x} cy={y} r={2.6} />;
      })}
    </g>
  );
}

function Log({ sim }: { sim: SimState }) {
  const ref = useRef<HTMLOListElement>(null);
  useEffect(() => { ref.current?.scrollTo({ top: ref.current.scrollHeight }); }, [sim.log.length]);
  return (
    <section className="gx-log" aria-label="Event log">
      <h3>Event timeline</h3>
      <ol ref={ref} aria-live="polite">
        {sim.log.map((l, i) => <li key={i} className={l.kind}><span>{l.clock}</span><b>{l.actor}</b> {l.message}</li>)}
      </ol>
    </section>
  );
}

// ---------------- Desks ----------------
type Act = (fn: (s: SimState) => SimState) => void;

function TradingDesk({ sim, act }: { sim: SimState; act: Act }) {
  const summary = summarize(sim);
  const [qty, setQty] = useState<Record<string, number>>({});
  const bestRoute = (node: string) => evaluateRouteFrom(sim, node);
  return (
    <div>
      <h2>Trading desk <small>Gas Trader · Marcus</small></h2>
      <p className="gx-muted">Fuel requirement for gas day D: <b>{fmt(sim.requirement)} MMBtu/d</b>. Remaining shortfall on scheduled transport: <b>{fmt(summary.shortfall)}</b>. Buying gas does <b>not</b> confirm transport: the scheduler must nominate it and the pipeline must schedule it.</p>
      <table className="gx-table">
        <thead><tr><th>Supplier (fictional)</th><th>Receipt point</th><th>Commodity</th><th>Delivered*</th><th>Left</th><th /></tr></thead>
        <tbody>
          {sim.network.offers.map((o) => {
            const left = o.available - sim.purchases.filter((p) => p.offerId === o.id).reduce((a, p) => a + p.quantity, 0);
            const r = bestRoute(o.receiptNode);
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
      <p className="gx-fine">*Delivered = commodity + usage rate on the cheapest route that is feasible right now. Prices are hypothetical.</p>
      <h3>Purchases sent to the scheduler</h3>
      <PurchasesTable sim={sim} />
    </div>
  );
}

function evaluateRouteFrom(sim: SimState, node: string) {
  return sim.network.routes.filter((r) => r.from === node).map((r) => evaluateRoute(sim, r.id)).filter((e) => e.feasible).sort((a, b) => a.transportRate - b.transportRate)[0];
}

function PurchasesTable({ sim }: { sim: SimState }) {
  const s = summarize(sim);
  if (!s.byPurchase.length) return <p className="gx-muted">No purchases yet.</p>;
  return (
    <table className="gx-table">
      <thead><tr><th>Deal</th><th>Supplier</th><th>Purchased</th><th>Nominated</th><th>Scheduled</th><th>Delivered</th><th>Unscheduled</th></tr></thead>
      <tbody>{s.byPurchase.map((p) => (
        <tr key={p.purchaseId}><td>{p.purchaseId}{p.purpose === "replacement" && <em> repl.</em>}</td><td>{p.supplier.replace(/ \(fictional\)/, "")}</td>
          <td>{fmt(p.purchased)}</td><td>{fmt(p.nominated)}</td><td>{fmt(p.scheduled)}</td><td>{sim.dayClosed ? fmt(p.delivered) : "–"}</td>
          <td className={p.stranded ? "warn" : ""}>{fmt(p.stranded)}</td></tr>
      ))}</tbody>
    </table>
  );
}

function SchedulingDesk({ sim, act, evaluations, selectedRoute, setSelectedRoute }: { sim: SimState; act: Act; evaluations: RouteEvaluation[]; selectedRoute: string | null; setSelectedRoute: (id: string | null) => void }) {
  const [purchaseId, setPurchaseId] = useState("");
  const [qty, setQty] = useState(0);
  const [cycle, setCycle] = useState<NaesbCycle>("Timely");
  const open = sim.purchases.map((p) => ({ p, left: p.quantity - sim.nominations.filter((n) => n.purchaseId === p.id).reduce((a, n) => a + (n.status === "nominated" ? n.nominated : n.scheduled), 0) })).filter((x) => x.left > 0);
  const chosen = open.find((x) => x.p.id === purchaseId) ?? open[open.length - 1];
  useEffect(() => { if (chosen) { setPurchaseId(chosen.p.id); setQty(chosen.left); setCycle(sim.step >= 9 ? "Evening" : "Timely"); } }, [chosen?.p.id, chosen?.left, sim.step]); // eslint-disable-line react-hooks/exhaustive-deps
  const pending = sim.nominations.some((n) => n.status === "nominated");
  const constrained = sim.network.segments.find((s) => s.id === CONSTRAINED_SEGMENT)!;
  const route = selectedRoute ? evaluations.find((e) => e.routeId === selectedRoute) : undefined;
  return (
    <div>
      <h2>Scheduling desk <small>Gas Scheduler · Gabriel</small></h2>
      <PurchasesTable sim={sim} />
      <h3>Routes to {nodeName(sim, sim.plantId).replace(/ \(.*\)$/, "")}</h3>
      <ul className="gx-routes">
        {evaluations.map((e) => (
          <li key={e.routeId} className={`${e.feasible ? "ok" : "bad"} ${selectedRoute === e.routeId ? "sel" : ""}`}>
            <button onClick={() => setSelectedRoute(selectedRoute === e.routeId ? null : e.routeId)} aria-pressed={selectedRoute === e.routeId}>
              <b>{e.feasible ? "✓" : "✕"} {e.name}</b>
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
          <button className="gx-btn primary" disabled={!route} onClick={() => route && act((s) => nominate(s, chosen.p.id, route.routeId, qty, cycle))}>Submit nomination</button>
          <p className="gx-fine">Intraday cycles are accepted for teaching, but this prototype schedules a full-day quantity; real intraday nominations deliver only the hours that remain (see docs).</p>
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

function SegmentPanel({ sim, id, flows }: { sim: SimState; id: string | null; flows: Record<string, number> }) {
  if (!id) return <p className="gx-muted">Select a pipeline segment on the map (click, or Tab then Enter).</p>;
  const seg: Segment = sim.network.segments.find((s) => s.id === id)!;
  const used = utilityUsage(sim, seg.id);
  const rows: [string, string][] = [
    ["Flow direction", `${nodeName(sim, seg.from)} → ${nodeName(sim, seg.to)}${seg.bidirectional ? " (bidirectional)" : " (one way)"}`],
    ["Status", seg.status.toUpperCase()],
    ["Design capacity", `${fmt(seg.designCapacity)} MMBtu/d`],
    ["Operational capacity today", `${fmt(seg.operationalCapacity)} MMBtu/d`],
    ["Scheduled by other shippers", `${fmt(seg.othersScheduled)} MMBtu/d`],
    ["Utility firm rights", `${fmt(seg.firmRights)} MMBtu/d`],
    ["Utility usable firm (after any pro-rata cut)", `${fmt(firmLimit(seg))} MMBtu/d`],
    ["Utility nominated or scheduled", `${fmt(used)} MMBtu/d`],
    ["Utility scheduled flow", `${fmt(flows[seg.id] ?? 0)} MMBtu/d`],
    ["Total scheduled (all shippers)", `${fmt(seg.othersScheduled + (flows[seg.id] ?? 0))} MMBtu/d`],
    ["Available to the utility", `${fmt(Math.max(0, (seg.firmRights > 0 ? firmLimit(seg) : Math.max(0, seg.operationalCapacity - seg.othersScheduled)) - used))} MMBtu/d`],
    ["Usage rate", `${price(seg.rate)}/MMBtu`],
  ];
  return (
    <div>
      <h2>{seg.name}</h2>
      <dl className="gx-dl">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      {seg.constraintNote && <p className="gx-alert">⚠ {seg.constraintNote}</p>}
      {seg.rightsNote && <p className="gx-fine">{seg.rightsNote}</p>}
      <p className="gx-fine">[HYPOTHETICAL] Illustrative segment. Not a real pipeline's capacity, contract or tariff.</p>
    </div>
  );
}

function Results({ sim }: { sim: SimState }) {
  const s = summarize(sim);
  const rows: [string, string][] = [
    ["Planned cost (requirement × planned delivered price)", usd(s.baselineCost)],
    ["Commodity cost (scheduled volumes)", usd(s.commodityCost)],
    ["Transport usage cost", usd(s.transportCost)],
    [sim.dayClosed ? "Total delivered cost" : "Total cost of scheduled gas", usd(s.totalCost)],
    ["Premium vs plan", s.shortfall > 0 && s.purchased > 0 ? `${usd(s.premiumVsBaseline)} (not like-for-like: ${fmt(s.shortfall)} MMBtu short)` : usd(s.premiumVsBaseline)],
    ["Average delivered price", s.averageDeliveredPrice ? `$${s.averageDeliveredPrice.toFixed(4)}/MMBtu` : "–"],
    ["Purchased but unscheduled (tracked separately)", `${fmt(s.strandedVolume)} MMBtu`],
    ["Shortfall vs requirement", `${fmt(s.shortfall)} MMBtu`],
    ["Plant imbalance (delivered − burn)", s.imbalance === null ? "after the gas day closes" : `${fmt(s.imbalance)} MMBtu`],
  ];
  return (
    <div>
      <h2>Daily performance</h2>
      <dl className="gx-dl">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      <PurchasesTable sim={sim} />
      <h3>Excluded from these costs</h3>
      <ul className="gx-excl">{s.exclusions.map((e) => <li key={e}>{e}</li>)}</ul>
      <p className="gx-fine">Calculated by the deterministic simulation engine (unit-tested), not by AI. Simulated results are illustrations, not guaranteed outcomes.</p>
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
      <h2>Scenario assumptions</h2>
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
const EXPERTS = [
  { id: "gas-scheduler", name: "Gabriel", role: "Gas Scheduler" },
  { id: "natural-gas-trader", name: "Marcus", role: "Gas Trader" },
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

function AskExpert({ sim }: { sim: SimState }) {
  const [config, setConfig] = useState<AppConfig | null>(null);
  const [agent, setAgent] = useState(EXPERTS[0].id);
  const [q, setQ] = useState("What should I do next, and why?");
  const [answer, setAnswer] = useState("");
  const [status, setStatus] = useState<"idle" | "running" | "error">("idle");
  const [activity, setActivity] = useState<string[]>([]);
  const ctrl = useRef<AbortController | null>(null);
  useEffect(() => { fetchConfig().then(setConfig).catch((e) => { setStatus("error"); setAnswer(`Could not reach the server functions: ${(e as Error).message}`); }); }, []);
  const ask = async () => {
    if (!config) return;
    ctrl.current?.abort(); ctrl.current = new AbortController();
    setStatus("running"); setAnswer(""); setActivity([]);
    try {
      const content = `${simContext(sim)}\n\nQUESTION FROM THE USER (answer briefly, for the current step of the simulation): ${q}`;
      const r = await runStep(config.transport, { kind: "chat", agent, messages: [{ role: "user", content }] },
        (p) => { setAnswer(p.text); setActivity(p.activity); }, ctrl.current.signal);
      setAnswer(r.text); setStatus("idle");
    } catch (e) { setStatus("error"); setAnswer((e as Error).message + (config.passwordRequired ? " (Sign in on the Expert Chat page first.)" : "")); }
  };
  const who = EXPERTS.find((e) => e.id === agent)!;
  return (
    <div>
      <h2>Ask an expert <small>real Claude responses with the live simulation state</small></h2>
      <div className="gx-avatars" role="radiogroup" aria-label="Expert">
        {EXPERTS.map((e) => (
          <button key={e.id} role="radio" aria-checked={agent === e.id} className={`gx-avatar ${agent === e.id ? "on" : ""} ${status === "running" && agent === e.id ? "thinking" : ""}`} onClick={() => setAgent(e.id)}>
            <span className="face">{e.name[0]}</span><b>{e.name}</b><small>{e.role}</small>
          </button>
        ))}
      </div>
      <textarea className="gx-q" rows={3} value={q} onChange={(e) => setQ(e.target.value)} aria-label="Your question" />
      <div className="gx-actions">
        <button className="gx-btn primary" onClick={ask} disabled={!config || status === "running"}>{status === "running" ? `${who.name} is thinking…` : `Ask ${who.name}`}</button>
        {status === "running" && <button className="gx-btn" onClick={() => { ctrl.current?.abort(); setStatus("idle"); }}>Stop</button>}
      </div>
      {activity.length > 0 && <p className="gx-fine">{activity[activity.length - 1]}</p>}
      {answer && <div className={`gx-answer ${status === "error" ? "err" : ""}`}><Markdown text={answer} /></div>}
      <details className="gx-fine"><summary>Context sent with your question</summary><pre>{simContext(sim)}</pre></details>
    </div>
  );
}
