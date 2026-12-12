import { StrictMode, Suspense, lazy, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./styles.css";

// The Gas Operations prototype loads on demand so the Expert Chat bundle stays small.
const GasOps = lazy(() => import("./gasops/GasOps"));
const route = () => (location.hash.startsWith("#/gas-ops") ? "gas-ops" : "chat");

function Root() {
  const [r, setR] = useState(route());
  useEffect(() => { const f = () => setR(route()); addEventListener("hashchange", f); return () => removeEventListener("hashchange", f); }, []);
  return r === "gas-ops" ? <Suspense fallback={<div className="gx-loading">Loading Gas Operations…</div>}><GasOps /></Suspense> : <App />;
}

createRoot(document.getElementById("root")!).render(<StrictMode><Root /></StrictMode>);
