import { StrictMode, Suspense, lazy, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import SiteNav, { ROUTES, type RouteId, routeFromHash } from "./pages/SiteNav";
import { PageTransition } from "./ui/PageTransition";
import IosInstallHint from "./ui/IosInstallHint";
import "./styles.css";
import "./pages/pages.css";

// Every page except the Expert Chat loads on demand so the chat bundle stays small.
const Landing = lazy(() => import("./pages/Landing"));
const GasOps = lazy(() => import("./gasops/GasOps"));
// The admin-only Technical Development Studio is a separate lazy chunk; the server enforces access.
const Studio = lazy(() => import("./studio/Studio"));
const HowItWorks = lazy(() => import("./pages/HowItWorks"));
const Resources = lazy(() => import("./pages/Resources"));
const Workforce = lazy(() => import("./pages/Workforce"));

function Page({ id }: { id: RouteId }) {
  switch (id) {
    case "landing": return <Landing />;
    case "chat": return <App />;
    case "gas-ops": return <GasOps />;
    case "workforce": return <Workforce />;
    case "studio": return <Studio />;
    case "how-it-works": return <HowItWorks />;
    case "resources": return <Resources />;
  }
}

function Root() {
  const [r, setR] = useState<RouteId>(() => routeFromHash(location.hash));
  const main = useRef<HTMLElement>(null);
  const first = useRef(true);
  useEffect(() => {
    const f = () => setR(routeFromHash(location.hash));
    addEventListener("hashchange", f);
    return () => removeEventListener("hashchange", f);
  }, []);
  // Route change: update the title and move focus to the page so keyboard and screen-reader users start at the top.
  useEffect(() => {
    document.title = `${ROUTES.find((x) => x.id === r)!.title} · EnergyIQ`;
    if (first.current) { first.current = false; return; }
    main.current?.focus({ preventScroll: true });
    main.current?.scrollTo({ top: 0 });
  }, [r]);

  const hero = r === "landing"; // the landing hero is styled by the landing page itself
  const own = r === "gas-ops"; // the control center's command bar carries the same links
  const fallback = <div className="gx-loading" role="status">Loading…</div>;
  const content = <PageTransition routeKey={r}><Suspense fallback={fallback}><Page id={r} /></Suspense></PageTransition>;
  if (hero || own) return <div className="site-shell">{<main ref={main} id="site-main" tabIndex={-1} className="site-main fill">{content}</main>}<IosInstallHint /></div>;
  return (
    <div className="site-shell">
      <SiteNav current={r} />
      <main ref={main} id="site-main" tabIndex={-1} className={`site-main ${r === "how-it-works" || r === "resources" || r === "workforce" ? "page" : r === "chat" ? "fill" : ""}`}>{content}</main>
      <IosInstallHint />
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<StrictMode><Root /></StrictMode>);

// PWA: register the service worker in production builds only (never in dev, so HMR is not cached).
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  addEventListener("load", () => { navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => { /* offline shell is optional */ }); });
}
