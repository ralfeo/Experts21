// IQ orb and companion (SVG + CSS). Spec: docs/digital-twin/spec-visual-and-motion.md §4. Styles: ./motion.css.
import { useEffect, useId, useRef, useState } from "react";
import type { CSSProperties } from "react";
import "./motion.css";

export type OrbState = "idle" | "attentive" | "thinking" | "alert" | "celebrating";

export interface IQOrbProps { state?: OrbState; size?: number; onClick?: () => void; label?: string; className?: string }

const SPARKS = Array.from({ length: 8 }, (_, i) => {
  const a = (i / 8) * Math.PI * 2;
  return { sx: `${Math.round(Math.cos(a) * 26)}px`, sy: `${Math.round(Math.sin(a) * 26)}px` };
});

export function IQOrb({ state = "idle", size = 56, onClick, label, className }: IQOrbProps) {
  const id = useId().replace(/:/g, "");
  const aria = label ?? `IQ companion, ${state}`;
  const svg = (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={`g${id}`} cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#A5F3FC" /><stop offset=".55" stopColor="#0EA5B7" /><stop offset="1" stopColor="#0B2142" />
        </radialGradient>
      </defs>
      <g className="gxm-orb-tilt">
        <circle className="gxm-orb-core" cx="32" cy="32" r="18" fill={`url(#g${id})`} />
        <ellipse className="gxm-orb-shimmer" cx="26" cy="25" rx="6" ry="3.5" />
        <circle className="gxm-orb-ring" cx="32" cy="32" r="26" />
        <g className="gxm-orb-sats"><circle cx="32" cy="3" r="2" /><circle cx="57" cy="46" r="2" /><circle cx="7" cy="46" r="2" /></g>
        <g className="gxm-orb-sparks">
          {SPARKS.map((p, i) => <circle key={i} cx="32" cy="32" r="2" style={{ "--sx": p.sx, "--sy": p.sy } as CSSProperties} />)}
        </g>
      </g>
    </svg>
  );
  const orb = <span className={`gxm-orb${className ? ` ${className}` : ""}`} data-state={state} {...(onClick ? {} : { role: "img", "aria-label": aria })}>{svg}</span>;
  return onClick ? <button type="button" className="gxm-orb-btn" onClick={onClick} aria-label={aria}>{orb}</button> : orb;
}

const STATUS: Record<OrbState, string> = {
  idle: "IQ is ready", attentive: "IQ is listening", thinking: "IQ is thinking", alert: "IQ has an alert", celebrating: "Gas day closed with no shortfall",
};

export interface IQCompanionProps extends IQOrbProps { status?: string }

/** Orb plus a short status line. The line is a polite live region and announces only when the state (or status text) changes. */
export function IQCompanion({ status, state = "idle", ...orb }: IQCompanionProps) {
  const text = status ?? STATUS[state];
  const [announced, setAnnounced] = useState("");
  const first = useRef(true);
  const uid = useId();
  useEffect(() => {
    if (first.current) { first.current = false; return; } // no announcement on mount
    setAnnounced(text);
  }, [text]);
  return (
    <div className="gxm-companion">
      <IQOrb {...orb} state={state} />
      <span className="gxm-status" aria-hidden="true">{text}</span>
      <span id={uid} className="gxm-sr" role="status" aria-live="polite">{announced}</span>
    </div>
  );
}

export const ORB_STATES: OrbState[] = ["idle", "attentive", "thinking", "alert", "celebrating"];

/** Orb states side by side, for QA. */
export function OrbGallery() {
  return (
    <section className="gxm-gallery gx-root" aria-label="IQ orb gallery">
      <h3>IQ orb: 5 states</h3>
      <div className="gxm-gallery-row">
        {ORB_STATES.map((s) => <figure key={s} style={{ margin: 0, textAlign: "center" }}><IQOrb state={s} size={72} /><figcaption className="gxm-gallery-note">{s}</figcaption></figure>)}
      </div>
    </section>
  );
}
