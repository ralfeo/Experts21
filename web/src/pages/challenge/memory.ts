// Remembers whether the visitor has seen the Power Challenge intro. localStorage can throw (private mode, blocked storage),
// so every access is wrapped; a module variable keeps the answer for the rest of the session.
export const INTRO_KEY = "eiq.intro.v1";
export type IntroMark = "done" | "skipped";
let session: IntroMark | null = null;

export function readIntro(): IntroMark | null {
  try { const v = localStorage.getItem(INTRO_KEY); if (v === "done" || v === "skipped") return v; } catch { /* storage blocked */ }
  return session;
}
export function writeIntro(v: IntroMark) {
  session = v;
  try { localStorage.setItem(INTRO_KEY, v); } catch { /* storage blocked: remembered for this session only */ }
}
