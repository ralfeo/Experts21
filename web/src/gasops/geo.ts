// Map geometry for the prototype: US state outlines (us-atlas, public domain Census boundaries, ISC licence)
// projected with d3-geo. Everything is computed once, client-side, with no map tile service or API key.
import { geoMercator, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import statesTopo from "us-atlas/states-10m.json";
import { NETWORK } from "../sim/network.ts";
import type { Segment } from "../sim/types.ts";

export type Pt = [number, number];
export type ViewMode = "gis" | "network";
export const GIS_SIZE = { w: 900, h: 620 };
export const NET_SIZE = { w: 900, h: 380 };

// South-eastern states that frame Florida's supply corridors (FIPS codes).
const STATES = new Set(["01", "05", "12", "13", "22", "28", "45", "47", "48", "37"]);
const topo = statesTopo as unknown as Topology<{ states: GeometryCollection<{ name: string }> }>;
const states = feature(topo, topo.objects.states);
const region = { type: "FeatureCollection" as const, features: states.features.filter((f) => STATES.has(String(f.id))) };

const projection = geoMercator().fitExtent([[10, 10], [GIS_SIZE.w - 10, GIS_SIZE.h - 10]], {
  type: "Feature", properties: {}, geometry: { type: "MultiPoint", coordinates: [[-93.2, 33.6], [-79.8, 26.4]] },
});
const pathGen = geoPath(projection);
export const statePaths = region.features.map((f) => ({ id: String(f.id), name: f.properties?.name ?? "", d: pathGen(f) ?? "" }));
export const gulfLabel = projection([-87.8, 27.2]) as Pt;

const nodeById = new Map(NETWORK.nodes.map((n) => [n.id, n]));
export function nodePoint(id: string, mode: ViewMode): Pt {
  const n = nodeById.get(id)!;
  return mode === "gis" ? (projection([n.lon, n.lat]) as Pt) : [n.schematic.x, n.schematic.y];
}
/** Polyline of a segment in screen coordinates, in its flow direction (from → to). */
export function segmentPoints(seg: Segment, mode: ViewMode): Pt[] {
  const a = nodePoint(seg.from, mode), b = nodePoint(seg.to, mode);
  if (mode === "network") return [a, b];
  return [a, ...(seg.via ?? []).map((p) => projection(p) as Pt), b];
}
export const toPath = (pts: Pt[]) => pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");

/** Point at fraction t (0–1) along a polyline. */
export function pointAt(pts: Pt[], t: number): Pt {
  const lens = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  let d = t * lens.reduce((a, b) => a + b, 0);
  for (let i = 0; i < lens.length; i++) {
    if (d <= lens[i] || i === lens.length - 1) {
      const f = lens[i] ? Math.min(1, d / lens[i]) : 0;
      return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f];
    }
    d -= lens[i];
  }
  return pts[pts.length - 1];
}
export const midpoint = (pts: Pt[]) => pointAt(pts, 0.5);
