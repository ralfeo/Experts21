// "Can You Keep Florida's Lights On?" Power Challenge: cinematic opening, four connected scenes, finish.
// Deterministic and offline: no API calls. Scene numbers come from the engine (challenge/figures.ts). Hypothetical scenario.
import { useCallback, useEffect, useRef, useState } from "react";
import { AgentAvatar } from "../gasops/Avatars";
import { IQOrb } from "../gasops/IQCompanion";
import type { OrbState } from "../gasops/IQCompanion";
import { AnimatedNumber } from "../ui/AnimatedNumber";
import "../gasops/motion.css";
import "../ui/ui.css";
import "./challenge.css";
import Cityscape from "./challenge/Cityscape";
import { SceneCost, SceneDisruption, SceneFuel, SceneHeat } from "./challenge/Scenes";
import { POINTS, SCENES, ratingFor } from "./challenge/content";
import type { Kind } from "./challenge/content";
import { writeIntro } from "./challenge/memory";
import type { IntroMark } from "./challenge/memory";

const OPS_HASH = "#/gas-ops?scenario=pipeline-constraint&autoplay=1";
const TAG: Record<Kind, { icon: string; label: string }> = {
  best: { icon: "✓", label: "Best answer" }, partial: { icon: "~", label: "Partly right" }, wrong: { icon: "✕", label: "Not quite" },
};
const AGENT_NAME = { meteorologist: "Wes", "pipeline-transportation-specialist": "Penelope", "gas-scheduler": "Gabriel", "financial-analyst": "Fiona" } as const;
const reduced = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

export interface ChallengeProps { onExit: (mark: IntroMark, hash: string) => void }

export default function Challenge({ onExit }: ChallengeProps) {
  const [step, setStep] = useState(0); // 0 opening, 1-4 scenes, 5 finish
  const [picks, setPicks] = useState<(number | null)[]>([null, null, null, null]);
  const [leaving, setLeaving] = useState(false);
  const [shown, setShown] = useState(0);
  const head = useRef<HTMLHeadingElement>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const run = useRef(0); // bumps on replay so scenes remount and replay their animation

  const scene = step >= 1 && step <= 4 ? SCENES[step - 1] : null;
  const pickedIdx = scene ? picks[step - 1] : null;
  const pickedKind: Kind | null = scene && pickedIdx !== null ? scene.answers[pickedIdx].kind : null;
  const score = picks.reduce<number>((t, p, i) => t + (p === null ? 0 : POINTS[SCENES[i].answers[p].kind]), 0);

  // New step: put focus on the heading so keyboard and screen-reader users start at the top of the scene.
  useEffect(() => { head.current?.focus({ preventScroll: true }); document.getElementById("site-main")?.scrollTo({ top: 0 }); window.scrollTo?.(0, 0); }, [step]);
  // Finishing counts as seeing the intro, so a reload goes straight to the landing page.
  useEffect(() => { if (step === 5) { writeIntro("done"); const t = setTimeout(() => setShown(score), reduced() ? 0 : 500); return () => clearTimeout(t); } setShown(0); }, [step, score]);

  const answer = (i: number) => {
    if (!scene || pickedIdx !== null) return;
    setPicks((p) => p.map((v, k) => (k === step - 1 ? i : v)));
    setTimeout(() => { feedback.current?.focus({ preventScroll: true }); feedback.current?.scrollIntoView({ block: "nearest", behavior: reduced() ? "auto" : "smooth" }); }, 30); // after the explanation renders
  };
  const leave = useCallback((mark: IntroMark, hash: string, cinematic = false) => {
    if (!cinematic || reduced()) { onExit(mark, hash); return; }
    setLeaving(true);
    setTimeout(() => onExit(mark, hash), 650);
  }, [onExit]);
  const replay = () => { run.current++; setPicks([null, null, null, null]); setStep(0); setLeaving(false); };

  const orb: OrbState = step === 5 ? "celebrating" : pickedKind === null ? "attentive" : pickedKind === "best" ? "celebrating" : pickedKind === "wrong" ? "alert" : "idle";

  return (
    <div className={`ch ch-step-${step}${leaving ? " is-leaving" : ""}`} data-step={step}>
      {(step === 0 || step === 5) && <div className="ch-bg"><Cityscape key={`c${run.current}${step}`} finale={step === 5} /></div>}
      {step >= 1 && step <= 4 && <div className="ch-bg plain" aria-hidden="true" />}

      {scene && (
        <header className="ch-top">
          <span className="ch-brand" aria-hidden="true">Energy<b>IQ</b></span>
          <div className="ch-prog">
            <span className="ch-prog-t">Scene {step} of 4</span>
            <span className="ch-dots" aria-hidden="true">{[1, 2, 3, 4].map((n) => <i key={n} className={n < step || (n === step && pickedKind) ? "done" : n === step ? "now" : ""} />)}</span>
          </div>
          <button type="button" className="ch-skip" onClick={() => leave("skipped", "#/")}>Skip</button>
        </header>
      )}

      {step === 0 && (
        <section className="ch-open" aria-labelledby="ch-h1">
          <p className="ch-kick ch-in" style={{ "--i": 0 } as React.CSSProperties}>ENERGYIQ PRESENTS</p>
          <h1 id="ch-h1" ref={head} tabIndex={-1} className="ch-in" style={{ "--i": 1 } as React.CSSProperties}>What does it take to keep the lights on?</h1>
          <p className="ch-lede ch-in" style={{ "--i": 2 } as React.CSSProperties}>You wake up. Turn on the lights. Make your coffee. Adjust the air conditioning. But behind every ordinary moment is an extraordinary network of decisions.</p>
          <div className="ch-actions ch-in" style={{ "--i": 3 } as React.CSSProperties}>
            <button type="button" className="ch-btn primary" onClick={() => setStep(1)}>Begin the Challenge</button>
            <button type="button" className="ch-btn ghost" onClick={() => leave("skipped", "#/")}>Skip Introduction — Explore EnergyIQ</button>
          </div>
          <p className="ch-fine ch-in" style={{ "--i": 4 } as React.CSSProperties}>Hypothetical scenario for learning.</p>
        </section>
      )}

      {scene && (
        <section className="ch-stage" key={`s${run.current}-${step}`} aria-labelledby="ch-q">
          <div className="ch-scene-wrap">
            {step === 1 && <SceneHeat picked={pickedKind} />}
            {step === 2 && <SceneFuel picked={pickedKind} />}
            {step === 3 && <SceneDisruption picked={pickedKind} />}
            {step === 4 && <SceneCost picked={pickedKind} />}
          </div>
          <div className="ch-qa">
            <p className="ch-kick small"><IQOrb state={orb} size={34} label="IQ companion" className="ch-orb" />{scene.title}</p>
            <h2 id="ch-q" ref={head} tabIndex={-1}>{scene.question}</h2>
            <div className="ch-answers" role="group" aria-labelledby="ch-q">
              {scene.answers.map((a, i) => {
                const locked = pickedIdx !== null, mine = pickedIdx === i;
                return (
                  <button key={i} type="button" className={`ch-ans${locked ? ` k-${a.kind}` : ""}${mine ? " mine" : ""}`} aria-pressed={mine} aria-disabled={locked || undefined}
                    onClick={() => answer(i)}>
                    <span className="ch-ltr" aria-hidden="true">{"ABC"[i]}</span>
                    <span className="ch-ans-body">
                      <span className="ch-ans-t">{a.text}</span>
                      {locked && <span className="ch-ans-why"><b className="ch-tag"><span aria-hidden="true">{TAG[a.kind].icon}</span> {TAG[a.kind].label} · +{POINTS[a.kind]}</b>{mine ? " (your answer) " : " "}{a.why}</span>}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="ch-feedback" ref={feedback} tabIndex={-1} aria-live="polite">
              {pickedKind && (
                <div className="ch-explain">
                  <p className="ch-result"><AgentAvatar agent={scene.agent} state="speaking" size={36} /><span><b>{TAG[pickedKind].label}.</b> {AGENT_NAME[scene.agent]} explains:</span></p>
                  <p>{scene.explain}</p>
                  <button type="button" className="ch-btn primary" onClick={() => setStep(step + 1)}>{step < 4 ? "Continue" : "See my result"}</button>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {step === 5 && (
        <section className="ch-finish" aria-labelledby="ch-f">
          <p className="ch-kick ch-in" style={{ "--i": 0 } as React.CSSProperties}>CHALLENGE COMPLETE</p>
          <h1 id="ch-f" ref={head} tabIndex={-1} className="ch-in" style={{ "--i": 1 } as React.CSSProperties}>
            <span className="ch-score"><AnimatedNumber value={shown} durationMs={1300} /></span><span className="ch-of"> / 100</span>
          </h1>
          <p className="ch-rating ch-in" style={{ "--i": 2 } as React.CSSProperties} role="status">{ratingFor(score)}</p>
          <p className="ch-lede ch-in" style={{ "--i": 3 } as React.CSSProperties}>You've just experienced some of the decisions energy professionals face every day. Now discover how technology and an AI workforce can help navigate those decisions.</p>
          <div className="ch-actions ch-in" style={{ "--i": 4 } as React.CSSProperties}>
            <button type="button" className="ch-btn primary" onClick={() => leave("done", "#/", true)}>Enter EnergyIQ</button>
            <button type="button" className="ch-btn ghost" onClick={() => leave("done", OPS_HASH)}>See this disruption in the Operations Center</button>
            <button type="button" className="ch-btn ghost" onClick={replay}>Replay</button>
          </div>
          <p className="ch-fine ch-in" style={{ "--i": 5 } as React.CSSProperties}>Hypothetical scenario for learning. Modeled figures, not a guarantee of any outcome.</p>
        </section>
      )}
    </div>
  );
}
