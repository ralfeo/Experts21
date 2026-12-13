// Landing page (#/): full-bleed canvas energy network, scroll storyboard (6 beats), team strip, IQ orb.
// Spec: docs/digital-twin/spec-visual-and-motion.md section 5. Particles illustrate scheduled flow, never molecules.
// One rAF loop; DPR-aware (cap 2); paused when the tab is hidden or the hero is off screen; <= 400 particles.
import { useEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode, RefObject } from "react";
import { AgentAvatar, AVATARS } from "../gasops/Avatars";
import type { AgentKey, AvatarState } from "../gasops/Avatars";
import { IQOrb } from "../gasops/IQCompanion";
import type { OrbState } from "../gasops/IQCompanion";
import { AnimatedNumber } from "../ui/AnimatedNumber";
import "../gasops/motion.css";
import "../ui/ui.css";
import "./landing.css";

/* ---------------- canvas scene ---------------- */
type P = [number, number];
interface Node { x: number; y: number; kind: "supply" | "comp" | "hub" | "plant" | "alt"; d: number }
interface Edge { a: number; b: number; bend: number; kind: "main" | "alt" | "choke" }
const NODES: Node[] = [
  { x: .08, y: .24, kind: "supply", d: 1 }, { x: .06, y: .52, kind: "supply", d: 1 }, { x: .10, y: .80, kind: "supply", d: 1 },
  { x: .30, y: .36, kind: "comp", d: 1.2 }, { x: .32, y: .70, kind: "comp", d: 1.2 },
  { x: .57, y: .50, kind: "hub", d: 1.4 }, { x: .86, y: .46, kind: "plant", d: 1.6 }, { x: .66, y: .84, kind: "alt", d: 1.4 },
];
const EDGES: Edge[] = [
  { a: 0, b: 3, bend: .05, kind: "main" }, { a: 1, b: 3, bend: -.04, kind: "main" }, { a: 2, b: 4, bend: .05, kind: "main" },
  { a: 3, b: 5, bend: -.07, kind: "main" }, { a: 4, b: 5, bend: .06, kind: "main" },
  { a: 5, b: 6, bend: -.04, kind: "choke" },
  { a: 4, b: 7, bend: .05, kind: "alt" }, { a: 7, b: 6, bend: .09, kind: "alt" },
];
const LOOP = 20; // seconds: 0-7 normal, 7-11 constraint (amber), 11-17 reroute (green), 17-20 settle
const PHASES: { at: number; orb: OrbState; text: string }[] = [
  { at: 0, orb: "idle", text: "Scheduled flow moves from supply to plant" },
  { at: 7, orb: "alert", text: "Constraint: a segment is restricted (hypothetical)" },
  { at: 9.5, orb: "thinking", text: "IQ evaluates alternative routes" },
  { at: 11, orb: "attentive", text: "Feasible reroute illuminated in green" },
  { at: 17, orb: "idle", text: "Flow restored; plant supplied" },
];
const phaseAt = (t: number) => { let k = 0; PHASES.forEach((p, i) => { if (t >= p.at) k = i; }); return k; };
const smooth = (x: number) => x * x * (3 - 2 * x);
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const COL = { teal: [45, 212, 191], amber: [251, 191, 36], green: [74, 222, 128] } as const;

interface Particle { e: number; t: number; v: number; w: number }

function useReducedMotion() {
  const [r, setR] = useState(() => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    if (typeof matchMedia !== "function") return;
    const m = matchMedia("(prefers-reduced-motion: reduce)"); const f = () => setR(m.matches);
    m.addEventListener("change", f); return () => m.removeEventListener("change", f);
  }, []);
  return r;
}

function HeroCanvas({ reduced, onPhase }: { reduced: boolean; onPhase: (i: number) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const phaseCb = useRef(onPhase); phaseCb.current = onPhase;
  useEffect(() => {
    const cv = ref.current; if (!cv) return;
    const ctx = cv.getContext("2d"); if (!ctx) return;
    let W = 0, H = 0, dpr = 1, pts: { a: P; c: P; b: P }[] = [], npos: P[] = [], parts: Particle[] = [];
    let raf = 0, last = 0, clock = 0, lastPhase = -1, visible = true, inView = true;
    const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
    const act = EDGES.map(() => 1); // per-edge activity 0..1 (smoothed)
    const dust = Array.from({ length: 70 }, (_, i) => ({ x: ((i * 97) % 100) / 100, y: ((i * 53) % 100) / 100, r: .5 + (i % 3) * .4, d: 1 + (i % 4) }));

    const layout = () => {
      const r = cv.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height);
      dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      const narrow = W < 640;
      // On narrow screens use the central band so the network stays legible behind the headline.
      const map = (n: { x: number; y: number }): P => narrow ? [n.x * W * .92 + W * .04, H * (.1 + n.y * .36)] : [n.x * W, n.y * H];
      npos = NODES.map(map);
      pts = EDGES.map(e => {
        const A = map(NODES[e.a]), B = map(NODES[e.b]);
        const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2, dx = B[0] - A[0], dy = B[1] - A[1];
        return { a: A, b: B, c: [mx - dy * e.bend * 2.2, my + dx * e.bend * 2.2] as P };
      });
      const total = narrow ? 140 : 380;
      const w = EDGES.map(e => e.kind === "choke" ? 3 : e.kind === "alt" ? 2.5 : 2);
      const ws = w.reduce((s, x) => s + x, 0);
      parts = [];
      EDGES.forEach((_, i) => { const n = Math.round(total * w[i] / ws); for (let k = 0; k < n; k++) parts.push({ e: i, t: (k + .5) / n, v: .05 + ((k * 37) % 10) / 400, w: 1 + (k % 3) * .35 }); });
    };
    const at = (i: number, t: number): P => {
      const { a, c, b } = pts[i], u = 1 - t;
      return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]];
    };

    const frame = (dt: number, time: number) => {
      const cyc = time % LOOP, ph = phaseAt(cyc);
      if (ph !== lastPhase) { lastPhase = ph; phaseCb.current(ph); }
      const cons = smooth(clamp((cyc - 7) / 1.2)) * (1 - smooth(clamp((cyc - 17) / 2.5)));
      const alt = smooth(clamp((cyc - 10.5) / 1.5)) * (1 - smooth(clamp((cyc - 17.5) / 2)));
      EDGES.forEach((e, i) => { act[i] = e.kind === "alt" ? alt : 1; });
      ptr.x += (ptr.tx - ptr.x) * Math.min(1, dt * 4); ptr.y += (ptr.ty - ptr.y) * Math.min(1, dt * 4);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      // layer 0: faint graticule + dust (depth 1-4)
      ctx.strokeStyle = "rgba(125,211,252,.045)"; ctx.lineWidth = 1; ctx.beginPath();
      const gx = -ptr.x * 6, gy = -ptr.y * 6;
      for (let x = (gx % 56); x < W; x += 56) { ctx.moveTo(x, 0); ctx.lineTo(x, H); }
      for (let y = (gy % 56); y < H; y += 56) { ctx.moveTo(0, y); ctx.lineTo(W, y); }
      ctx.stroke();
      for (const d of dust) {
        const tw = reduced ? .5 : .35 + .35 * Math.sin(time * .8 + d.x * 40);
        ctx.fillStyle = `rgba(165,243,252,${tw * .5})`;
        ctx.beginPath(); ctx.arc(d.x * W - ptr.x * d.d * 7, d.y * H - ptr.y * d.d * 7, d.r, 0, 6.283); ctx.fill();
      }
      // network layer (parallax by depth ~ 12px)
      ctx.save(); ctx.translate(-ptr.x * 12, -ptr.y * 9);
      ctx.lineCap = "round";
      EDGES.forEach((e, i) => {
        const { a, c, b } = pts[i];
        const isChoke = e.kind === "choke", isAlt = e.kind === "alt";
        const col = isChoke ? mix(COL.teal, COL.amber, cons) : isAlt ? COL.green : COL.teal;
        const base = isAlt ? .12 + .3 * act[i] : .22;
        // pipe tube
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(c[0], c[1], b[0], b[1]);
        ctx.strokeStyle = `rgba(54,89,127,${isAlt ? .35 : .75})`; ctx.lineWidth = isChoke ? 7 : 5; ctx.setLineDash(isChoke && cons > .5 ? [12, 7] : isAlt && alt < .05 ? [4, 8] : []); ctx.stroke();
        ctx.strokeStyle = `rgba(${col[0]},${col[1]},${col[2]},${base})`; ctx.lineWidth = isChoke ? 3 : 2; ctx.stroke(); ctx.setLineDash([]);
      });
      // particles: short trailing strokes, additive glow
      ctx.globalCompositeOperation = "lighter";
      for (const p of parts) {
        const e = EDGES[p.e], isChoke = e.kind === "choke", isAlt = e.kind === "alt";
        const a = act[p.e]; if (a < .02) continue;
        const speed = isChoke ? 1 - .65 * cons : 1;
        if (!reduced) { p.t += p.v * speed * dt * (isAlt ? 1.15 : 1); if (p.t > 1) p.t -= 1; }
        const col = isChoke ? mix(COL.teal, COL.amber, cons) : isAlt ? COL.green : COL.teal;
        const t0 = Math.max(0, p.t - .035 * speed - .01), h = at(p.e, p.t), tl = at(p.e, t0);
        const fade = Math.sin(Math.PI * p.t) * a;
        ctx.strokeStyle = `rgba(${col[0]},${col[1]},${col[2]},${.75 * fade})`; ctx.lineWidth = p.w * 1.6;
        ctx.beginPath(); ctx.moveTo(tl[0], tl[1]); ctx.lineTo(h[0], h[1]); ctx.stroke();
        ctx.fillStyle = `rgba(230,255,250,${.85 * fade})`; ctx.beginPath(); ctx.arc(h[0], h[1], p.w * .9, 0, 6.283); ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";
      // constraint ripple at the choke midpoint
      if (cons > 0 && !reduced) {
        const m = at(5, .5), k = ((cyc - 7.2) % 2.4) / 2.4;
        if (cyc > 7.2 && cyc < 17) { ctx.strokeStyle = `rgba(251,191,36,${.7 * (1 - k) * cons})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(m[0], m[1], 6 + 70 * k, 0, 6.283); ctx.stroke(); }
      }
      // nodes
      NODES.forEach((n, i) => {
        const [x, y] = npos[i];
        drawNode(ctx, n.kind, x, y, time, reduced, n.kind === "alt" ? alt : n.kind === "hub" ? cons : 0);
      });
      ctx.restore();
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; clock += dt;
      frame(dt, clock);
    };
    const start = () => { if (!raf && !reduced && visible && inView) { last = performance.now(); raf = requestAnimationFrame(loop); } };
    const stop = () => { if (raf) cancelAnimationFrame(raf); raf = 0; };
    layout();
    if (reduced) { clock = 3; frame(0, 3); } else { clock = 0; start(); }
    const onVis = () => { visible = !document.hidden; visible ? start() : stop(); };
    const ro = new ResizeObserver(() => { layout(); if (reduced) frame(0, 3); });
    ro.observe(cv);
    const io = new IntersectionObserver(es => { inView = es[0].isIntersecting; inView ? start() : stop(); });
    io.observe(cv);
    const onMove = (ev: PointerEvent) => { ptr.tx = (ev.clientX / innerWidth - .5) * 2; ptr.ty = (ev.clientY / innerHeight - .5) * 2; };
    document.addEventListener("visibilitychange", onVis);
    if (!reduced) addEventListener("pointermove", onMove, { passive: true });
    return () => { stop(); ro.disconnect(); io.disconnect(); document.removeEventListener("visibilitychange", onVis); removeEventListener("pointermove", onMove); };
  }, [reduced]);
  return <canvas ref={ref} className="ln-canvas" aria-hidden="true" />;
}

function mix(a: readonly number[], b: readonly number[], k: number): number[] { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k].map(Math.round); }

function drawNode(ctx: CanvasRenderingContext2D, kind: Node["kind"], x: number, y: number, t: number, reduced: boolean, st: number) {
  const br = reduced ? 1 : 1 + .04 * Math.sin(t * 2);
  ctx.save(); ctx.translate(x, y); ctx.scale(br, br);
  const halo = (c: string, r: number) => { const g = ctx.createRadialGradient(0, 0, 2, 0, 0, r); g.addColorStop(0, c); g.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.283); ctx.fill(); };
  ctx.lineWidth = 2; ctx.fillStyle = "#06142a";
  if (kind === "supply") { halo("rgba(34,211,238,.28)", 30); ctx.strokeStyle = "#22d3ee"; ctx.beginPath(); ctx.arc(0, 0, 11, 0, 6.283); ctx.fill(); ctx.stroke(); ctx.lineWidth = 1.6; ctx.beginPath(); for (const o of [-4, 0, 4]) { ctx.moveTo(-5, o); ctx.lineTo(5, o); } ctx.stroke(); }
  else if (kind === "comp") { halo("rgba(148,163,184,.2)", 26); ctx.strokeStyle = "#94a3b8"; ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(12, 0); ctx.lineTo(0, 12); ctx.lineTo(-12, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#94a3b8"; const a = reduced ? 0 : t * 1.6; ctx.beginPath(); ctx.arc(Math.cos(a) * 5, Math.sin(a) * 5, 2, 0, 6.283); ctx.fill(); }
  else if (kind === "hub") {
    const c = st > .3 ? "#fbbf24" : "#a78bfa"; halo(st > .3 ? "rgba(251,191,36,.32)" : "rgba(167,139,250,.28)", 32); ctx.strokeStyle = c;
    ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI / 3 * i + Math.PI / 6; ctx.lineTo(Math.cos(a) * 13, Math.sin(a) * 13); } ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (kind === "alt") { halo(`rgba(74,222,128,${.1 + .3 * st})`, 28); ctx.strokeStyle = `rgba(74,222,128,${.4 + .6 * st})`; ctx.beginPath(); ctx.arc(0, 0, 9, 0, 6.283); ctx.fill(); ctx.stroke(); }
  else {
    const g = reduced ? 1 : .75 + .25 * Math.sin(t * 2.4); halo(`rgba(251,191,36,${.38 * g})`, 62); ctx.strokeStyle = "#fbbf24";
    ctx.beginPath(); ctx.roundRect(-15, -15, 30, 30, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#fbbf24"; ctx.beginPath(); ctx.moveTo(2, -9); ctx.lineTo(-6, 2); ctx.lineTo(0, 2); ctx.lineTo(-2, 9); ctx.lineTo(6, -2); ctx.lineTo(0, -2); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

/* ---------------- storyboard ---------------- */
interface Beat { n: number; title: string; time: string; text: string; caption: string }
const BEATS: Beat[] = [
  { n: 1, title: "Gas is found", time: "Step 1", text: "It starts deep underground. Gas is pumped from wells and sold to power companies.", caption: "A gas field sends gas into the system." },
  { n: 2, title: "Gas joins the flow", time: "Step 2", text: "Small streams merge into bigger pipelines. Pumping stations keep it moving.", caption: "Two streams merge and the pipe widens." },
  { n: 3, title: "The long trip", time: "Step 3", text: "The gas travels across several states by pipeline to reach Florida. It's the highway behind your electric bill.", caption: "A long pipeline route across the Gulf Coast." },
  { n: 4, title: "A traffic jam", time: "Step 4", text: "A pipeline slows down, like a closed lane on a highway. The scheduling team spots it and works out how much gas is missing.", caption: "The restricted section turns amber and flow slows." },
  { n: 5, title: "A detour", time: "Step 5", text: "The AI team looks for another route with room, and checks that it can really carry the gas. The workable detour lights up green.", caption: "A workable detour is drawn in green." },
  { n: 6, title: "Lights stay on", time: "Step 6", text: "The plant gets its gas and turns it into electricity for your lights, your coffee maker and your air conditioning.", caption: "Plant supplied, in a hypothetical scenario." },
];

function BeatVisual({ n, on }: { n: number; on: boolean }) {
  const flow = <path className="ln-sv-flow" d="M20 90 C80 40 140 140 200 80 S280 60 300 70" />;
  return (
    <svg className="ln-sv" viewBox="0 0 320 150" role="img" aria-label={BEATS[n - 1].caption} data-on={on}>
      <defs><linearGradient id={`g${n}`} x1="0" x2="1"><stop offset="0" stopColor="#2dd4bf" /><stop offset="1" stopColor="#7dd3fc" /></linearGradient></defs>
      {n === 1 && <g>
        <circle className="ln-sv-ring" cx="60" cy="75" r="26" /><circle cx="60" cy="75" r="22" fill="#06142a" stroke="#22d3ee" strokeWidth="2" />
        {[-7, 0, 7].map((o, i) => <path key={i} className="ln-sv-wave" style={{ animationDelay: `${i * .25}s` }} d={`M48 ${75 + o} q6 -5 12 0 t12 0`} />)}
        <path className="ln-sv-flow" d="M86 75 C140 75 180 75 300 75" />
      </g>}
      {n === 2 && <g>
        <path className="ln-sv-pipe" d="M20 40 C90 40 100 75 150 75" /><path className="ln-sv-pipe" d="M20 115 C90 115 100 75 150 75" /><path className="ln-sv-pipe wide" d="M150 75 H300" />
        <path className="ln-sv-flow" d="M20 40 C90 40 100 75 150 75 H300" /><path className="ln-sv-flow" style={{ animationDelay: "-.5s" }} d="M20 115 C90 115 100 75 150 75 H300" />
        <g transform="translate(150 75)"><path d="M0 -14 L14 0 L0 14 L-14 0Z" fill="#06142a" stroke="#94a3b8" strokeWidth="2" /><circle className="ln-sv-spin" r="5" cx="0" cy="-0" /></g>
      </g>}
      {n === 3 && <g>
        <path className="ln-sv-pipe wide" d="M10 100 C70 40 130 130 200 70 S290 50 310 60" />{flow}
        {["TX", "LA", "MS", "AL", "FL"].map((s, i) => <text key={s} className="ln-sv-lbl" x={22 + i * 62} y={142}>{s}</text>)}
      </g>}
      {n === 4 && <g>
        <path className="ln-sv-pipe wide" d="M10 90 H300" /><path className="ln-sv-flow slow" d="M10 90 H110" />
        <path className="ln-sv-amber" d="M110 90 H210" /><path className="ln-sv-flow slow amber" d="M110 90 H210" /><path className="ln-sv-flow slow" d="M210 90 H300" />
        <circle className="ln-sv-ripple" cx="160" cy="90" r="30" /><circle cx="160" cy="90" r="9" fill="#06142a" stroke="#fbbf24" strokeWidth="2.5" />
        <rect className="ln-sv-chip" x="104" y="34" width="112" height="26" rx="13" /><text className="ln-sv-chip-t" x="160" y="51" textAnchor="middle">RESTRICTED</text>
      </g>}
      {n === 5 && <g>
        <path className="ln-sv-pipe wide" d="M10 70 H300" /><path className="ln-sv-amber" d="M110 70 H210" />
        <path className="ln-sv-green" d="M110 70 C130 120 190 120 210 70" />
        <path className="ln-sv-flow green" d="M110 70 C130 120 190 120 210 70" />
        {[[110, 70], [160, 107], [210, 70]].map(([x, y], i) => <circle key={i} className="ln-sv-pop" style={{ animationDelay: `${.2 + i * .25}s` }} cx={x} cy={y} r="7" />)}
        <text className="ln-sv-lbl" x="160" y="140" textAnchor="middle">alternative: feasible</text>
      </g>}
      {n === 6 && <g>
        <path className="ln-sv-pipe wide" d="M10 75 H220" /><path className="ln-sv-flow" d="M10 75 H220" />
        <g transform="translate(250 75)"><circle className="ln-sv-glow" r="34" /><rect x="-18" y="-18" width="36" height="36" rx="10" fill="#06142a" stroke="#fbbf24" strokeWidth="2.5" /><path d="M3 -11 L-7 3 L0 3 L-3 11 L7 -4 L0 -4Z" fill="#fbbf24" /></g>
      </g>}
    </svg>
  );
}

function Kpis({ on }: { on: boolean }) {
  return (
    <dl className="ln-kpis" aria-label="Illustrative KPIs, hypothetical scenario">
      <div><dt>Gas planned</dt><dd><AnimatedNumber value={on ? 412000 : 0} durationMs={1400} /> <small>units a day</small></dd></div>
      <div><dt>Gas missing</dt><dd><AnimatedNumber value={on ? 0 : 65000} durationMs={1400} /> <small>units a day</small></dd></div>
      <div><dt>Detour can carry up to</dt><dd><AnimatedNumber value={on ? 35000 : 0} durationMs={1400} /></dd></div>
    </dl>
  );
}

function useReveal<T extends HTMLElement>(): [RefObject<T | null>, boolean] {
  const ref = useRef<T>(null); const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    if (typeof IntersectionObserver === "undefined") { setOn(true); return; }
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { setOn(true); io.disconnect(); } }, { threshold: .3 });
    io.observe(el); return () => io.disconnect();
  }, []);
  return [ref, on];
}

function BeatRow({ beat, children }: { beat: Beat; children?: ReactNode }) {
  const [ref, on] = useReveal<HTMLLIElement>();
  return (
    <li ref={ref} className={`ln-beat${on ? " is-in" : ""}${beat.n % 2 ? "" : " flip"}`} data-beat={beat.n}>
      <div className="ln-beat-copy">
        <span className="ln-beat-n" aria-hidden="true">{String(beat.n).padStart(2, "0")}</span>
        <p className="ln-over">{beat.time}</p>
        <h3>{beat.title}</h3>
        <p>{beat.text}</p>
        {children}
      </div>
      <figure className="ln-beat-fig">
        <BeatVisual n={beat.n} on={on} />
        <figcaption>{beat.caption}</figcaption>
      </figure>
    </li>
  );
}

const TEAM: AgentKey[] = ["natural-gas-trader", "gas-scheduler", "pipeline-transportation-specialist", "financial-analyst", "commodity-risk-analyst", "meteorologist", "energy-market-analyst", "emt-director"];

function TeamMember({ k }: { k: AgentKey }) {
  const [st, setSt] = useState<AvatarState>("idle"); const m = AVATARS[k];
  return (
    <a className="ln-member" href="#/chat" onPointerEnter={() => setSt("listening")} onPointerLeave={() => setSt("idle")} onFocus={() => setSt("listening")} onBlur={() => setSt("idle")}>
      <AgentAvatar agent={k} state={st} size={64} />
      <strong>{m.name}</strong><span>{m.title}</span>
    </a>
  );
}

export function Landing() {
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState(0);
  const [teamRef, teamOn] = useReveal<HTMLElement>();
  const [playRef, playOn] = useReveal<HTMLElement>();
  const [endRef, endOn] = useReveal<HTMLDivElement>();
  const ph = PHASES[phase];
  return (
    <div className="ln">
      <header className="ln-hero">
        <HeroCanvas reduced={reduced} onPhase={setPhase} />
        <div className="ln-vignette" aria-hidden="true" />
        <div className="ln-hero-inner">
          <p className="ln-over ln-in" style={{ "--i": 0 } as CSSProperties}>ENERGYIQ | SEE HOW ENERGY WORKS</p>
          <h1 className="ln-h1 ln-in" style={{ "--i": 1 } as CSSProperties}>From Purchase<br />to <em>Power.</em></h1>
          <p className="ln-sub ln-in" style={{ "--i": 2 } as CSSProperties}>Every light you switch on, every cup of coffee and every cool room depends on natural gas that is bought, shipped hundreds of miles and turned into electricity at a power plant. EnergyIQ lets you watch that journey, and try running it yourself.</p>
          <div className="ln-cta ln-in" style={{ "--i": 3 } as CSSProperties}>
            <a className="ln-btn primary" href="#/challenge">Take the Power Challenge<span aria-hidden="true" style={{ marginLeft: 8 }}>&rarr;</span></a>
            <a className="ln-btn" href="#/gas-ops">Explore the Operations Center</a>
            <a className="ln-btn ghost" href="#/how-it-works">How it works</a>
          </div>
          <div className="ln-glass ln-in" style={{ "--i": 4 } as CSSProperties}>
            <span className="ln-dot" data-phase={phase} aria-hidden="true" />
            <span className="ln-glass-t">A hands-on simulation with hypothetical numbers.</span>
          </div>
        </div>
        <div className="ln-orb"><IQOrb state={reduced ? "idle" : ph.orb} size={64} label="IQ companion (decorative)" /></div>
        <p className="ln-chip">Moving dots show planned gas flow, not real gas. Speed is for show.</p>
        <a className="ln-scroll" href="#ln-story" onClick={e => { e.preventDefault(); document.getElementById("ln-story")?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" }); }} aria-label="Scroll to the story"><span aria-hidden="true" /></a>
      </header>

      <main>
        <section ref={playRef} className="ln-sec ln-playwrap" aria-labelledby="ln-play-h">
          <div className={`ln-play${playOn ? " is-in" : ""}`}>
            <p className="ln-over">Play the scenario</p>
            <h2 id="ln-play-h">Can You Keep Florida's Lights On?</h2>
            <p className="ln-lead">A heat wave hits. A pipeline slows. You decide what happens next. Four short questions, no jargon, and you'll see how the power behind your lights really works.</p>
            <p className="ln-play-meta">4 questions · About 60–90 seconds · No industry experience needed</p>
            <a className="ln-btn primary ln-play-btn" href="#/challenge">Start the Power Challenge<span aria-hidden="true"> →</span></a>
            <p className="ln-play-note">A hypothetical scenario for learning. Nothing is guaranteed.</p>
          </div>
        </section>

        <section id="ln-story" className="ln-sec" aria-labelledby="ln-story-h">
          <p className="ln-over">The journey</p>
          <h2 id="ln-story-h">From gas well to light switch</h2>
          <p className="ln-lead">Follow one day in a hypothetical scenario: gas is bought, shipped, hits a snag, and still reaches the power plant.</p>
          <ol className="ln-beats">
            {BEATS.map(b => (
              <BeatRow key={b.n} beat={b}>
                {b.n === 4 && <div className="ln-avs"><AgentAvatar agent="gas-scheduler" size={44} /><AgentAvatar agent="pipeline-transportation-specialist" size={44} /></div>}
                {b.n === 6 && <div ref={endRef}><Kpis on={endOn} /><p className="ln-kpi-note">Hypothetical numbers for learning.</p></div>}
              </BeatRow>
            ))}
          </ol>
        </section>

        <section ref={teamRef} className={`ln-sec ln-team${teamOn ? " is-in" : ""}`} aria-labelledby="ln-team-h">
          <p className="ln-over">Your AI Workforce</p>
          <h2 id="ln-team-h">A team of AI experts, ready to help</h2>
          <p className="ln-lead">Each one handles a real job: buying gas, planning delivery, watching the weather, checking costs. Ask them anything. They are AI characters, not real people, and they support human decisions.</p>
          <div className="ln-members">{TEAM.map(k => <TeamMember key={k} k={k} />)}</div>
          <div className="ln-cta center">
            <a className="ln-btn primary" href="#/workforce">Meet the AI Workforce</a>
            <a className="ln-btn" href="#/gas-ops">Explore the Operations Center</a>
            <a className="ln-btn ghost" href="#/chat">Chat with an expert</a>
          </div>
        </section>
      </main>

      <footer className="ln-foot">
        <p><strong>HYPOTHETICAL.</strong> The simulation, pipelines, capacities, rights and prices shown are hypothetical and for demonstration; no real trades, nominations or purchases occur.
          Animated particles illustrate scheduled flow, not tracked molecules. Animation speed is not physical transit time.</p>
        <nav aria-label="Footer"><a href="#/resources">Resources</a><a href="#/how-it-works">How it works</a><a href="#/chat">Expert chat</a><a href="#/workforce">AI Workforce</a><a href="#/challenge">Power Challenge</a></nav>
      </footer>
    </div>
  );
}
export default Landing;
