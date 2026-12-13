// Route transition: 320ms fade plus 8px rise, re-run whenever routeKey changes (remount via key).
// Reduced motion: opacity-only cross-fade, no transform (see ui.css).
import type { ReactNode } from "react";
import "./ui.css";

export function PageTransition({ routeKey, children }: { routeKey: string; children: ReactNode }) {
  return <div key={routeKey} className="ui-page">{children}</div>;
}
export default PageTransition;
