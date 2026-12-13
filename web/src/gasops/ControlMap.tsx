// WebGL control-center map: MapLibre GL JS (BSD-3) base map + deck.gl (MIT) overlay.
//
// GIS view     : MapLibre map (offline style: background + us-atlas GeoJSON fill/line, no tiles, no keys, no glyphs)
//                with a deck.gl MapboxOverlay (interleaved: false) for pipes, flow trips, nodes and text.
// Network view : a standalone deck.gl `Deck` with an OrthographicView over the nodes' schematic x/y. It reuses the exact same
//                layer builders as the GIS view (only the coordinates differ), so both views share segment ids and styling.
//                Chosen over keeping the SVG so pan/zoom/picking/animation behave the same in both views.
// Fallback     : no WebGL, or MapLibre/deck.gl throws => the SVG map is rendered instead (`fallback` prop = the existing
//                GasOps MapView element if the caller wants pixel parity; otherwise a built-in minimal SVG).
// Keyboard/AT  : the canvas cannot expose per-segment focus, so a companion list of <button data-seg> is always in the DOM
//                (visually hidden by default, toggleable, shown while focused).
// Honesty      : particles show SCHEDULED flow, never tracked molecules; animation speed is not transport time.
import type { Layer, PickingInfo } from "@deck.gl/core";
import { type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { firmLimit } from "../sim/engine.ts";
import type { RouteEvaluation, SimState } from "../sim/types.ts";
import { GIS_SIZE, NET_SIZE, type ViewMode, nodePoint, segmentPoints, statePaths, toPath, gulfLabel } from "./geo";
import {
  COLORS, GIS_BOUNDS, GULF_LABEL, MAP_STYLE, NET_FRAME, PERIOD, STATE_LABELS, STATE_LAYER_IDS, TRAIL, type MapLayerToggles,
  type LabelItem, type NodeDatum, type PipeDatum, type Scene, type Trip, SEGMENT_LABEL_MIN_ZOOM, buildScene, buildTrips, esc, flowWidth, fmtNum, pipeTooltip, placeLabels, shortName, statusLabel,
} from "./mapData";
import "./controlmap.css";

export interface ControlMapProps {
  sim: SimState; view: ViewMode; setView: (v: ViewMode) => void;
  layers: MapLayerToggles;
  setLayers: (fn: (l: MapLayerToggles) => MapLayerToggles) => void;
  speed: number; animate: boolean; selected: string | null; onSelect: (id: string) => void;
  evaluations: RouteEvaluation[]; selectedRoute: string | null; flows: Record<string, number>;
  /** Optional element rendered instead of the built-in SVG when WebGL is unavailable (e.g. the existing GasOps `MapView`). */
  fallback?: ReactNode;
}

// ---------------- lazy WebGL stack (keeps the GasOps chunk small) ----------------
interface Stack {
  ml: typeof import("maplibre-gl"); core: typeof import("@deck.gl/core"); lay: typeof import("@deck.gl/layers");
  geo: typeof import("@deck.gl/geo-layers"); mapbox: typeof import("@deck.gl/mapbox");
}
let stackPromise: Promise<Stack> | null = null;
function loadStack(): Promise<Stack> {
  stackPromise ??= (async () => {
    // The worker is bundled by Vite as its own entry (it imports a shared chunk), then handed to MapLibre explicitly.
    // @ts-ignore: Vite "?worker&url" query has no type declaration in this project
    const workerUrl: string = (await import("maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url")).default;
    const [ml, core, lay, geo, mapbox] = await Promise.all([
      import("maplibre-gl"), import("@deck.gl/core"), import("@deck.gl/layers"), import("@deck.gl/geo-layers"), import("@deck.gl/mapbox"),
      import("maplibre-gl/dist/maplibre-gl.css"),
    ]);
    ml.setWorkerUrl(workerUrl);
    return { ml, core, lay, geo, mapbox };
  })();
  stackPromise.catch(() => { stackPromise = null; });
  return stackPromise;
}
export function webglAvailable(): boolean {
  try {
    const c = document.createElement("canvas");
    const gl = (c.getContext("webgl2") || c.getContext("webgl")) as WebGLRenderingContext | null;
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return !!gl;
  } catch { return false; }
}
const reducedMotion = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------------- deck.gl layer builders (shared by both views) ----------------
interface DrawOpts { mode: ViewMode; time: number; pulse: number | null; toggles: MapLayerToggles; view: ViewInfo | null }
/** Current zoom and a map-to-screen projection, used for manual label collision. */
interface ViewInfo { zoom: number; project: (p: [number, number]) => [number, number] }
const alpha = (c: readonly number[], a: number): [number, number, number, number] => [c[0], c[1], c[2], a];

function buildLayers(S: Stack, scene: Scene, trips: Trip[], o: DrawOpts): Layer[] {
  const { PathLayer, ScatterplotLayer, TextLayer } = S.lay, { TripsLayer } = S.geo;
  const font = { fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif", fontSettings: { sdf: true }, outlineWidth: 3, outlineColor: COLORS.outline };
  const { toggles, mode } = o;
  const out: Layer[] = [];

  if (mode === "gis" && toggles.states) {
    out.push(new TextLayer({ id: "cm-gulf", data: [{ p: GULF_LABEL }], getPosition: (d: { p: [number, number] }) => d.p, getText: () => "Gulf of America", getSize: 15, getColor: [63, 110, 163, 255], ...font, pickable: false }));
    if (toggles.labels) out.push(new TextLayer({ id: "cm-state-names", data: STATE_LABELS, getPosition: (d) => d.position, getText: (d) => d.name, getSize: 11, getColor: [88, 120, 160, 255], ...font, outlineWidth: 2, pickable: false }));
  }

  const glow = scene.pipes.filter((p) => p.selected || p.alt || p.chosen);
  out.push(new PathLayer<PipeDatum>({
    id: "cm-halo", data: glow, getPath: (p) => p.path, widthUnits: "pixels", capRounded: true, jointRounded: true, pickable: false,
    getWidth: (p) => p.width + 9, getColor: (p) => (p.selected ? alpha(COLORS.selected, 120) : alpha(p.color, 90)),
  }));
  out.push(new PathLayer<PipeDatum>({
    id: "cm-pipes", data: scene.pipes, getPath: (p) => p.path, widthUnits: "pixels", capRounded: true, jointRounded: true,
    pickable: true, autoHighlight: true, highlightColor: [255, 255, 255, 70],
    getWidth: (p) => p.width, getColor: (p) => (p.status === "outage" ? alpha(p.color, 200) : p.color),
    updateTriggers: { getWidth: [toggles.capacity], getColor: [scene] },
  }));
  // Static scheduled-flow line (visible even when particles are off or paused).
  out.push(new PathLayer<PipeDatum>({
    id: "cm-flowline", data: scene.pipes.filter((p) => p.flow > 0 && p.status !== "outage"), getPath: (p) => p.path, widthUnits: "pixels", capRounded: true, jointRounded: true, pickable: false,
    getWidth: (p) => Math.max(1.5, flowWidth(p.flow) * 0.55), getColor: (p) => alpha(p.status === "restricted" ? COLORS.flowRestricted : COLORS.flow, 110),
  }));
  if (toggles.particles && trips.length) {
    out.push(new TripsLayer<Trip>({
      id: "cm-flow", data: trips, getPath: (t) => t.path, getTimestamps: (t) => t.timestamps, getColor: (t) => t.color, getWidth: (t) => t.width,
      currentTime: o.time, trailLength: TRAIL, fadeTrail: true, widthUnits: "pixels", capRounded: true, jointRounded: true, pickable: false,
    }));
  }

  const plant = scene.nodes.filter((n) => n.kind === "delivery");
  if (o.pulse !== null) {
    out.push(new ScatterplotLayer<NodeDatum>({
      id: "cm-pulse", data: plant, getPosition: (n) => n.position, radiusUnits: "pixels", getRadius: (n) => n.radius + 4 + o.pulse! * 16,
      getFillColor: (n) => alpha(n.color, Math.round(110 * (1 - o.pulse!))), stroked: false, pickable: false, updateTriggers: { getRadius: [o.pulse], getFillColor: [o.pulse] },
    }));
  }
  out.push(new ScatterplotLayer<NodeDatum>({
    id: "cm-nodes", data: scene.nodes, getPosition: (n) => n.position, radiusUnits: "pixels", getRadius: (n) => n.radius, getFillColor: (n) => n.color,
    stroked: true, lineWidthUnits: "pixels", getLineWidth: 2, getLineColor: COLORS.outline, pickable: true, autoHighlight: true, highlightColor: [255, 255, 255, 90],
  }));

  const warn = scene.pipes.filter((p) => p.status !== "normal");
  out.push(new TextLayer<PipeDatum>({
    id: "cm-warn", data: warn, getPosition: (p) => p.mid, getText: (p) => (p.status === "outage" ? "OUTAGE" : `RESTRICTED ${fmtNum(p.limit)}`),
    getSize: 12, getColor: (p) => (p.status === "outage" ? COLORS.outage : COLORS.restricted), getPixelOffset: [0, -14], ...font, fontWeight: 700, pickable: false,
  }));
  if (toggles.labels) {
    // Manual collision: plant > hub > supply > segment; segment labels slide along the line and hide below zoom 5 (GIS view).
    const view = o.view ?? { zoom: 99, project: (p: [number, number]) => p };
    const placed = placeLabels(scene, { zoom: view.zoom, project: view.project, minZoom: mode === "gis" ? SEGMENT_LABEL_MIN_ZOOM : null });
    const lbl = { getPosition: (l: LabelItem) => l.position, getText: (l: LabelItem) => l.text, getSize: (l: LabelItem) => l.size, getColor: (l: LabelItem) => l.color,
      getTextAnchor: (l: LabelItem) => l.anchor, getAlignmentBaseline: (l: LabelItem) => l.baseline, getPixelOffset: (l: LabelItem) => l.offset, ...font, pickable: false };
    out.push(new TextLayer<LabelItem>({ id: "cm-seg-labels", data: placed.segments, ...lbl }));
    out.push(new TextLayer<LabelItem>({ id: "cm-node-labels", data: placed.nodes, ...lbl }));
  }
  return out;
}

const TOOLTIP_STYLE = { backgroundColor: "rgba(6,20,42,.94)", color: "#e6f0ff", border: "1px solid rgba(125,211,252,.35)", borderRadius: "8px", padding: "7px 10px", fontSize: "12px", lineHeight: "1.45", maxWidth: "280px", pointerEvents: "none" };
function tooltip(info: PickingInfo) {
  const o = info.object as (PipeDatum & NodeDatum) | null;
  if (!o) return null;
  if (info.layer?.id === "cm-pipes") return { html: pipeTooltip(o), style: TOOLTIP_STYLE };
  if (info.layer?.id === "cm-nodes") return { html: `<b>${esc(o.name)}</b><br/>${esc(o.kind)}`, style: TOOLTIP_STYLE };
  return null;
}

// ---------------- engines ----------------
interface Engine { view(): ViewInfo; setLayers(l: Layer[]): void; zoom(dir: 1 | -1): void; fit(): void; setStates(v: boolean): void; destroy(): void }
interface Handlers { onPick: (id: string) => void; onFail: (e: unknown) => void; onView: () => void }

function onClickPick(h: Handlers) {
  return (info: PickingInfo) => {
    const o = info.object as PipeDatum | null;
    if (o && info.layer?.id === "cm-pipes") h.onPick(o.id);
  };
}

function createGis(S: Stack, host: HTMLElement, h: Handlers): Engine {
  const map = new S.ml.Map({
    container: host, style: MAP_STYLE, bounds: GIS_BOUNDS, fitBoundsOptions: { padding: 24 },
    attributionControl: false, dragRotate: false, pitchWithRotate: false, maxPitch: 0, renderWorldCopies: false,
  });
  map.touchZoomRotate.disableRotation();
  const overlay = new S.mapbox.MapboxOverlay({
    interleaved: false, layers: [], getTooltip: tooltip, onClick: onClickPick(h), pickingRadius: 8, onError: (e: Error) => h.onFail(e),
  });
  map.addControl(overlay as never);
  let statesOn = true;
  const applyStates = () => { for (const id of STATE_LAYER_IDS) if (map.getLayer(id)) map.setLayoutProperty(id, "visibility", statesOn ? "visible" : "none"); };
  map.on("load", applyStates);
  map.on("move", h.onView);
  map.on("error", (e) => console.warn("[ControlMap] maplibre:", e.error?.message ?? e));
  return {
    view: () => ({ zoom: map.getZoom(), project: (p) => { const q = map.project(p); return [q.x, q.y]; } }),
    setLayers: (l) => overlay.setProps({ layers: l }),
    zoom: (d) => (d > 0 ? map.zoomIn() : map.zoomOut()),
    fit: () => map.fitBounds(GIS_BOUNDS, { padding: 24, duration: 400 }),
    setStates: (v) => { statesOn = v; if (map.isStyleLoaded()) applyStates(); },
    destroy: () => { try { map.remove(); } catch { /* already gone */ } },
  };
}

function createNetwork(S: Stack, host: HTMLElement, h: Handlers): Engine {
  const fitView = () => {
    const w = host.clientWidth || NET_FRAME.w, hh = host.clientHeight || NET_FRAME.h;
    return { target: [NET_FRAME.w / 2, NET_FRAME.h / 2, 0] as [number, number, number], zoom: Math.log2(Math.min(w / (NET_FRAME.w + 80), hh / (NET_FRAME.h + 70))), minZoom: -3, maxZoom: 4 };
  };
  let vs: Record<string, unknown> = fitView();
  const deck = new S.core.Deck({
    parent: host, views: new S.core.OrthographicView({ id: "net", flipY: true }), initialViewState: vs as never, controller: true,
    layers: [], getTooltip: tooltip, onClick: onClickPick(h), pickingRadius: 8, onError: (e: Error) => h.onFail(e),
    onViewStateChange: ({ viewState }: { viewState: Record<string, unknown> }) => { vs = viewState; h.onView(); },
  } as never);
  return {
    view: () => {
      const w = host.clientWidth || NET_FRAME.w, hh = host.clientHeight || NET_FRAME.h, z = (vs.zoom as number) ?? 0, t = (vs.target as number[]) ?? [NET_FRAME.w / 2, NET_FRAME.h / 2], k = 2 ** z;
      return { zoom: z, project: (p) => [(p[0] - t[0]) * k + w / 2, (p[1] - t[1]) * k + hh / 2] };
    },
    setLayers: (l) => deck.setProps({ layers: l }),
    zoom: (d) => { vs = { ...vs, zoom: Math.max(-3, Math.min(4, (vs.zoom as number) + d * 0.5)) }; deck.setProps({ initialViewState: { ...vs, transitionDuration: 200 } as never }); },
    fit: () => { vs = fitView(); deck.setProps({ initialViewState: { ...vs, transitionDuration: 400 } as never }); },
    setStates: () => {},
    destroy: () => { try { deck.finalize(); } catch { /* already gone */ } },
  };
}

// ---------------- component ----------------
export default function ControlMap(props: ControlMapProps) {
  const { sim, view, setView, layers, setLayers, speed, animate, selected, onSelect, evaluations, selectedRoute, flows, fallback } = props;
  const [failed, setFailed] = useState(() => typeof document !== "undefined" && !webglAvailable());
  const [ready, setReady] = useState(false);
  const [showList, setShowList] = useState(false);
  const host = useRef<HTMLDivElement>(null);
  const engine = useRef<Engine | null>(null);
  const stack = useRef<Stack | null>(null);
  const clock = useRef(0);
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;

  const scene = useMemo(
    () => buildScene({ sim, mode: view, capacityWidths: layers.capacity, selected, evaluations, selectedRoute, flows, limitOf: firmLimit }),
    [sim, view, layers.capacity, selected, evaluations, selectedRoute, flows],
  );
  const trips = useMemo(() => buildTrips(scene.pipes), [scene]);

  // Create / destroy the engine when the view changes.
  useEffect(() => {
    if (failed || !host.current) return;
    let dead = false, eng: Engine | null = null;
    setReady(false);
    const fail = (e: unknown) => { console.warn("[ControlMap] falling back to SVG:", e); if (!dead) setFailed(true); };
    loadStack().then((S) => {
      if (dead || !host.current) return;
      stack.current = S;
      try {
        const handlers: Handlers = { onPick: (id) => onSelectRef.current(id), onFail: fail, onView: () => drawRef.current() };
        eng = view === "gis" ? createGis(S, host.current, handlers) : createNetwork(S, host.current, handlers);
        engine.current = eng;
        setReady(true);
      } catch (e) { fail(e); }
    }).catch(fail);
    return () => { dead = true; engine.current = null; setReady(false); eng?.destroy(); };
  }, [view, failed]);

  // Draw: rebuilds layers from the latest props (also called each animation frame).
  const draw = useCallback(() => {
    const S = stack.current, e = engine.current;
    if (!S || !e) return;
    const pulse = animate && !reducedMotion() ? (performance.now() % 2400) / 2400 : null;
    try { e.setLayers(buildLayers(S, scene, trips, { mode: view, time: clock.current, pulse, toggles: layers, view: e.view() })); } catch (err) { setFailed(true); console.warn("[ControlMap] draw failed:", err); }
  }, [scene, trips, view, layers, animate]);
  const drawRef = useRef(draw);
  drawRef.current = draw;

  useEffect(() => { if (ready) { engine.current?.setStates(layers.states); draw(); } }, [ready, draw, layers.states]);

  // One requestAnimationFrame loop for every streak (and the plant pulse). Paused when `animate` is false.
  useEffect(() => {
    if (!ready || !animate) return;
    let raf = 0, last = performance.now();
    const loop = (t: number) => {
      clock.current = (clock.current + ((t - last) / 1000) * 0.3 * speed) % PERIOD;
      last = t;
      drawRef.current();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [ready, animate, speed]);

  const maxKey = (Object.keys(layers) as (keyof MapLayerToggles)[]).filter((k) => view === "gis" || k !== "states");
  const toolbar = (
    <div className="gx-maptools">
      <div role="group" aria-label="Map view">
        <button className={`gx-pill ${view === "gis" ? "on" : ""}`} aria-pressed={view === "gis"} onClick={() => setView("gis")}>GIS view</button>
        <button className={`gx-pill ${view === "network" ? "on" : ""}`} aria-pressed={view === "network"} onClick={() => setView("network")}>Operational network</button>
      </div>
      <div role="group" aria-label="Layers">
        {maxKey.map((k) => (
          <label key={k} className="gx-check"><input type="checkbox" checked={layers[k]} onChange={() => setLayers((l) => ({ ...l, [k]: !l[k] }))} /> {k}</label>
        ))}
        {!failed && <label className="gx-check"><input type="checkbox" checked={showList} onChange={() => setShowList((v) => !v)} /> segment list</label>}
      </div>
      {!failed && (
        <div role="group" aria-label="Zoom">
          <button className="gx-pill" onClick={() => engine.current?.zoom(1)} aria-label="Zoom in">＋</button>
          <button className="gx-pill" onClick={() => engine.current?.zoom(-1)} aria-label="Zoom out">－</button>
          <button className="gx-pill" onClick={() => engine.current?.fit()} aria-label="Fit map to the network">Fit</button>
        </div>
      )}
    </div>
  );

  if (failed && fallback) return <>{fallback}</>;

  return (
    <section className="gx-map cm" aria-label="Pipeline network map" data-engine={failed ? "svg-fallback" : ready ? "webgl" : "loading"}>
      {toolbar}
      {failed ? (
        <SvgFallback {...{ scene, view, sim, onSelect, flows }} />
      ) : (
        <>
          <div className={`cm-stage ${view}`}>
            <div key={view} ref={host} className="cm-host" role="group" aria-label="Interactive pipeline map. Drag to pan, scroll to zoom. Use the segment list for keyboard access." />
          </div>
          <ul className={`cm-seglist ${showList ? "open" : "sr"}`} aria-label="Pipeline segments (keyboard and screen-reader access to the map)">
            {scene.pipes.map((p) => (
              <li key={p.id}>
                <button type="button" className={`gx-pill ${p.selected ? "on" : ""}`} data-seg={p.id} aria-current={p.selected ? "true" : undefined}
                  aria-label={`${p.name}: ${p.status}, utility scheduled ${fmtNum(p.flow)} MMBtu per day`} onClick={() => onSelect(p.id)}>
                  {shortName(p.name)} <small>{statusLabel(p)} · {fmtNum(p.flow)}</small>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
      <div className="gx-legend" aria-hidden="true">
        <span><i className="l flow" /> scheduled flow (utility)</span>
        <span><i className="l pipe" /> pipeline (width ∝ capacity)</span>
        <span><i className="l restricted" /> restricted</span>
        <span><i className="l alt" /> feasible alternative</span>
        <span><i className="d supply" /> supply pool</span><span><i className="d compressor" /> compressor</span><span><i className="d delivery" /> power plant</span>
      </div>
      <p className="gx-fine">
        [CONTEXT] Base map: US Census state boundaries (us-atlas, public domain), drawn by MapLibre GL JS; no tile service. [HYPOTHETICAL] Pipeline names, routes, capacities, rights, suppliers and prices are illustrative, not real pipeline data.
        Moving streaks show <b>scheduled</b> flow on a segment, not tracked molecules; animation speed is not physical transport time.
      </p>
    </section>
  );
}

// ---------------- SVG fallback (minimal copy of the GasOps SVG map: no particles, no zoom) ----------------
function SvgFallback({ scene, view, sim, onSelect, flows }: { scene: Scene; view: ViewMode; sim: SimState; onSelect: (id: string) => void; flows: Record<string, number> }) {
  const size = view === "gis" ? GIS_SIZE : NET_SIZE;
  return (
    <>
      <p className="gx-muted" role="status">WebGL is unavailable on this device, so a simplified static map is shown.</p>
      <svg viewBox={`0 0 ${size.w} ${size.h}`} className={`gx-svg ${view}`} role="img" aria-label="Illustrative gas pipeline network from Gulf Coast supply to a fictional Florida power plant">
        {view === "gis" && (
          <g className="gx-states">
            {statePaths.map((s) => <path key={s.id} d={s.d}><title>{s.name}</title></path>)}
            <text x={gulfLabel[0]} y={gulfLabel[1]} className="gx-sea">Gulf of America</text>
          </g>
        )}
        {sim.network.segments.map((seg, i) => {
          const p = scene.pipes[i], pts = segmentPoints(seg, view), d = toPath(pts), flow = flows[seg.id] ?? 0;
          const cls = ["gx-seg", seg.status, p.selected ? "sel" : "", p.alt && flow === 0 ? "alt" : "", p.chosen ? `chosen ${p.chosen}` : ""].join(" ");
          return (
            <g key={seg.id} className={cls} data-seg={seg.id} role="button" tabIndex={0}
              aria-label={`${seg.name}: ${seg.status}, utility scheduled ${fmtNum(flow)} MMBtu per day`}
              onClick={() => onSelect(seg.id)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSelect(seg.id); } }}>
              <path d={d} className="hit" />
              <path d={d} className="pipe" style={{ strokeWidth: p.width }} />
              {flow > 0 && <path d={d} className="flow" style={{ strokeWidth: flowWidth(flow) }} />}
            </g>
          );
        })}
        {sim.network.nodes.map((n) => {
          const [x, y] = nodePoint(n.id, view);
          return <g key={n.id} className={`gx-node ${n.kind}`} transform={`translate(${x},${y})`}><circle r={n.kind === "delivery" ? 8 : 7} /><title>{n.name}</title></g>;
        })}
      </svg>
    </>
  );
}
