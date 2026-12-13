// Full-screen Florida coastal cityscape at dusk (inline SVG, no images). Windows light up in a CSS stagger, a heat haze
// drifts over the horizon and faint turquoise energy lines pulse along the streets. `finale` lights every window with a
// turquoise bloom. Decorative: aria-hidden. Reduced motion is handled in challenge.css (static, lit scene).
import type { CSSProperties } from "react";

const GROUND = 620;
const TOWERS = [
  { x: 90, w: 96, h: 300 }, { x: 214, w: 70, h: 215 }, { x: 330, w: 62, h: 150 }, { x: 560, w: 116, h: 390 },
  { x: 700, w: 80, h: 255 }, { x: 806, w: 104, h: 335 }, { x: 936, w: 70, h: 190 }, { x: 1040, w: 84, h: 245 },
];
const HOMES = [8, 410, 468, 1010, 1130].map((x, i) => ({ x, w: 52 + (i % 2) * 10, h: 38 + (i % 3) * 6 }));
const PALMS = [48, 300, 520, 884, 1100, 1176];
const STARS = Array.from({ length: 34 }, (_, i) => ({ x: (i * 193) % 1200, y: 14 + ((i * 71) % 230), r: i % 5 === 0 ? 1.7 : 1, d: (i % 7) * 0.5 }));
const hash = (n: number) => { const v = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return v - Math.floor(v); };

function Windows({ x, w, h, seed, finale }: { x: number; w: number; h: number; seed: number; finale: boolean }) {
  const cols = Math.max(1, Math.floor((w - 14) / 16)), rows = Math.max(1, Math.floor((h - 26) / 24));
  const out = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const k = seed * 1000 + r * 31 + c, hv = hash(k);
    const on = finale || hv > 0.22;
    const d = finale ? hv * 1.6 : 0.8 + (rows - r) * 0.16 + hv * 2.6; // lights climb the towers, bottom to top
    out.push(<rect key={k} className={`ch-w${on ? " on" : ""}`} x={x + 9 + c * 16 + ((w - 14 - cols * 16) / 2 | 0)} y={GROUND - h + 16 + r * 24} width="8" height="12" rx="1.5"
      style={{ "--d": `${d.toFixed(2)}s` } as CSSProperties} />);
  }
  return <>{out}</>;
}

function Palm({ x, s = 1 }: { x: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${GROUND}) scale(${s})`} className="ch-palm">
      <path d="M0 0 C4 -40 -4 -80 6 -118" stroke="#0a1a33" strokeWidth="5" fill="none" strokeLinecap="round" />
      <g transform="translate(6 -118)" fill="#0a1a33">
        {[-70, -35, 0, 35, 70].map((a) => <path key={a} transform={`rotate(${a - 90})`} d="M0 0 C22 -14 46 -8 62 12 C42 0 20 0 0 0Z" />)}
      </g>
    </g>
  );
}

export default function Cityscape({ finale = false }: { finale?: boolean }) {
  return (
    <svg className={`ch-city${finale ? " finale" : ""}`} viewBox="0 0 1200 700" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="chSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#050f21" /><stop offset=".55" stopColor="#0b2142" /><stop offset=".85" stopColor="#1b3b63" /><stop offset="1" stopColor="#3a4a63" />
        </linearGradient>
        <radialGradient id="chHorizon" cx=".5" cy="1" r=".7"><stop offset="0" stopColor="#fbbf24" stopOpacity=".28" /><stop offset="1" stopColor="#fbbf24" stopOpacity="0" /></radialGradient>
        <radialGradient id="chBloom" cx=".5" cy=".75" r=".7"><stop offset="0" stopColor="#5eead4" stopOpacity=".55" /><stop offset=".5" stopColor="#22d3ee" stopOpacity=".18" /><stop offset="1" stopColor="#22d3ee" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width="1200" height="700" fill="url(#chSky)" />
      <rect y="300" width="1200" height="400" fill="url(#chHorizon)" />
      {STARS.map((s, i) => <circle key={i} className="ch-star" cx={s.x} cy={s.y} r={s.r} fill="#cfe8ff" style={{ animationDelay: `${s.d}s` }} />)}
      {/* distant power plant: stacks, cooling tower, blinking turquoise beacons */}
      <g className="ch-plant" fill="#102a4a">
        <rect x="236" y="548" width="140" height="72" /><rect x="252" y="518" width="26" height="34" /><rect x="292" y="506" width="12" height="46" /><rect x="318" y="506" width="12" height="46" />
        <path d="M344 548 L350 510 Q362 500 374 510 L380 548Z" />
        <circle className="ch-beacon" cx="298" cy="504" r="2.4" fill="#2dd4bf" /><circle className="ch-beacon b2" cx="324" cy="504" r="2.4" fill="#2dd4bf" />
        <path className="ch-steam" d="M362 498 q8 -16 0 -30 q-8 -14 4 -30" fill="none" stroke="#8fb4dc" strokeOpacity=".35" strokeWidth="6" strokeLinecap="round" />
      </g>
      {/* towers and homes */}
      {TOWERS.map((t, i) => (
        <g key={i}>
          <rect x={t.x} y={GROUND - t.h} width={t.w} height={t.h} fill={i % 2 ? "#0c2140" : "#0a1c37"} />
          <rect x={t.x} y={GROUND - t.h} width={t.w} height="3" fill="#2dd4bf" opacity=".35" />
          <Windows x={t.x} w={t.w} h={t.h} seed={i + 1} finale={finale} />
        </g>
      ))}
      {HOMES.map((hm, i) => (
        <g key={i}>
          <rect x={hm.x} y={GROUND - hm.h} width={hm.w} height={hm.h} fill="#0b1f3d" />
          <path d={`M${hm.x - 5} ${GROUND - hm.h} L${hm.x + hm.w / 2} ${GROUND - hm.h - 22} L${hm.x + hm.w + 5} ${GROUND - hm.h}Z`} fill="#09182f" />
          <rect className="ch-w on" x={hm.x + 10} y={GROUND - hm.h + 10} width="9" height="12" rx="1.5" style={{ "--d": `${(1.6 + i * 0.5).toFixed(1)}s` } as CSSProperties} />
          <rect className="ch-w on" x={hm.x + hm.w - 20} y={GROUND - hm.h + 10} width="9" height="12" rx="1.5" style={{ "--d": `${(2.1 + i * 0.5).toFixed(1)}s` } as CSSProperties} />
        </g>
      ))}
      {PALMS.map((x, i) => <Palm key={x} x={x} s={0.8 + (i % 3) * 0.18} />)}
      {/* heat shimmer over the horizon */}
      <g className="ch-haze" fill="none" stroke="#fbbf24" strokeLinecap="round">
        <path d="M-40 560 q60 -10 120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0" strokeWidth="2" opacity=".14" />
        <path className="h2" d="M-80 585 q70 -12 140 0 t140 0 t140 0 t140 0 t140 0 t140 0 t140 0 t140 0 t140 0 t140 0" strokeWidth="2" opacity=".12" />
      </g>
      {/* ground, street and turquoise energy lines */}
      <rect y={GROUND} width="1200" height="80" fill="#07142a" />
      <rect y={GROUND} width="1200" height="2" fill="#2dd4bf" opacity=".35" />
      <g fill="none" stroke="#2dd4bf" strokeLinecap="round" strokeWidth="2">
        <path className="ch-line" d="M0 650 H1200" /><path className="ch-line l2" d="M0 678 H1200" />
        <path className="ch-line l3" d="M140 650 V430 M610 650 V270 M860 650 V300" strokeWidth="1.5" />
      </g>
      {finale && <rect className="ch-bloom" width="1200" height="700" fill="url(#chBloom)" />}
    </svg>
  );
}
