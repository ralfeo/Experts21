// One-time "Add to Home Screen" hint for iPhone and iPad Safari (iOS has no install prompt). Dismissible; the dismissal is remembered.
import { useState } from "react";

const KEY = "eiq.a2hs.dismissed";
function shouldShow(): boolean {
  try {
    if (localStorage.getItem(KEY)) return false;
    const ua = navigator.userAgent;
    const ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const standalone = (navigator as unknown as { standalone?: boolean }).standalone === true || matchMedia("(display-mode: standalone)").matches;
    return ios && !standalone;
  } catch { return false; }
}

export default function IosInstallHint() {
  const [show, setShow] = useState(shouldShow);
  if (!show) return null;
  const dismiss = () => { try { localStorage.setItem(KEY, "1"); } catch { /* storage blocked: the hint may show again */ } setShow(false); };
  return (
    <div className="a2hs" role="note">
      <span>Install EnergyIQ: tap <b aria-label="Share">Share</b> then <b>Add to Home Screen</b>.</span>
      <button type="button" onClick={dismiss} aria-label="Dismiss install hint">Got it</button>
    </div>
  );
}
