// Counts from the previous value to the new one with one requestAnimationFrame loop.
// Reduced motion: shows the final value immediately. Tabular numerals; aria-live is off (decorative count-up).
import { useEffect, useRef, useState } from "react";
import "./ui.css";

export interface AnimatedNumberProps { value: number; format?: (n: number) => string; durationMs?: number; className?: string }

const reduced = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

export function AnimatedNumber({ value, format, durationMs = 900, className }: AnimatedNumberProps) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  const cur = useRef(value);
  useEffect(() => {
    if (reduced() || durationMs <= 0 || cur.current === value) { cur.current = from.current = value; setShown(value); return; }
    const start = performance.now(), a = cur.current;
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / durationMs);
      const e = 1 - Math.pow(1 - p, 3);
      cur.current = a + (value - a) * e;
      setShown(cur.current);
      if (p < 1) raf = requestAnimationFrame(tick); else from.current = value;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, durationMs]);
  const text = format ? format(shown) : Math.round(shown).toLocaleString("en-US");
  return <span className={`ui-num${className ? ` ${className}` : ""}`} aria-live="off">{text}</span>;
}
export default AnimatedNumber;
