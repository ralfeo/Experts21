// SVG pipeline map (fallback when WebGL is unavailable or the WebGL stack fails to load) and the segments/routes table
// (the non-map equivalent of the map). Both render from the same simulation state and the same segment ids.
import { useEffect, useMemo, useRef, useState } from "react";
import { PRIMARY_ROUTE, firmLimit, nodeName, routeById, segmentConditions } from "../sim/engine.ts";
import type { ConditionLabel, RouteEvaluation, SimState } from "../sim/types.ts";
import { GIS_SIZE, NET_SIZE, type Pt, type ViewMode, gulfLabel, midpoint, nodePoint, pointAt, segmentPoints, statePaths, toPath } from "./geo";
import type { MapLayerToggles } from "./mapData";
import { fmt, price } from "./panels";

export interface MapProps {
  sim: SimState; view: ViewMode; layers: MapLayerToggles; speed: number; animate: boolean; selected: string | null;
  onSelect: (id: string) => void; evaluations: RouteEvaluation[]; selectedRoute: string | null; flows: Record<string, number>;
}

export function MapView({ sim, view, layers, speed, animate, selected, onSelect, evaluations, selectedRoute, flows }: MapProps) {
  const size = view === "gis" ? GIS_SIZE : NET_SIZE;
  const [box, setBox] = useState({ x: 0, y: 0, w: size.w, h: size.h });
  useEffect(() => setBox({ x: 0, y: 0, w: size.w, h: size.h }), [size.w, size.h]);
  const svg = useRef<SVGSVGElement>(null);
  const drag = useRef<{ x: number; y: number; box: typeof box } | null>(null);

  // One animation clock for all particles (paused when flow is off, when particles are hidden or under reduced motion).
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
  const restricted = sim.network.segments.filter((s) => s.status !== "normal");

  return (
    <section className="gx-map" aria-label="Pipeline network map (simplified SVG)" data-engine="svg-fallback">
      <div className="gx-maptools">
        <div role="group" aria-label="Zoom">
          <button className="gx-pill" onClick={() => zoom(0.75)} aria-label="Zoom in">＋</button>
          <button className="gx-pill" onClick={() => zoom(1 / 0.75)} aria-label="Zoom out">－</button>
          <button className="gx-pill" onClick={() => setBox({ x: 0, y: 0, w: size.w, h: size.h })} aria-label="Fit map to the network">Fit</button>
        </div>
      </div>
      <svg ref={svg} viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`} className={`gx-svg ${view}`} role="group"
        aria-label="Illustrative gas pipeline network from Gulf Coast supply to a fictional Florida power plant. Each pipeline segment is a button."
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
          const label = `${seg.name}: ${seg.status}, utility scheduled ${fmt(flow)} MMBtu per day`;
          return (
            <g key={seg.id} className={cls} data-seg={seg.id} role="button" tabIndex={0} aria-label={label} aria-pressed={selected === seg.id}
              onClick={() => onSelect(seg.id)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSelect(seg.id); } }}>
              <path d={d} className="hit" />
              <path d={d} className={`pipe ${seg.status === "restricted" ? "gx-fx-constraint-seg" : ""}`} style={{ strokeWidth: width }} markerEnd={!seg.bidirectional ? "url(#arrow)" : undefined} />
              {flow > 0 && <path d={d} className="flow" style={{ strokeWidth: 2 + (flow / 100_000) * 4 }} />}
              {seg.status !== "normal" && <text x={m[0]} y={m[1] - 12} className="gx-warn gx-fx-chip-in">▲ {seg.status === "outage" ? "OUTAGE" : `RESTRICTED ${fmt(firmLimit(seg))}`}</text>}
              {layers.labels && <text x={m[0]} y={m[1] + 18} className="gx-seglabel">{seg.name.replace(/^Gulf Coast Mainline: /, "Mainline ")}</text>}
              {layers.particles && flow > 0 && <Particles pts={pts} flow={flow} phase={phase} restricted={seg.status !== "normal"} />}
            </g>
          );
        })}

        {sim.network.nodes.map((n) => {
          const [x, y] = nodePoint(n.id, view);
          const shake = restricted.some((s) => s.from === n.id);
          return (
            <g key={n.id} className={`gx-node ${n.kind} ${shake ? "gx-fx-constraint-node" : ""}`} transform={`translate(${x},${y})`}>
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
        <span><i className="l restricted" /> restricted (dashed)</span>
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

// ---------------- Segments table (non-map equivalent) ----------------
type SortKey = "name" | "from" | "condition" | "cap" | "sched" | "avail" | "rate";
const CONDITION: Record<ConditionLabel, { icon: string; text: string }> = {
  normal: { icon: "●", text: "Normal" }, tight: { icon: "◐", text: "Tight" }, constrained: { icon: "▲", text: "Constrained" }, outage: { icon: "✕", text: "Outage" },
};
const CONDITION_RANK: Record<ConditionLabel, number> = { normal: 0, tight: 1, constrained: 2, outage: 3 };

export function SegmentsTable({ sim, evaluations, onInspect, selected }: { sim: SimState; evaluations: RouteEvaluation[]; onInspect: (id: string) => void; selected: string | null }) {
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: "name", dir: 1 });
  const conds = useMemo(() => segmentConditions(sim), [sim]);
  const rows = useMemo(() => {
    const out = conds.map((c) => {
      const seg = sim.network.segments.find((s) => s.id === c.segmentId)!;
      const routes = sim.network.routes.filter((r) => r.legs.some((l) => l.segment === seg.id)).map((r) => r.name);
      return { c, seg, routes, from: `${nodeName(sim, seg.from)} → ${nodeName(sim, seg.to)}` };
    });
    const val = (r: (typeof out)[number]): string | number => {
      switch (sort.key) {
        case "name": return r.c.name; case "from": return r.from; case "condition": return CONDITION_RANK[r.c.condition];
        case "cap": return r.c.operationalCapacity; case "sched": return r.c.utilityScheduled; case "avail": return r.c.availableToUtility; case "rate": return r.seg.rate;
      }
    };
    return out.sort((a, b) => { const x = val(a), y = val(b); return (typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y))) * sort.dir; });
  }, [conds, sim, sort]);
  const th = (key: SortKey, label: string) => (
    <th scope="col" aria-sort={sort.key === key ? (sort.dir === 1 ? "ascending" : "descending") : "none"}>
      <button type="button" className="gx-sortbtn" onClick={() => setSort((s) => ({ key, dir: s.key === key ? (s.dir === 1 ? -1 : 1) : 1 }))}>{label}{sort.key === key ? (sort.dir === 1 ? " ▲" : " ▼") : ""}</button>
    </th>
  );
  return (
    <div className="gx-tableview" id="gx-segments-table" tabIndex={-1} aria-label="Segments and routes table view">
      <div className="gx-scroll" role="region" aria-label="Pipeline segments table, scrollable" tabIndex={0}>
        <table className="gx-table gx-segtable">
          <caption>Pipeline segments, current simulated conditions (hypothetical network). Sort by activating a column heading.</caption>
          <thead><tr>{th("name", "Segment")}{th("from", "From → To")}{th("condition", "Status")}{th("cap", "Operational capacity")}{th("sched", "Scheduled (utility)")}{th("avail", "Available")}{th("rate", "Usage rate")}<th scope="col">In routes</th><th scope="col">Action</th></tr></thead>
          <tbody>
            {rows.map(({ c, seg, routes, from }) => (
              <tr key={c.segmentId} className={selected === c.segmentId ? "sel" : ""}>
                <th scope="row">{c.name}</th><td>{from}</td>
                <td className={`cond ${c.condition}`}><span aria-hidden="true">{CONDITION[c.condition].icon}</span> {CONDITION[c.condition].text}{seg.status !== "normal" ? ` (${seg.status})` : ""}</td>
                <td>{fmt(c.operationalCapacity)}</td><td>{fmt(c.utilityScheduled)}{c.utilityPending > 0 ? ` (+${fmt(c.utilityPending)} pending)` : ""}</td>
                <td>{fmt(c.availableToUtility)}</td><td>{price(seg.rate)}</td><td>{routes.join("; ") || "–"}</td>
                <td><button type="button" className="gx-btn small" onClick={() => onInspect(c.segmentId)} aria-label={`Inspect ${c.name}`}>Inspect</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="gx-scroll" role="region" aria-label="Routes table, scrollable" tabIndex={0}>
        <table className="gx-table">
          <caption>Routes to the plant, feasibility and reasons</caption>
          <thead><tr><th scope="col">Route</th><th scope="col">Feasible</th><th scope="col">Can add (MMBtu/d)</th><th scope="col">Usage rate</th><th scope="col">Reasons</th></tr></thead>
          <tbody>
            {evaluations.map((e) => (
              <tr key={e.routeId}>
                <th scope="row">{e.name}</th><td><span aria-hidden="true">{e.feasible ? "✓" : "✕"}</span> {e.feasible ? "Yes" : "No"}</td>
                <td>{e.feasible ? fmt(e.maxAdditional) : "–"}</td><td>{price(e.transportRate)}</td><td>{e.reasons.join(" ") || "–"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
