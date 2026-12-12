// Data for the WebGL control map (MapLibre GL JS + deck.gl). No React, no deck.gl imports: pure data builders so the
// geometry, colors and trip timestamps can be reasoned about and tested without a GPU.
// Base map: US Census state boundaries from us-atlas (public domain, ISC package licence) converted with topojson-client.
// No tile service, no API key, no glyphs or sprites. [HYPOTHETICAL] pipeline names, routes and capacities are illustrative.
import { geoCentroid } from "d3-geo";
import type { Feature, FeatureCollection, MultiPolygon, Polygon } from "geojson";
import type { StyleSpecification } from "maplibre-gl";
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import statesTopo from "us-atlas/states-10m.json";
import { PRIMARY_ROUTE, routeById } from "../sim/engine.ts";
import type { RouteEvaluation, Segment, SimState } from "../sim/types.ts";

export type LngLat = [number, number];
export type Rgba = [number, number, number, number];
export type MapMode = "gis" | "network";
export interface MapLayerToggles { labels: boolean; capacity: boolean; particles: boolean; states: boolean }

// ---------- Base map (GeoJSON from us-atlas) ----------
const STATES = new Set(["01", "05", "12", "13", "22", "28", "45", "47", "48", "37"]); // same set as geo.ts
const topo = statesTopo as unknown as Topology<{ states: GeometryCollection<{ name: string }> }>;
const all = feature(topo, topo.objects.states);
export const STATE_FEATURES: FeatureCollection<Polygon | MultiPolygon, { name: string }> = {
  type: "FeatureCollection",
  features: all.features.filter((f) => STATES.has(String(f.id))) as Feature<Polygon | MultiPolygon, { name: string }>[],
};
export const STATE_LABELS = STATE_FEATURES.features.map((f) => ({ name: f.properties?.name ?? "", position: geoCentroid(f) as LngLat }));
export const GULF_LABEL: LngLat = [-87.8, 27.2];
/** [west, south, east, north] used to fit the GIS view (same frame as the SVG map). */
export const GIS_BOUNDS: [LngLat, LngLat] = [[-93.2, 26.4], [-79.8, 33.6]];
/** Schematic frame of the operational network view (x, y in the node `schematic` coordinates). */
export const NET_FRAME = { w: 900, h: 380 };

export const BASE_COLORS = { bg: "#071a35", fill: "#10294d", line: "#2a4f7f" };
export const STATE_LAYER_IDS = ["cm-states-fill", "cm-states-line"];

/** MapLibre style with no external resources: a background, one GeoJSON source, fill and line layers. */
export const MAP_STYLE: StyleSpecification = {
  version: 8,
  name: "EnergyIQ offline base (us-atlas)",
  sources: { states: { type: "geojson", data: STATE_FEATURES } },
  layers: [
    { id: "cm-bg", type: "background", paint: { "background-color": BASE_COLORS.bg } },
    { id: "cm-states-fill", type: "fill", source: "states", paint: { "fill-color": BASE_COLORS.fill, "fill-opacity": 1 } },
    { id: "cm-states-line", type: "line", source: "states", paint: { "line-color": BASE_COLORS.line, "line-width": 0.9 } },
  ],
};

// ---------- Colors ----------
export const COLORS = {
  pipe: [74, 112, 165, 235] as Rgba,
  restricted: [251, 191, 36, 255] as Rgba,
  outage: [248, 113, 113, 255] as Rgba,
  alt: [74, 222, 128, 255] as Rgba,
  chosenOk: [74, 222, 128, 255] as Rgba,
  chosenBad: [248, 113, 113, 255] as Rgba,
  selected: [226, 232, 240, 255] as Rgba,
  flow: [45, 212, 191, 255] as Rgba,
  flowRestricted: [253, 230, 138, 255] as Rgba,
  label: [219, 234, 254, 255] as Rgba,
  labelMuted: [159, 182, 214, 255] as Rgba,
  outline: [6, 20, 42, 255] as Rgba,
  node: { supply: [34, 211, 238, 255], interconnect: [167, 139, 250, 255], compressor: [148, 163, 184, 255], delivery: [251, 191, 36, 255] } as Record<string, Rgba>,
};
export const NODE_RADIUS: Record<string, number> = { supply: 9, interconnect: 7, compressor: 6, delivery: 9 };

// ---------- Geometry helpers ----------
type Pt = [number, number];
export function cumulative(path: Pt[]): number[] {
  const out = [0];
  for (let i = 1; i < path.length; i++) out.push(out[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
  return out;
}
export function pointAlong(path: Pt[], t: number): Pt {
  const cum = cumulative(path), total = cum[cum.length - 1];
  const d = t * total;
  for (let i = 1; i < path.length; i++) {
    if (d <= cum[i] || i === path.length - 1) {
      const f = cum[i] > cum[i - 1] ? Math.min(1, (d - cum[i - 1]) / (cum[i] - cum[i - 1])) : 0;
      return [path[i - 1][0] + (path[i][0] - path[i - 1][0]) * f, path[i - 1][1] + (path[i][1] - path[i - 1][1]) * f];
    }
  }
  return path[path.length - 1];
}

// ---------- Scene model ----------
export interface PipeDatum {
  id: string; name: string; status: Segment["status"]; path: Pt[];
  flow: number; designCapacity: number; operationalCapacity: number; limit: number;
  bidirectional: boolean; selected: boolean; alt: boolean; chosen: "ok" | "bad" | null;
  width: number; color: Rgba; mid: Pt;
}
export interface NodeDatum { id: string; name: string; kind: string; position: Pt; radius: number; color: Rgba }
export interface Trip { path: Pt[]; timestamps: number[]; color: Rgba; width: number }
export interface Scene { pipes: PipeDatum[]; nodes: NodeDatum[] }

export interface SceneInput {
  sim: SimState; mode: MapMode; capacityWidths: boolean; selected: string | null;
  evaluations: RouteEvaluation[]; selectedRoute: string | null; flows: Record<string, number>;
  /** Supplies the operating limit of a segment (engine `firmLimit`); injected so this file stays engine-light. */
  limitOf: (s: Segment) => number;
}

export function pipeColor(p: Pick<PipeDatum, "status" | "alt" | "chosen" | "flow">): Rgba {
  if (p.chosen === "bad") return COLORS.chosenBad;
  if (p.chosen === "ok") return COLORS.chosenOk;
  if (p.status === "outage") return COLORS.outage;
  if (p.status === "restricted") return COLORS.restricted;
  if (p.alt && p.flow === 0) return COLORS.alt;
  return COLORS.pipe;
}

export function nodePosition(n: SimState["network"]["nodes"][number], mode: MapMode): Pt {
  return mode === "gis" ? [n.lon, n.lat] : [n.schematic.x, n.schematic.y];
}

export function buildScene(i: SceneInput): Scene {
  const { sim, mode } = i;
  const nodes = new Map(sim.network.nodes.map((n) => [n.id, n]));
  // Feasible alternatives are highlighted only after the event (step >= 9), as in the SVG map.
  const alt = new Set(i.evaluations.filter((e) => e.feasible && sim.step >= 9 && e.routeId !== PRIMARY_ROUTE).flatMap((e) => routeById(sim, e.routeId).legs.map((l) => l.segment)));
  const chosen = i.selectedRoute ? i.evaluations.find((e) => e.routeId === i.selectedRoute) : undefined;
  const chosenSegs = new Set(chosen ? routeById(sim, chosen.routeId).legs.map((l) => l.segment) : []);
  const maxCap = Math.max(...sim.network.segments.map((s) => s.designCapacity));

  const pipes = sim.network.segments.map((seg): PipeDatum => {
    const a = nodePosition(nodes.get(seg.from)!, mode), b = nodePosition(nodes.get(seg.to)!, mode);
    const path: Pt[] = mode === "gis" ? [a, ...(seg.via ?? []), b] : [a, b];
    const flow = i.flows[seg.id] ?? 0;
    const ch = chosenSegs.has(seg.id) ? (chosen?.feasible || flow > 0 ? "ok" : "bad") : null;
    const d: PipeDatum = {
      id: seg.id, name: seg.name, status: seg.status, path, flow,
      designCapacity: seg.designCapacity, operationalCapacity: seg.operationalCapacity, limit: i.limitOf(seg),
      bidirectional: seg.bidirectional, selected: i.selected === seg.id, alt: alt.has(seg.id), chosen: ch,
      width: i.capacityWidths ? 3 + (seg.designCapacity / maxCap) * 7 : 4, color: COLORS.pipe, mid: pointAlong(path, 0.5),
    };
    d.color = pipeColor(d);
    return d;
  });
  const nodeData = sim.network.nodes.map((n): NodeDatum => ({
    id: n.id, name: n.name, kind: n.kind, position: nodePosition(n, mode), radius: NODE_RADIUS[n.kind] ?? 7, color: COLORS.node[n.kind] ?? COLORS.label,
  }));
  return { pipes, nodes: nodeData };
}

/** Trip loop period (in normalized timestamp units): one pass of the path plus the trail length. */
export const TRAIL = 0.2;
export const PERIOD = 1 + TRAIL;
/** Number of particle streaks on a segment: grows with scheduled quantity (1..6). */
export const streaks = (flow: number) => Math.max(1, Math.min(6, Math.round(flow / 15_000)));
export const flowWidth = (flow: number) => 2 + Math.min(flow / 100_000, 1.5) * 4;

/**
 * Trips for directional flow. Only segments with scheduled utility flow > 0 get trips.
 * Timestamps come from cumulative path length normalized to 0..1, so a streak moves along the true polyline
 * (path order is the flow direction from → to). Each streak is emitted twice, shifted by one period, so
 * wrapping the looped clock never makes a streak pop. [CONTEXT] Streaks show scheduled flow, not tracked molecules.
 */
export function buildTrips(pipes: PipeDatum[]): Trip[] {
  const trips: Trip[] = [];
  for (const p of pipes) {
    if (p.flow <= 0 || p.status === "outage") continue;
    const cum = cumulative(p.path), total = cum[cum.length - 1] || 1;
    const base = cum.map((c) => c / total);
    const n = streaks(p.flow);
    const color = p.status === "restricted" ? COLORS.flowRestricted : COLORS.flow;
    for (let k = 0; k < n; k++) {
      const off = (k / n) * PERIOD;
      for (const shift of [0, -PERIOD]) trips.push({ path: p.path, timestamps: base.map((t) => t + off + shift), color, width: flowWidth(p.flow) });
    }
  }
  return trips;
}

export const shortName = (s: string) => s.replace(/^Gulf Coast Mainline: /, "Mainline ").replace(/ \(.*\)$/, "");
export const fmtNum = (n: number) => n.toLocaleString("en-US");
export const statusLabel = (s: PipeDatum) => (s.status === "normal" ? "normal" : s.status === "outage" ? "OUTAGE" : `RESTRICTED to ${fmtNum(s.limit)}`);
export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
export function pipeTooltip(p: PipeDatum): string {
  return `<b>${esc(p.name)}</b><br/>Status: ${esc(statusLabel(p))}<br/>Utility scheduled ${fmtNum(p.flow)} of ${fmtNum(p.operationalCapacity)} MMBtu/d operational (design ${fmtNum(p.designCapacity)})`;
}
