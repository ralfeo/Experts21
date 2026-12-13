// The four animated scenes (inline SVG + CSS). Each reacts to the participant's answer (`picked`). Decorative SVG is aria-hidden;
// the text next to it carries the meaning. Reduced motion: challenge.css makes every scene static (final state).
import { useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";
import { AnimatedNumber } from "../../ui/AnimatedNumber";
import type { Kind } from "./content";
import { challengeFigures } from "./figures";

const reduced = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
/** Flips to true shortly after mount (immediately under reduced motion) so CSS transitions and counters have a start state. */
function useAfter(ms: number) {
  const [on, setOn] = useState(false);
  useEffect(() => { if (reduced()) { setOn(true); return; } const t = setTimeout(() => setOn(true), ms); return () => clearTimeout(t); }, [ms]);
  return on;
}
const d = (s: number): CSSProperties => ({ "--d": `${s}s` } as CSSProperties);
const money = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
const num = (n: number) => Math.round(n).toLocaleString("en-US");

type SceneProps = { picked: Kind | null };

/* A row of small buildings with windows; `hot` makes the windows glow brighter. */
function Block({ x, w, h, base, seed, cols, rows }: { x: number; w: number; h: number; base: number; seed: number; cols: number; rows: number }) {
  const cells = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const on = (r * 7 + c * 3 + seed) % 5 !== 0;
    cells.push(<rect key={`${r}-${c}`} className={`ch-sw${on ? " on" : ""}`} style={d(0.3 + ((r * 5 + c * 3 + seed) % 9) * 0.14)} x={x + 8 + c * ((w - 16) / cols)} y={base - h + 12 + r * 20} width="7" height="10" rx="1.2" />);
  }
  return <g><rect x={x} y={base - h} width={w} height={h} fill="#0a1c37" stroke="#1f4068" strokeWidth="1" />{cells}</g>;
}

/* ---------- Q1: heat and demand ---------- */
export function SceneHeat({ picked }: SceneProps) {
  const hot = useAfter(250);
  const [temp, setTemp] = useState(72);
  useEffect(() => { if (hot) setTemp(98); }, [hot]);
  const answered = picked !== null;
  return (
    <div className={`ch-scene heat${hot ? " go" : ""}${answered ? " answered" : ""}`}>
      <svg viewBox="0 0 480 300" role="img" aria-label="A thermometer rising to 98 degrees Fahrenheit above a city whose windows and air conditioners glow brighter">
        <defs>
          <linearGradient id="chHeatSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0d2a52" /><stop offset="1" stopColor="#6b3d1f" /></linearGradient>
          <radialGradient id="chSun"><stop offset="0" stopColor="#fde68a" /><stop offset="1" stopColor="#fbbf24" stopOpacity="0" /></radialGradient>
        </defs>
        <rect width="480" height="300" rx="16" fill="url(#chHeatSky)" />
        <circle className="ch-sun-halo" cx="396" cy="62" r="62" fill="url(#chSun)" />
        <circle className="ch-sun" cx="396" cy="62" r="24" fill="#fde68a" />
        {/* thermometer */}
        <rect x="50" y="34" width="22" height="196" rx="11" fill="#06142a" stroke="#7dd3fc" strokeOpacity=".6" strokeWidth="2" />
        <circle cx="61" cy="246" r="24" fill="#06142a" stroke="#7dd3fc" strokeOpacity=".6" strokeWidth="2" />
        <circle cx="61" cy="246" r="17" fill="#fbbf24" />
        <rect className="ch-merc" x="56" y="40" width="10" height="200" rx="5" fill="#fbbf24" />
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M76 ${70 + i * 40} h8`} stroke="#a3b6d3" strokeWidth="2" />)}
        {/* city */}
        <Block x={130} w={74} h={120} base={262} seed={1} cols={5} rows={5} />
        <Block x={214} w={60} h={160} base={262} seed={2} cols={4} rows={7} />
        <Block x={284} w={86} h={100} base={262} seed={3} cols={6} rows={4} />
        <Block x={380} w={70} h={138} base={262} seed={4} cols={4} rows={6} />
        {/* AC units */}
        {[[200, 224], [270, 200], [366, 232], [118, 238]].map(([x, y], i) => (
          <g key={i} className="ch-ac" style={d(0.6 + i * 0.25)}><rect x={x - 9} y={y} width="18" height="12" rx="2" fill="#123156" stroke="#2dd4bf" strokeWidth="1.2" /><circle cx={x} cy={y + 6} r="3.4" fill="none" stroke="#2dd4bf" strokeWidth="1.2" /></g>
        ))}
        <rect y="262" width="480" height="38" fill="#07142a" />
        <path className="ch-line" d="M0 281 H480" stroke="#2dd4bf" strokeWidth="2" fill="none" />
      </svg>
      <div className="ch-hud ch-hud-temp" aria-hidden="true"><AnimatedNumber value={temp} durationMs={2200} /><span>°F</span></div>
      <ol className="ch-chain" aria-label="The chain: weather, electricity use, fuel demand">
        {["Weather", "Electricity use", "Fuel demand"].map((t, i) => <li key={t} className={answered ? "lit" : ""} style={d(i * 0.45)}>{t}</li>)}
      </ol>
    </div>
  );
}

/* ---------- Q2: fuel to power ---------- */
export function SceneFuel({ picked }: SceneProps) {
  const answered = picked !== null;
  const pipe = "M92 190 H240";
  return (
    <div className={`ch-scene fuel${answered ? " answered" : ""}`}>
      <svg viewBox="0 60 480 240" role="img" aria-label="Natural gas flows from a supply field along a pipeline to a power plant, then along power lines to homes that light up">
        <rect y="60" width="480" height="240" rx="16" fill="#0a1f3e" />
        <rect y="224" width="480" height="76" rx="0" fill="#07142a" />
        {/* supply field */}
        {[28, 52, 76].map((x, i) => <g key={x} transform={`translate(${x} ${i % 2 ? 196 : 202})`}><path d="M0 24 L6 0 L12 24Z" fill="none" stroke="#7dd3fc" strokeWidth="2" /><circle className="ch-well" cx="6" cy="-3" r="3" fill="#2dd4bf" style={d(i * 0.3)} /></g>)}
        <text x="22" y="262" className="ch-t">Supply field</text>
        {/* pipeline */}
        <path d={pipe} stroke="#36597f" strokeWidth="14" strokeLinecap="round" fill="none" />
        <path className="ch-flow fast" d={pipe} stroke="#2dd4bf" strokeWidth="5" strokeLinecap="round" fill="none" />
        <text x="118" y="170" className="ch-t">Pipeline</text>
        {/* plant */}
        <g className="ch-plantbox">
          <rect x="244" y="150" width="76" height="74" fill="#102a4a" stroke="#2dd4bf" strokeOpacity=".6" /><rect x="256" y="116" width="14" height="36" fill="#102a4a" /><rect x="286" y="104" width="14" height="48" fill="#102a4a" />
          <circle className="ch-beacon" cx="293" cy="100" r="3" fill="#2dd4bf" />
          {[0, 1, 2].map((i) => <rect key={i} className="ch-sw on glow" style={d(1.2 + i * 0.2)} x={256 + i * 20} y="176" width="10" height="14" rx="1.5" />)}
        </g>
        <text x="236" y="252" className="ch-t">Power plant</text>
        {/* power lines */}
        {[[330, 168], [374, 190], [418, 168]].map(([x, y]) => <path key={x} d={`M${x} ${y + 56} L${x + 6} ${y} L${x + 12} ${y + 56} M${x - 4} ${y + 12} H${x + 16}`} stroke="#7dd3fc" strokeWidth="2" fill="none" />)}
        <path className="ch-flow wire" d="M320 178 L336 168 C356 190 366 190 380 190 C398 190 408 170 424 168 L452 186" stroke="#7dd3fc" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        {/* homes */}
        {[[372, 206], [420, 200], [446, 212]].map(([x, y], i) => (
          <g key={x}><rect x={x} y={y} width="30" height="26" fill="#0e2a4d" /><path d={`M${x - 3} ${y} L${x + 15} ${y - 16} L${x + 33} ${y}Z`} fill="#0a1c37" /><rect className="ch-sw on glow home" style={d(2.4 + i * 0.35)} x={x + 9} y={y + 8} width="10" height="12" rx="1.5" /></g>
        ))}
        <text x="366" y="262" className="ch-t">Homes</text>
      </svg>
      <p className="ch-cap" aria-hidden="true">{answered ? "Interstate pipeline, scheduled a day ahead" : "Supply field → pipeline → plant → power lines → homes"}</p>
    </div>
  );
}

/* ---------- Q3: disruption ---------- */
export function SceneDisruption({ picked }: SceneProps) {
  const f = useMemo(challengeFigures, []);
  const narrow = typeof matchMedia === "function" && matchMedia("(max-width: 640px)").matches;
  const squeezed = useAfter(1100);
  const best = picked === "best", wrong = picked === "wrong", partial = picked === "partial";
  const main = "M70 140 H340";
  return (
    <div className={`ch-scene disrupt${squeezed ? " pinch" : ""}${best ? " reroute" : ""}${wrong ? " strand" : ""}${partial ? " cutback" : ""}`}>
      <svg viewBox={narrow ? "0 0 480 265" : "0 0 480 300"} role="img" aria-label="A gas pipeline narrows and turns amber at a constraint; on the best answer a green alternative route draws on and flow resumes to the power plant">
        <rect width="480" height="300" rx="16" fill="#0a1f3e" />
        <rect y="250" width="480" height="50" fill="#07142a" />
        <g transform="translate(24 108)">{[0, 20, 40].map((x, i) => <g key={x} transform={`translate(${x} ${i % 2 ? 6 : 12})`}><path d="M0 24 L6 0 L12 24Z" fill="none" stroke="#7dd3fc" strokeWidth="2" /></g>)}</g>
        <path className="ch-pipe" d={main} stroke="#36597f" strokeWidth="18" strokeLinecap="round" fill="none" />
        <path className="ch-flow main" d={main} stroke="#2dd4bf" strokeWidth="6" strokeLinecap="round" fill="none" />
        {/* the pinch: two wedges close in on the pipe */}
        <g className="ch-clamp"><path className="top" d="M180 112 L205 112 L216 134 L169 134Z" fill="#fbbf24" /><path className="bot" d="M180 168 L205 168 L216 146 L169 146Z" fill="#fbbf24" /></g>
        <circle className="ch-ripple" cx="192" cy="140" r="14" fill="none" stroke="#fbbf24" strokeWidth="2" />
        {/* stranded gas that cannot be delivered (wrong answer) */}
        <g className="ch-stranded">{[0, 1, 2, 3].map((i) => <circle key={i} cx={150 + (i % 2) * 11} cy={118 - Math.floor(i / 2) * 11} r="4.5" fill="#fca5a5" />)}<text x="94" y="96" className="ch-t red">Can't be delivered</text></g>
        {/* alternative route */}
        <path className="ch-alt" pathLength="1" d="M130 152 C150 250 330 250 350 152" stroke="#4ade80" strokeWidth="6" strokeLinecap="round" fill="none" />
        <path className="ch-flow alt" d="M130 152 C150 250 330 250 350 152" stroke="#bbf7d0" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        <text className="ch-alt-t ch-t green" x="190" y="244">Alternative route</text>
        {/* plant */}
        <g className="ch-plantbox"><rect x="360" y="104" width="86" height="92" fill="#102a4a" stroke="#2dd4bf" strokeOpacity=".6" /><rect x="372" y="72" width="14" height="34" fill="#102a4a" /><rect x="402" y="62" width="14" height="44" fill="#102a4a" />
          {[0, 1, 2].map((i) => <rect key={i} className="ch-sw on glow pl" x={374 + i * 22} y="130" width="11" height="16" rx="1.5" />)}</g>
        <text x="368" y="222" className="ch-t">Plant</text>
      </svg>
      <div className="ch-hud ch-hud-flow" role="group" aria-label="Scheduled gas">
        <span className="lab">Scheduled gas, MMBtu per day</span>
        <b><AnimatedNumber value={squeezed ? f.cut : f.planned} durationMs={1100} format={num} /></b>
        <span className="sub">{squeezed ? `down ${f.cutPct}% from ${num(f.planned)}` : "as planned"}</span>
      </div>
      <p className="ch-hypo">Hypothetical scenario</p>
    </div>
  );
}

/* ---------- Q4: cost vs reliability ---------- */
export function SceneCost({ picked }: SceneProps) {
  const f = useMemo(challengeFigures, []);
  const go = useAfter(300);
  const base = f.revisedCost;
  const wOrig = (f.originalCost / base) * 100, wMain = (f.originalCost / base) * 100;
  const calc = `${num(f.cut)} × $${f.primaryDelivered.toFixed(2)} + ${num(f.replacement)} × $${f.alternativeDelivered.toFixed(2)}`;
  return (
    <div className={`ch-scene cost${go ? " go" : ""}${picked ? " answered" : ""}`}>
      <div className="ch-bars" role="group" aria-label="Daily cost comparison, hypothetical scenario">
        <div className="ch-bar-row">
          <div className="lab"><b>Original plan</b><span>{num(f.planned)} × ${f.primaryDelivered.toFixed(2)}</span></div>
          <div className="track"><i className="fill teal" style={{ width: go ? `${wOrig}%` : "0%" }} /></div>
          <div className="val"><AnimatedNumber value={go ? f.originalCost : 0} durationMs={1400} format={money} /></div>
        </div>
        <div className="ch-bar-row">
          <div className="lab"><b>Revised plan</b><span>{calc}</span></div>
          <div className="track"><i className="fill teal" style={{ width: go ? `${wMain}%` : "0%" }} /><i className="fill amber" style={{ width: go ? `${100 - wMain}%` : "0%", left: `${wMain}%` }} /></div>
          <div className="val"><AnimatedNumber value={go ? f.revisedCost : 0} durationMs={1400} format={money} /></div>
        </div>
        <p className="ch-chip" style={d(1.5)}><span aria-hidden="true">▲ </span>+{money(f.premium)} additional modeled cost</p>
      </div>
      <p className="ch-hypo">Hypothetical scenario · per day · figures from the EnergyIQ simulation engine</p>
    </div>
  );
}
