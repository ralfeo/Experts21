// EnergyIQ Gas Operations control center. One centralized simulation state drives the map, the flow animation, the
// trading and scheduling desks, the gas-day timeline, the alerts, the financial results and the AI agents.
// All operational and financial numbers come from the deterministic engine in ../sim/engine.ts.
// Layout: map-first. Command bar (top), left dock (timeline, alerts), right accordion dock (trading, scheduling, results,
// ask an expert), event log (bottom). Phone: map on top and a bottom tab bar with a sheet. Spec: docs/digital-twin/spec-control-center-ux.md.
import { type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ALTERNATIVE_ROUTE, JOURNEY, SCENARIOS, SimError, createScenario, evaluateRoute, operationalAlerts, scenarioById, summarize,
} from "../sim/engine.ts";
import type { Assumptions, OperationalAlert, SimState } from "../sim/types.ts";
import "./gasops.css"; // must load before ControlMap's controlmap.css so the map overrides win
import ControlMap from "./ControlMap";
import { IQOrb, type OrbState } from "./IQCompanion";
import { MapView, SegmentsTable } from "./MapViews";
import { AlertsPanel, type RailItem, SEVERITY, type Toast, Toasts, unackCount, unackCritical } from "./alerts";
import {
  type Bp, PANEL_TITLES, type PanelId, type Prefs, RIGHT_PANELS, type RightPanel, SPEEDS, clearPrefs, defaultPrefs, isRightPanel, loadPrefs, savePrefs, useBreakpoint, useMinWidth,
} from "./layout";
import { Kpis, Log, type UiLog, Results, SchedulingDesk, SegmentDetails, TradingDesk, fmt, simContext } from "./panels";
import { IQAsk } from "./IQAsk";
import DEFAULT_A from "./defaults";

const PANEL_ORDER: PanelId[] = ["timeline", "alerts", "trading", "scheduling", "results", "ask"];
const RAIL_ICON: Record<PanelId, string> = { timeline: "⏱", alerts: "▲", trading: "⇄", scheduling: "▤", results: "$", ask: "✦" };

export default function GasOps() {
  const bp = useBreakpoint();
  const roomy = useMinWidth(1600); // speed and flow controls only fit inline from 1600 px; below that they live in the More menu
  const desktop = bp === "xl" || bp === "wide" || bp === "laptop";
  const [prefs, setPrefsRaw] = useState<Prefs>(loadPrefs);
  const setPrefs = useCallback((fn: (p: Prefs) => Prefs) => setPrefsRaw(fn), []);
  useEffect(() => { savePrefs(prefs); }, [prefs]);

  const [assumptions, setAssumptions] = useState<Assumptions>(DEFAULT_A);
  // Deep link from the Power Challenge: #/gas-ops?scenario=pipeline-constraint&autoplay=1 selects that scenario (and starts the guided play).
  const link = useMemo(() => { const q = new URLSearchParams(location.hash.split("?")[1] ?? ""); const sc = q.get("scenario"); return { scenario: SCENARIOS.find((x) => x.id === sc)?.id, autoplay: q.get("autoplay") === "1" }; }, []);
  const [scenarioId, setScenarioId] = useState(link.scenario ?? SCENARIOS[0].id);
  const scenarioDef = useMemo(() => scenarioById(scenarioId), [scenarioId]);
  const scenario = scenarioDef.actions;
  const [sim, setSim] = useState<SimState>(() => createScenario(DEFAULT_A));
  const [cursor, setCursor] = useState(0);
  const [playing, setPlaying] = useState(link.autoplay && !!link.scenario);
  const [pausedByCritical, setPausedByCritical] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [inspector, setInspector] = useState(false);
  const [selectedRoute, setSelectedRoute] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [auto, setAuto] = useState<{ right: RightPanel | null } | null>(null); // transient guided-play panel opening (never saved)
  const [overlay, setOverlay] = useState<PanelId | null>(null); // tablet drawer / phone sheet
  const [sheetFull, setSheetFull] = useState(false);
  const [help, setHelp] = useState(false);
  const [askBusy, setAskBusy] = useState(false);
  const [celebrate, setCelebrate] = useState(false);
  const [fx, setFx] = useState(0);

  const summary = useMemo(() => summarize(sim), [sim]);
  const evaluations = useMemo(() => sim.network.routes.map((r) => evaluateRoute(sim, r.id)), [sim]);
  const alerts = useMemo(() => operationalAlerts(sim), [sim]);
  const clock = JOURNEY[sim.step - 1].clock;

  // ---------------- announcements: one polite and one assertive live region ----------------
  const [polite, setPolite] = useState({ t: "", n: 0 });
  const [assertive, setAssertive] = useState({ t: "", n: 0 });
  const lastCritical = useRef(0);
  const sayPolite = useCallback((t: string) => setPolite((p) => ({ t, n: p.n + 1 })), []);
  const sayCritical = useCallback((t: string) => {
    const now = Date.now();
    if (now - lastCritical.current < 10_000) { sayPolite(t); return; } // at most one assertive announcement per 10 s
    lastCritical.current = now; setAssertive((p) => ({ t, n: p.n + 1 }));
  }, [sayPolite]);

  // ---------------- alert rail (UI state only: seen, acknowledged, resolved) ----------------
  const [rail, setRail] = useState<Record<string, RailItem>>({});
  const [uiLog, setUiLog] = useState<UiLog[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const seen = useRef(new Set<string>());
  const handledCritical = useRef(new Set<string>());
  const items = useMemo(() => Object.values(rail), [rail]);
  const critical = useMemo(() => unackCritical(items), [items]);
  const unacked = unackCount(items);

  useEffect(() => {
    setRail((prev) => {
      const next = { ...prev }; let changed = false;
      const cur = new Set(alerts.map((a) => a.id));
      for (const a of alerts) {
        const p = next[a.id];
        if (!p) { next[a.id] = { alert: a, firstClock: clock }; changed = true; }
        else if (p.resolvedClock || JSON.stringify(p.alert) !== JSON.stringify(a)) { next[a.id] = { ...p, alert: a, resolvedClock: undefined }; changed = true; }
      }
      for (const [id, it] of Object.entries(next)) if (!cur.has(id) && !it.resolvedClock) { next[id] = { ...it, resolvedClock: clock }; changed = true; }
      return changed ? next : prev;
    });
  }, [alerts, clock]);

  const viewSegment = useCallback((id: string) => { setSelected(id); setInspector(true); }, []);
  // New alerts: toast (info, watch, warning), assertive announcement and focus on the segment (critical).
  useEffect(() => {
    for (const a of alerts) {
      if (seen.current.has(a.id)) continue;
      seen.current.add(a.id);
      if (a.severity === "critical") {
        sayCritical(`Critical alert: ${a.title}`);
        setFx((n) => n + 1);
        if (a.segmentIds[0]) viewSegment(a.segmentIds[0]);
      } else {
        sayPolite(`${SEVERITY[a.severity].label}: ${a.title}`);
        setToasts((t) => [...t, { id: a.id, severity: a.severity, title: a.title }]);
      }
    }
  }, [alerts, sayCritical, sayPolite, viewSegment]);

  // Guided play pauses on a new critical alert until it is acknowledged (or the user resumes).
  useEffect(() => {
    for (const i of critical) {
      if (handledCritical.current.has(i.alert.id)) continue;
      handledCritical.current.add(i.alert.id);
      if (playing) { setPlaying(false); setPausedByCritical(true); }
    }
  }, [critical, playing]);

  const ackFocus = useRef(false);
  const ack = useCallback((id: string) => {
    setRail((r) => (r[id] ? { ...r, [id]: { ...r[id], ackClock: clock } } : r));
    setUiLog((l) => [...l, { at: sim.log.length, clock, message: `Alert acknowledged: ${rail[id]?.alert.title ?? id}` }]);
    sayPolite("Alert acknowledged");
    ackFocus.current = true;
  }, [clock, rail, sim.log.length, sayPolite]);
  useEffect(() => { // after Acknowledge, focus moves to the next unacknowledged item
    if (!ackFocus.current) return;
    ackFocus.current = false;
    const next = document.querySelector<HTMLElement>(".gx-rail .gx-alert-item:not(.acked):not(.resolved) button.ack");
    (next ?? document.getElementById("gx-alerts-head"))?.focus();
  }, [rail]);
  useEffect(() => { if (pausedByCritical && critical.length === 0) { setPausedByCritical(false); setPlaying(true); } }, [pausedByCritical, critical.length]);
  const resume = () => { critical.forEach((i) => ack(i.alert.id)); setPausedByCritical(false); setPlaying(true); };

  // ---------------- simulation actions ----------------
  const act = useCallback((fn: (s: SimState) => SimState) => {
    setSim((s) => {
      try { const n = fn(s); setError(""); return n; }
      catch (e) { setError(e instanceof SimError ? e.message : String(e)); return s; }
    });
  }, []);
  const reset = useCallback((a: Assumptions = assumptions, id: string = scenarioId) => {
    setPlaying(false); setPausedByCritical(false); setCursor(0); setSelected(null); setInspector(false); setSelectedRoute(null); setError(""); setAuto(null);
    setRail({}); setToasts([]); setUiLog([]); seen.current.clear(); handledCritical.current.clear(); setCelebrate(false);
    try { setSim(createScenario(a)); } catch (e) { setError((e as Error).message); }
    void id;
  }, [assumptions, scenarioId]);
  const stepGuided = useCallback(() => {
    setCursor((c) => {
      if (c >= scenario.length) { setPlaying(false); return c; }
      act(scenario[c].run);
      return c + 1;
    });
  }, [act, scenario]);
  const play = useCallback(() => setPlaying((p) => !p), []);
  const replay = useCallback(() => { reset(); setTimeout(() => setPlaying(true), 50); }, [reset]);
  const changeScenario = (id: string) => { setScenarioId(id); reset(assumptions, id); };

  // Guided autoplay: one scenario action per beat. Speed changes the pace of the demo, not physical transport time.
  useEffect(() => {
    if (!playing) return;
    if (cursor >= scenario.length) { setPlaying(false); return; }
    const t = setTimeout(stepGuided, 2200 / prefs.speed);
    return () => clearTimeout(t);
  }, [playing, cursor, prefs.speed, stepGuided, scenario.length]);

  // Guided play drives the right dock (spec §5); alternative route is highlighted while the replacement is arranged.
  useEffect(() => {
    if (!playing) return;
    const right: RightPanel | null = sim.step <= 1 ? null : sim.step <= 4 || sim.step === 11 ? "trading" : sim.step <= 12 ? "scheduling" : "results";
    setAuto({ right });
    if (sim.step >= 10 && sim.step <= 12) setSelectedRoute(ALTERNATIVE_ROUTE);
    if (sim.step === 13) setPrefs((p) => p);
  }, [sim.step, playing, setPrefs]);
  useEffect(() => { if (!selected) setInspector(false); }, [selected]);

  // Step changes are announced once through the polite region; the clock itself is not live.
  const firstStep = useRef(true);
  useEffect(() => {
    if (firstStep.current) { firstStep.current = false; return; }
    sayPolite(`Step ${sim.step} of 13: ${JOURNEY[sim.step - 1].title}`);
  }, [sim.step, sayPolite]);

  // IQ orb states: alert on a constraint, celebrating once on a clean close, thinking while an expert answers.
  const constrained = !sim.dayClosed && sim.network.segments.some((s) => s.status !== "normal");
  const clean = sim.dayClosed && summary.shortfall === 0 && summary.imbalance === 0;
  useEffect(() => {
    if (!clean) return;
    setCelebrate(true);
    const t = setTimeout(() => setCelebrate(false), 2500);
    return () => clearTimeout(t);
  }, [clean]);
  const orbState: OrbState = askBusy ? "thinking" : critical.length > 0 || constrained ? "alert" : celebrate ? "celebrating" : "idle";

  // ---------------- panel opening (desktop docks, tablet drawer, phone sheet) ----------------
  const forceAlerts = desktop && critical.length > 0;
  const leftEff = forceAlerts || (prefs.leftDock && !(bp === "laptop" && prefs.rightDock));
  const rightPanelEff: RightPanel | null = auto && playing ? auto.right : prefs.right;
  const rightEff = (prefs.rightDock || (playing && auto?.right != null)) && !(bp === "laptop" && forceAlerts);
  const timelineOpen = prefs.sections.timeline, alertsOpen = prefs.sections.alerts || forceAlerts;

  const openPanel = useCallback((id: PanelId, toggle = true) => {
    setAuto(null);
    if (!desktop) { setOverlay((o) => (toggle && o === id ? null : id)); setSheetFull(false); return; }
    setPrefs((p) => {
      const n = { ...p, sections: { ...p.sections } };
      if (isRightPanel(id)) {
        const same = p.rightDock && p.right === id;
        n.rightDock = toggle && same ? true : true; n.right = toggle && same ? null : id;
        if (bp === "laptop") n.leftDock = false;
      } else {
        const wasOpen = p.leftDock && p.sections[id];
        n.leftDock = true; n.sections[id] = toggle && wasOpen ? false : true;
        if (!n.sections.timeline && !n.sections.alerts) n.leftDock = false;
        if (bp === "laptop") n.rightDock = false;
      }
      return n;
    });
  }, [desktop, bp, setPrefs]);

  // When the gas day closes: close the segment inspector and show the Results panel (phone: the Results tab).
  const openRef = useRef(openPanel);
  openRef.current = openPanel;
  useEffect(() => {
    if (!sim.dayClosed) return;
    setInspector(false);
    openRef.current("results", false);
  }, [sim.dayClosed]);

  // ---------------- keyboard shortcuts (chords only) ----------------
  const kb = useRef({ playing: false, hasInspector: false, overlay: null as PanelId | null, sheetFull: false, help: false, shortcuts: true });
  kb.current = { playing, hasInspector: inspector, overlay, sheetFull, help, shortcuts: prefs.shortcuts };
  const lastFocus = useRef<HTMLElement | null>(null);
  const closeInspector = useCallback(() => { setInspector(false); lastFocus.current?.focus(); }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = kb.current;
      if (e.key === "Escape") {
        if (k.help) { setHelp(false); return; }
        if (k.sheetFull) { setSheetFull(false); return; }
        if (k.overlay) { setOverlay(null); return; }
        if (k.hasInspector) { closeInspector(); }
        return;
      }
      if (e.key === "F6") {
        const regions = [...document.querySelectorAll<HTMLElement>("[data-region]")].filter((r) => r.offsetParent !== null);
        if (!regions.length) return;
        e.preventDefault();
        const i = regions.findIndex((r) => r.contains(document.activeElement));
        regions[(i + (e.shiftKey ? -1 : 1) + regions.length) % regions.length].focus();
        return;
      }
      if (!e.altKey || e.ctrlKey || e.metaKey || !k.shortcuts) return;
      const digit = /^Digit([0-6])$/.exec(e.code);
      if (digit) {
        e.preventDefault();
        if (digit[1] === "0") document.querySelector<HTMLElement>("[data-region='map']")?.focus();
        else openPanel(PANEL_ORDER[Number(digit[1]) - 1]);
      } else if (e.code === "KeyP") { e.preventDefault(); play(); }
      else if (e.code === "Period") { e.preventDefault(); if (!k.playing) stepGuided(); }
      else if (e.code === "KeyR") { e.preventDefault(); replay(); }
      else if (e.code === "KeyT") { e.preventDefault(); setPrefs((p) => ({ ...p, table: !p.table })); }
      else if (e.code === "Slash") { e.preventDefault(); setHelp(true); }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [openPanel, play, replay, stepGuided, closeInspector, setPrefs]);

  // ---------------- panel content ----------------
  const onMapSelect = useCallback((id: string) => { lastFocus.current = document.activeElement as HTMLElement; setSelected(id); setInspector(true); }, []);
  const day = sim.clockMinutes >= 48 * 60 ? "D+1" : sim.clockMinutes >= 24 * 60 ? "D" : "D-1";
  const viewAlert = (a: OperationalAlert) => { if (a.segmentIds[0]) onMapSelect(a.segmentIds[0]); };
  const panel = (id: PanelId): ReactNode => {
    switch (id) {
      case "timeline": return (
        <div>
          <p className="gx-scn"><b>{scenarioDef.title}</b><br />{scenarioDef.description}</p>
          <details className="gx-more"><summary>Scenario assumptions</summary><ul className="gx-excl">{scenarioDef.assumptions.map((a) => <li key={a}>{a}</li>)}</ul></details>
          <p className="gx-clock-sub">Simulated gas-day clock, now on {day}. Gas day D runs 9:00 a.m. to 9:00 a.m. CCT.</p>
          {cursor < scenario.length && <p className="gx-next">Guided scenario, next: {scenario[cursor].label}</p>}
          <ol className="gx-steps">
            {JOURNEY.map((j) => (
              <li key={j.step} className={j.step < sim.step ? "done" : j.step === sim.step ? "now" : ""} aria-current={j.step === sim.step ? "step" : undefined}>
                <span className="n">{j.step}</span><span><b>{j.title}</b><small>{j.clock} · {j.actor}</small></span>
              </li>
            ))}
          </ol>
          <p className="gx-fine">Speed changes only the visualization and demo pace. Real gas moves at roughly walking-to-highway speeds and pipelines schedule a daily quantity; physical transit time is not modeled. Particles show scheduled flow, not tracked molecules.</p>
          {bp === "phone" && <><h3>Event log</h3><Log sim={sim} ui={uiLog} /></>}
        </div>
      );
      case "alerts": return <AlertsPanel items={items} onAck={ack} onView={viewAlert} />;
      case "trading": return <TradingDesk sim={sim} act={act} />;
      case "scheduling": return <SchedulingDesk sim={sim} act={act} evaluations={evaluations} selectedRoute={selectedRoute} setSelectedRoute={setSelectedRoute} />;
      case "results": return <Results sim={sim} assumptions={assumptions} onApply={(a) => { setAssumptions(a); reset(a); }} />;
      case "ask": return <IQAsk context={simContext(sim)} onStateChange={(s) => setAskBusy(s === "thinking")} />;
    }
  };
  const badgeOf = (id: PanelId) => (id === "alerts" ? unacked : 0);

  // ---------------- command bar ----------------
  const full = bp === "xl" || bp === "wide", mid = full || bp === "laptop";
  const toggleLayer = (k: keyof Prefs["layers"]) => setPrefs((p) => ({ ...p, layers: { ...p.layers, [k]: !p.layers[k] } }));
  const layerChecks = (Object.keys(prefs.layers) as (keyof Prefs["layers"])[]).map((k) => (
    <label key={k} className="gx-check"><input type="checkbox" checked={prefs.layers[k]} onChange={() => toggleLayer(k)} /> {k}</label>
  ));
  const scenarioSel = (
    <label className="gx-sel"><span className="gx-sr">Scenario</span>
      <select value={scenarioId} onChange={(e) => changeScenario(e.target.value)} aria-label="Scenario">{SCENARIOS.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}</select>
    </label>
  );
  const speedGroup = (
    <div className="gx-speed" role="radiogroup" aria-label="Animation speed (not transport time)">
      {SPEEDS.map((s) => <button key={s} role="radio" aria-checked={prefs.speed === s} className={`gx-pill ${prefs.speed === s ? "on" : ""}`} onClick={() => setPrefs((p) => ({ ...p, speed: s }))}>{s}×</button>)}
      <button className={`gx-pill ${prefs.animate ? "on" : ""}`} aria-pressed={prefs.animate} onClick={() => setPrefs((p) => ({ ...p, animate: !p.animate }))}>{prefs.animate ? "Flow on" : "Flow paused"}</button>
    </div>
  );
  const viewToggle = (
    <div className="gx-seg2" role="group" aria-label="Map view">
      <button className={`gx-pill ${prefs.view === "gis" ? "on" : ""}`} aria-pressed={prefs.view === "gis"} onClick={() => setPrefs((p) => ({ ...p, view: "gis" }))}>GIS view</button>
      <button className={`gx-pill ${prefs.view === "network" ? "on" : ""}`} aria-pressed={prefs.view === "network"} onClick={() => setPrefs((p) => ({ ...p, view: "network" }))}>Operational network</button>
    </div>
  );
  const links = (
    <>
      <a className="gx-link" href="#/">Home</a>
      <a className="gx-link" href="#/chat">Expert Chat</a>
      <a className="gx-link" href="#/workforce">AI Workforce</a>
      <a className="gx-link" href="#/studio">Studio</a>
      <a className="gx-link" href="#/how-it-works">How it works</a>
      <a className="gx-link" href="#/resources">Resources</a>
      <a className="gx-link" href="#/challenge">Power Challenge</a>
    </>
  );
  const moreMenu = (
    <Popover label="More" buttonLabel="More ⋯" align="right">
      {!mid && <div className="gx-pop-row">{scenarioSel}</div>}
      {bp === "phone" && <div className="gx-pop-row"><button className="gx-btn" onClick={stepGuided} disabled={playing || cursor >= scenario.length}>Step ›</button><button className="gx-btn" onClick={replay}>↻ Replay</button></div>}
      {!full && <div className="gx-pop-row">{viewToggle}</div>}
      {!roomy && <div className="gx-pop-row">{speedGroup}</div>}
      {!roomy && <div className="gx-pop-row" role="group" aria-label="Layers">{layerChecks}</div>}
      <div className="gx-pop-links">{links}</div>
      <div className="gx-pop-row">
        <button className="gx-btn" onClick={() => reset()}>Reset simulation</button>
        <button className="gx-btn" onClick={() => { clearPrefs(); setPrefsRaw(defaultPrefs()); setOverlay(null); }}>Reset layout</button>
        <button className="gx-btn" onClick={() => setHelp(true)}>Keyboard shortcuts</button>
      </div>
    </Popover>
  );
  const ended = cursor >= scenario.length && !playing; // the guided day is over: Replay becomes the primary action
  const playBtn = ended
    ? <button className="gx-btn primary" onClick={replay}>↻ Replay</button>
    : <button className="gx-btn primary" onClick={play} aria-pressed={playing}>{playing ? "❚❚ Pause" : cursor ? "▶ Resume" : "▶ Play"}</button>;

  const dockOpenLeft = leftEff, dockOpenRight = rightEff;

  return (
    <div className="gx" data-bp={bp} data-left={dockOpenLeft ? "open" : "rail"} data-right={dockOpenRight ? "open" : "rail"}>
      <a className="gx-skip" href="#gx-main" onClick={(e) => { e.preventDefault(); document.querySelector<HTMLElement>("[data-region='map']")?.focus(); }}>Skip to the map</a>
      <header className="gx-top" data-region="bar" tabIndex={-1}>
        <a className="gx-brand" href="#/" aria-label="EnergyIQ home"><span className="gx-word">Energy<b>IQ</b></span>{bp === "xl" && <small>Gas Operations</small>}</a>
        <IQOrb size={32} state={orbState} onClick={() => openPanel("ask", false)} label={`IQ companion, ${orbState}. Open Ask an expert`} />
        <div className="gx-clockbar"><span className="gx-clock-time" aria-label={`Simulated clock ${clock} CCT`}>{clock}<small> CCT</small></span><small>simulated</small></div>
        {mid && scenarioSel}
        <div className="gx-transport" role="group" aria-label="Scenario controls">
          {playBtn}
          {bp !== "phone" && <><button className="gx-btn" onClick={stepGuided} disabled={playing || cursor >= scenario.length}>Step ›</button>
            {!ended && <button className="gx-btn" onClick={replay}>↻ Replay</button>}</>}
        </div>
        {roomy && speedGroup}
        {full && viewToggle}
        {roomy && <Popover label="Layers" buttonLabel="Layers"><div className="gx-pop-row" role="group" aria-label="Layers">{layerChecks}</div></Popover>}
        <span className="gx-badge" title="All operational quantities, prices and contracts are hypothetical. Not connected to any utility or pipeline system. No real trades or nominations.">HYPOTHETICAL SIMULATION</span>
        <span className="gx-grow" />
        {moreMenu}
      </header>
      {bp === "phone" && <div className="gx-strip" role="note">HYPOTHETICAL SIMULATION · No real trades or nominations</div>}

      <div className="gx-body" id="gx-main">
        {/* ---------- left dock ---------- */}
        {bp !== "phone" && (
          <aside className="gx-dock left" aria-label="Timeline and alerts" data-region="left" tabIndex={-1}>
            {(dockOpenLeft && desktop) ? (
              <>
                <div className="gx-dockhead"><span>Gas day</span><button className="gx-x" aria-label="Collapse left dock" onClick={() => setPrefs((p) => ({ ...p, leftDock: false }))}>«</button></div>
                <div className="gx-docklist">
                  {(["timeline", "alerts"] as const).map((id) => (
                    <Accordion key={id} id={id} title={PANEL_TITLES[id]} badge={badgeOf(id)} open={id === "timeline" ? timelineOpen : alertsOpen}
                      onToggle={() => setPrefs((p) => ({ ...p, sections: { ...p.sections, [id]: !p.sections[id] } }))}>{panel(id)}</Accordion>
                  ))}
                </div>
              </>
            ) : <Rail panels={["timeline", "alerts"]} badge={badgeOf} active={overlay} onPick={(id) => openPanel(id, false)} expand={desktop ? () => setPrefs((p) => ({ ...p, leftDock: true, ...(bp === "laptop" ? { rightDock: false } : {}) })) : undefined} side="left" />}
          </aside>
        )}

        {/* ---------- map ---------- */}
        <main className={`gx-center ${bp === "phone" && overlay ? "sheet-open" : ""}`}>
          <Kpis sim={sim} summary={summary} />
          <div className="gx-mapwrap" data-region="map" tabIndex={-1} aria-label="Map and table region">
            {critical.length > 0 && (
              <div className="gx-critical gx-fx-chip-in" role="group" aria-label="Critical alert">
                <span className="sev"><span aria-hidden="true">{SEVERITY.critical.icon}</span> Critical</span>
                <span className="tt">{critical[0].alert.title}{critical.length > 1 ? ` (+${critical.length - 1} more)` : ""}</span>
                {critical[0].alert.segmentIds[0] && <button className="gx-btn small" onClick={() => viewAlert(critical[0].alert)}>View segment</button>}
                <button className="gx-btn small primary" onClick={() => ack(critical[0].alert.id)}>Acknowledge</button>
                {pausedByCritical && <button className="gx-btn small" onClick={resume}>Acknowledge all and resume</button>}
                {pausedByCritical && <span className="gx-paused">Guided play paused on a critical alert.</span>}
              </div>
            )}
            <div className="gx-mapstrip">
              <span className="gx-honest" role="note">Animated particles show scheduled flow, not tracked molecules.</span>
              <button className={`gx-pill ${prefs.table ? "on" : ""}`} aria-pressed={prefs.table} onClick={() => setPrefs((p) => ({ ...p, table: !p.table }))}>Table view</button>
              <details className="gx-mapnotes"><summary>Map sources and assumptions</summary>
                <p>[CONTEXT] Base map: US Census state boundaries (us-atlas, public domain). [HYPOTHETICAL] Pipeline names, routes, capacities, rights, suppliers and prices are illustrative, not real pipeline data. Animation speed is not physical transport time.</p>
              </details>
            </div>
            <div className="gx-mapbody">
              {prefs.table ? <SegmentsTable sim={sim} evaluations={evaluations} onInspect={onMapSelect} selected={selected} /> : (
                <ControlMap sim={sim} view={prefs.view} setView={(v) => setPrefs((p) => ({ ...p, view: v }))} layers={prefs.layers}
                  setLayers={(fn) => setPrefs((p) => ({ ...p, layers: fn(p.layers) }))} speed={prefs.speed} animate={prefs.animate}
                  selected={selected} onSelect={onMapSelect} evaluations={evaluations} selectedRoute={selectedRoute} flows={summary.segmentFlows}
                  fallback={<MapView sim={sim} view={prefs.view} layers={prefs.layers} speed={prefs.speed} animate={prefs.animate} selected={selected}
                    onSelect={onMapSelect} evaluations={evaluations} selectedRoute={selectedRoute} flows={summary.segmentFlows} />} />
              )}
              {fx > 0 && <div key={fx} className="gx-fx-vignette" aria-hidden="true" />}
              {inspector && selected && <Inspector sim={sim} id={selected} flows={summary.segmentFlows} onClose={closeInspector} />}
              <Toasts toasts={toasts} dismiss={(id) => setToasts((t) => t.filter((x) => x.id !== id))}
                view={(id) => { setToasts((t) => t.filter((x) => x.id !== id)); const a = alerts.find((x) => x.id === id); if (a?.segmentIds[0]) onMapSelect(a.segmentIds[0]); else openPanel("alerts", false); }} />
            </div>
          </div>
          {error && <div className="gx-error" role="alert">{error}</div>}
          {bp !== "phone" && <EventBar sim={sim} ui={uiLog} open={prefs.logOpen} toggle={() => setPrefs((p) => ({ ...p, logOpen: !p.logOpen }))} />}
          {bp === "phone" && overlay && (
            <section className={`gx-sheet ${sheetFull ? "full" : ""}`} role={sheetFull ? "dialog" : "region"} aria-modal={sheetFull || undefined} aria-label={PANEL_TITLES[overlay]} data-region="sheet" tabIndex={-1}>
              <div className="gx-sheethead"><h2>{PANEL_TITLES[overlay]}</h2>
                <button className="gx-btn small" onClick={() => setSheetFull((f) => !f)} aria-pressed={sheetFull}>{sheetFull ? "Half" : "Full"}</button>
                <button className="gx-btn small" onClick={() => { setOverlay(null); setSheetFull(false); }}>Close</button></div>
              <div className="gx-sheetbody">{panel(overlay)}</div>
            </section>
          )}
        </main>

        {/* ---------- right dock ---------- */}
        {bp !== "phone" && (
          <aside className="gx-dock right" aria-label="Desks and results" data-region="right" tabIndex={-1}>
            {(dockOpenRight && desktop) ? (
              <>
                <div className="gx-dockhead"><span>Desks</span><button className="gx-x" aria-label="Collapse right dock" onClick={() => setPrefs((p) => ({ ...p, rightDock: false }))}>»</button></div>
                <div className="gx-docklist">
                  {RIGHT_PANELS.map((id) => (
                    <Accordion key={id} id={id} title={PANEL_TITLES[id]} badge={0} open={rightPanelEff === id}
                      onToggle={() => { setAuto(null); setPrefs((p) => ({ ...p, right: (auto && playing ? auto.right : p.right) === id ? null : id })); }}>{panel(id)}</Accordion>
                  ))}
                </div>
              </>
            ) : <Rail panels={RIGHT_PANELS} badge={badgeOf} active={overlay} onPick={(id) => openPanel(id, false)} expand={desktop ? () => setPrefs((p) => ({ ...p, rightDock: true, ...(bp === "laptop" ? { leftDock: false } : {}) })) : undefined} side="right" />}
          </aside>
        )}

        {/* tablet: non-modal overlay drawers (no scrim) */}
        {bp === "tablet" && overlay && (
          <section className={`gx-drawer ${isRightPanel(overlay) ? "right" : "left"}`} aria-label={PANEL_TITLES[overlay]} data-region="drawer" tabIndex={-1}>
            <div className="gx-sheethead"><h2>{PANEL_TITLES[overlay]}</h2><button className="gx-btn small" onClick={() => setOverlay(null)}>Close</button></div>
            <div className="gx-sheetbody">{panel(overlay)}</div>
          </section>
        )}
      </div>

      {bp === "phone" && (
        <nav className="gx-tabbar" aria-label="Panels">
          {PANEL_ORDER.map((id) => (
            <button key={id} aria-pressed={overlay === id} className={overlay === id ? "on" : ""} onClick={() => openPanel(id)}>
              <span aria-hidden="true">{RAIL_ICON[id]}</span><span className="lb">{PANEL_TITLES[id].replace("Ask an expert", "Ask")}</span>
              {badgeOf(id) > 0 && <span className="gx-badge-n">{badgeOf(id)}<span className="gx-sr"> unacknowledged</span></span>}
            </button>
          ))}
        </nav>
      )}

      <div className="gx-sr" role="status" aria-live="polite" aria-atomic="true">{polite.t}{polite.n % 2 ? "​" : ""}</div>
      <div className="gx-sr" role="alert" aria-live="assertive" aria-atomic="true">{assertive.t}{assertive.n % 2 ? "​" : ""}</div>
      {help && <ShortcutsDialog onClose={() => setHelp(false)} enabled={prefs.shortcuts} setEnabled={(v) => setPrefs((p) => ({ ...p, shortcuts: v }))} />}
    </div>
  );
}

// ---------------- small components ----------------
function Accordion({ id, title, badge, open, onToggle, children }: { id: PanelId; title: string; badge: number; open: boolean; onToggle: () => void; children: ReactNode }) {
  return (
    <section className={`gx-acc ${open ? "open" : ""}`}>
      <h2 id={id === "alerts" ? "gx-alerts-head" : undefined} tabIndex={id === "alerts" ? -1 : undefined}>
        <button type="button" aria-expanded={open} aria-controls={`pn-${id}`} onClick={onToggle}>
          <span>{title}{badge > 0 && <span className="gx-badge-n">{badge}<span className="gx-sr"> unacknowledged</span></span>}</span><span aria-hidden="true">{open ? "▾" : "▸"}</span>
        </button>
      </h2>
      {open && <div id={`pn-${id}`} className="gx-accbody" role="region" aria-label={title}>{children}</div>}
    </section>
  );
}

function Rail({ panels, badge, active, onPick, expand, side }: { panels: PanelId[]; badge: (id: PanelId) => number; active: PanelId | null; onPick: (id: PanelId) => void; expand?: () => void; side: "left" | "right" }) {
  return (
    <div className="gx-rail-dock">
      {expand && <button type="button" className="gx-x" onClick={expand} aria-label={`Expand ${side} dock`}>{side === "left" ? "»" : "«"}</button>}
      {panels.map((id) => (
        <button key={id} type="button" className={`gx-railbtn ${active === id ? "on" : ""}`} aria-label={PANEL_TITLES[id]} aria-pressed={active === id} title={PANEL_TITLES[id]} onClick={() => onPick(id)}>
          <span aria-hidden="true">{RAIL_ICON[id]}</span>
          {badge(id) > 0 && <span className="gx-badge-n">{badge(id)}<span className="gx-sr"> unacknowledged</span></span>}
        </button>
      ))}
    </div>
  );
}

function Inspector({ sim, id, flows, onClose }: { sim: SimState; id: string; flows: Record<string, number>; onClose: () => void }) {
  const head = useRef<HTMLHeadingElement>(null);
  useEffect(() => { head.current?.focus(); }, [id]);
  const seg = sim.network.segments.find((s) => s.id === id);
  if (!seg) return null;
  return (
    <section className="gx-inspector" role="region" aria-labelledby="gx-insp-h">
      <div className="gx-sheethead"><h2 id="gx-insp-h" ref={head} tabIndex={-1}>{seg.name}</h2><button className="gx-btn small" onClick={onClose}>Close</button></div>
      <p className="gx-chipstat"><span className={`st ${seg.status}`}><span aria-hidden="true">{seg.status === "normal" ? "●" : seg.status === "outage" ? "✕" : "▲"}</span> {seg.status}</span> · Esc closes</p>
      <SegmentDetails sim={sim} id={id} flows={flows} />
    </section>
  );
}

function EventBar({ sim, ui, open, toggle }: { sim: SimState; ui: UiLog[]; open: boolean; toggle: () => void }) {
  const last = sim.log[sim.log.length - 1];
  return (
    <section className={`gx-log ${open ? "open" : ""}`} aria-label="Event log" data-region="log" tabIndex={-1}>
      <button type="button" className="gx-loghead" aria-expanded={open} onClick={toggle}>
        <b>Event log</b> <span className="n">{sim.log.length + ui.length}</span>
        {!open && last && <span className="last"><span className="clk">{last.clock}</span> {last.actor}: {last.message}</span>}
        <span aria-hidden="true">{open ? "▾" : "▴"}</span>
      </button>
      {open && <Log sim={sim} ui={ui} />}
    </section>
  );
}

/** Button with a small popover panel. Esc closes it and returns focus to the button; a click outside closes it. */
function Popover({ label, buttonLabel, align, children }: { label: string; buttonLabel: string; align?: "right"; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null), btn = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const f = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", f);
    return () => document.removeEventListener("pointerdown", f);
  }, [open]);
  return (
    <div className="gx-pop" ref={root} onKeyDown={(e) => { if (e.key === "Escape" && open) { e.stopPropagation(); setOpen(false); btn.current?.focus(); } }}>
      <button ref={btn} type="button" className="gx-btn" aria-expanded={open} aria-haspopup="true" onClick={() => setOpen((o) => !o)}>{buttonLabel}</button>
      {open && <div className={`gx-pop-panel ${align ?? ""}`} role="group" aria-label={label}>{children}</div>}
    </div>
  );
}

function ShortcutsDialog({ onClose, enabled, setEnabled }: { onClose: () => void; enabled: boolean; setEnabled: (v: boolean) => void }) {
  const box = useRef<HTMLDivElement>(null), opener = useRef<HTMLElement | null>(document.activeElement as HTMLElement | null);
  useEffect(() => { box.current?.querySelector<HTMLElement>("button")?.focus(); const o = opener.current; return () => o?.focus(); }, []);
  const rows: [string, string][] = [
    ["Alt+1 … Alt+6", "Toggle Timeline, Alerts, Trading, Scheduling, Results, Ask an expert"], ["Alt+0", "Focus the map"], ["F6 / Shift+F6", "Cycle regions"],
    ["Alt+P", "Play or pause the guided scenario"], ["Alt+.", "Step"], ["Alt+R", "Replay"], ["Alt+T", "Toggle the segments table view"], ["Alt+/", "This dialog"],
    ["Esc", "Close the inspector, popover, drawer or this dialog"], ["Map focused", "Arrow keys pan, + and − zoom"],
  ];
  return (
    <div className="gx-modal" role="dialog" aria-modal="true" aria-labelledby="gx-help-h" ref={box}
      onKeyDown={(e) => { if (e.key === "Tab") { const f = box.current!.querySelectorAll<HTMLElement>("button,input"); const first = f[0], last = f[f.length - 1]; if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); } } }}>
      <div className="card">
        <h2 id="gx-help-h">Keyboard shortcuts</h2>
        <table className="gx-table"><caption className="gx-sr">Keyboard shortcuts</caption><thead><tr><th scope="col">Keys</th><th scope="col">Action</th></tr></thead>
          <tbody>{rows.map(([k, v]) => <tr key={k}><th scope="row"><kbd>{k}</kbd></th><td>{v}</td></tr>)}</tbody></table>
        <label className="gx-check"><input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} /> Shortcuts enabled</label>
        <div className="gx-actions"><button className="gx-btn primary" onClick={onClose}>Close</button></div>
      </div>
    </div>
  );
}

void fmt; void ({} as Bp);
