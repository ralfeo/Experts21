// Layout helpers for the Gas Operations control center: breakpoints and the persisted layout preferences.
// Only layout preferences are stored (key eiq.gasops.layout.v1). Simulation state, scenario progress and alert
// acknowledgements are never persisted.
import { useEffect, useState } from "react";
import type { ViewMode } from "./geo";
import type { MapLayerToggles } from "./mapData";

export type Bp = "xl" | "wide" | "laptop" | "tablet" | "phone";
export const bpOf = (w: number): Bp => (w >= 1500 ? "xl" : w >= 1280 ? "wide" : w >= 1024 ? "laptop" : w >= 768 ? "tablet" : "phone");
export function useBreakpoint(): Bp {
  const [bp, setBp] = useState<Bp>(() => bpOf(window.innerWidth));
  useEffect(() => {
    const f = () => setBp(bpOf(window.innerWidth));
    addEventListener("resize", f);
    return () => removeEventListener("resize", f);
  }, []);
  return bp;
}

/** True while the viewport is at least `px` wide. */
export function useMinWidth(px: number): boolean {
  const [ok, setOk] = useState(() => window.innerWidth >= px);
  useEffect(() => {
    const f = () => setOk(window.innerWidth >= px);
    addEventListener("resize", f);
    return () => removeEventListener("resize", f);
  }, [px]);
  return ok;
}

export type PanelId = "timeline" | "alerts" | "trading" | "scheduling" | "results" | "ask";
export type RightPanel = Exclude<PanelId, "timeline" | "alerts">;
export const RIGHT_PANELS: RightPanel[] = ["trading", "scheduling", "results", "ask"];
export const PANEL_TITLES: Record<PanelId, string> = {
  timeline: "Timeline", alerts: "Alerts", trading: "Trading", scheduling: "Scheduling", results: "Results", ask: "Ask an expert",
};
export const isRightPanel = (p: PanelId): p is RightPanel => (RIGHT_PANELS as string[]).includes(p);

export interface Prefs {
  leftDock: boolean; sections: { timeline: boolean; alerts: boolean };
  rightDock: boolean; right: RightPanel | null;
  logOpen: boolean; table: boolean; view: ViewMode; layers: MapLayerToggles; speed: number; animate: boolean; shortcuts: boolean;
}
export const LAYOUT_KEY = "eiq.gasops.layout.v1";
export const SPEEDS = [0.5, 1, 2, 4];
export const prefersReducedMotion = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

export const defaultPrefs = (): Prefs => ({
  leftDock: true, sections: { timeline: true, alerts: true }, rightDock: true, right: "trading",
  logOpen: false, table: false, view: "gis", layers: { labels: true, capacity: true, particles: true, states: true },
  speed: 1, animate: !prefersReducedMotion(), shortcuts: true,
});

const bool = (v: unknown, d: boolean) => (typeof v === "boolean" ? v : d);

/** Reads saved preferences defensively (corrupt or blocked storage falls back to defaults). Reduced motion always starts paused. */
export function loadPrefs(): Prefs {
  const d = defaultPrefs();
  try {
    const raw = localStorage.getItem(LAYOUT_KEY);
    if (!raw) return d;
    const o = JSON.parse(raw) as Record<string, any>;
    const layers = (o.layers ?? {}) as Record<string, unknown>;
    return {
      leftDock: bool(o.leftDock, d.leftDock),
      sections: { timeline: bool(o.sections?.timeline, true), alerts: bool(o.sections?.alerts, true) },
      rightDock: bool(o.rightDock, d.rightDock),
      right: o.right === null ? null : RIGHT_PANELS.includes(o.right) ? o.right : d.right,
      logOpen: bool(o.logOpen, d.logOpen), table: bool(o.table, d.table),
      view: o.view === "network" ? "network" : "gis",
      layers: { labels: bool(layers.labels, true), capacity: bool(layers.capacity, true), particles: bool(layers.particles, true), states: bool(layers.states, true) },
      speed: SPEEDS.includes(o.speed) ? o.speed : 1,
      animate: prefersReducedMotion() ? false : bool(o.animate, true),
      shortcuts: bool(o.shortcuts, true),
    };
  } catch { return d; }
}
export function savePrefs(p: Prefs) { try { localStorage.setItem(LAYOUT_KEY, JSON.stringify(p)); } catch { /* storage blocked: layout is not remembered */ } }
export function clearPrefs() { try { localStorage.removeItem(LAYOUT_KEY); } catch { /* ignore */ } }
