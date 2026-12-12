// Animated AI employee avatars (pure SVG + CSS). Illustrative AI agents, NOT real people or photos.
// Spec: docs/digital-twin/spec-visual-and-motion.md §4. Styles and reduced-motion rules: ./motion.css.
import type { CSSProperties, ReactElement } from "react";
import "./motion.css";
import { OrbGallery } from "./IQCompanion";

export type AgentKey =
  | "natural-gas-trader" | "gas-scheduler" | "pipeline-transportation-specialist" | "financial-analyst"
  | "commodity-risk-analyst" | "meteorologist" | "energy-market-analyst" | "emt-director";
export type AvatarState = "idle" | "listening" | "thinking" | "speaking";

export interface AvatarMeta { name: string; title: string; color: string; motif: string; delay: number }

export const AVATARS: Record<AgentKey, AvatarMeta> = {
  "natural-gas-trader": { name: "Marcus", title: "natural gas trader", color: "#FBBF24", motif: "rising chevron and candlesticks", delay: 0 },
  "gas-scheduler": { name: "Gabriel", title: "gas scheduler", color: "#22D3EE", motif: "clock face with hands", delay: -0.4 },
  "pipeline-transportation-specialist": { name: "Penelope", title: "pipeline transportation specialist", color: "#2DD4BF", motif: "pipe elbow with a flow dot", delay: -0.8 },
  "financial-analyst": { name: "Fiona", title: "financial analyst", color: "#4ADE80", motif: "coin and bar trio", delay: -1.2 },
  "commodity-risk-analyst": { name: "Raj", title: "commodity risk analyst", color: "#F87171", motif: "shield", delay: -1.6 },
  "meteorologist": { name: "Wes", title: "meteorologist", color: "#A78BFA", motif: "cloud and spiral", delay: -2.0 },
  "energy-market-analyst": { name: "Elena", title: "energy market analyst", color: "#7DD3FC", motif: "line chart wave", delay: -2.4 },
  "emt-director": { name: "Diane", title: "EM&T director", color: "#FDE68A", motif: "compass star", delay: -2.8 },
};

const MOTIFS: Record<AgentKey, ReactElement> = {
  "natural-gas-trader": (<g>
    <path d="M14 29 L24 19 L34 29" className="gxm-av-motif" />
    <path d="M16 35 L24 27 L32 35" className="gxm-av-motif" opacity=".6" />
    <path d="M17 17 V13 M17 25 V21" className="gxm-av-motif" strokeWidth="1.5" /></g>),
  "gas-scheduler": (<g>
    <circle cx="24" cy="24" r="10" className="gxm-av-motif" />
    <path d="M24 24 V17 M24 24 L29 27" className="gxm-av-motif" />
    <circle cx="24" cy="24" r="1.4" className="gxm-av-fill" /></g>),
  "pipeline-transportation-specialist": (<g>
    <path d="M13 31 H27 Q31 31 31 27 V15" className="gxm-av-motif" strokeWidth="5" opacity=".35" />
    <path d="M13 31 H27 Q31 31 31 27 V15" className="gxm-av-motif" />
    <circle cx="21" cy="31" r="2.6" className="gxm-av-fill" /></g>),
  "financial-analyst": (<g>
    <circle cx="24" cy="24" r="10" className="gxm-av-motif" />
    <path d="M19 29 V25 M24 29 V20 M29 29 V23" className="gxm-av-motif" strokeWidth="3" /></g>),
  "commodity-risk-analyst": (<g>
    <path d="M24 12 L34 16 V25 Q34 33 24 37 Q14 33 14 25 V16 Z" className="gxm-av-motif" />
    <path d="M24 17 V32" className="gxm-av-motif" opacity=".6" /></g>),
  "meteorologist": (<g>
    <path d="M15 31 Q11 31 11 27 Q11 23 16 23 Q17 17 23 17 Q29 17 30 22 Q35 22 35 27 Q35 31 31 31 Z" className="gxm-av-motif" />
    <path d="M26 33 a3 3 0 1 1 3 3 a5 5 0 1 1 -5 -5" className="gxm-av-motif" strokeWidth="1.5" /></g>),
  "energy-market-analyst": (<g>
    <path d="M12 30 L18 22 L24 27 L30 17 L36 23" className="gxm-av-motif" />
    <path d="M12 35 Q18 31 24 35 T36 35" className="gxm-av-motif" opacity=".55" strokeWidth="1.5" /></g>),
  "emt-director": (<g>
    <path d="M24 11 L27 21 L37 24 L27 27 L24 37 L21 27 L11 24 L21 21 Z" className="gxm-av-motif" />
    <circle cx="24" cy="24" r="1.8" className="gxm-av-fill" /></g>),
};

export interface AgentAvatarProps { agent: AgentKey; state?: AvatarState; size?: number; className?: string }

export function AgentAvatar({ agent, state = "idle", size = 48, className }: AgentAvatarProps) {
  const m = AVATARS[agent];
  const style = { "--gxm-color": m.color, "--gxm-delay": `${m.delay}s` } as CSSProperties;
  const eqH = Math.max(6, Math.round(size / 6));
  return (
    <span className={`gxm-avatar${className ? ` ${className}` : ""}`} data-state={state} data-agent={agent} style={style}
      role="img" aria-label={`${m.name}, ${m.title}, ${state}`}>
      <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
        <circle className="gxm-av-outer" cx="24" cy="24" r="22" />
        <g className="gxm-av-body">
          <circle className="gxm-av-ring" cx="24" cy="24" r="22" />
          <g className="gxm-av-motif-wrap" style={{ opacity: state === "thinking" ? 0.8 : 1 }}>{MOTIFS[agent]}</g>
        </g>
        <g className="gxm-av-dots">
          <circle cx="24" cy="1" r="2" /><circle cx="44.8" cy="36" r="2" /><circle cx="3.2" cy="36" r="2" />
        </g>
      </svg>
      <span className="gxm-av-eq" style={{ height: eqH }} aria-hidden="true"><i /><i /><i /><i /></span>
    </span>
  );
}

const STATES: AvatarState[] = ["idle", "listening", "thinking", "speaking"];

/** Shows all 8 avatars in all 4 states plus the 5 IQ orb states. For QA to mount. */
export function MotionGallery() {
  const keys = Object.keys(AVATARS) as AgentKey[];
  return (
    <section className="gxm-gallery gx-root" aria-label="Avatar motion gallery">
      <h3>Avatars: 8 agents x 4 states</h3>
      <p className="gxm-gallery-note">Illustrative AI agents, not real people. Under reduced motion, state is shown by static ring style and cues.</p>
      <table>
        <thead><tr><th scope="col">Agent</th>{STATES.map((s) => <th key={s} scope="col">{s}</th>)}</tr></thead>
        <tbody>
          {keys.map((k) => (
            <tr key={k}>
              <th scope="row">{AVATARS[k].name}<br />{AVATARS[k].title}</th>
              {STATES.map((s) => <td key={s}><AgentAvatar agent={k} state={s} /></td>)}
            </tr>
          ))}
        </tbody>
      </table>
      <OrbGallery />
    </section>
  );
}
