# 5. Pipeline Visualization Strategy

## What the map must show
Supply pools, receipt and delivery points, segments, interconnects, compressors, power plants, routes, capacity, scheduled quantities, prices and transport cost, constraints. **Every segment is clickable and keyboard reachable**, showing capacity, scheduled volume, available capacity, rights, status, cost and constraints. Zoom, pan and layer toggles. A **GIS view** and a simplified **operational network view**.

## Flow animation semantics
| Visual | Meaning |
|---|---|
| Teal glowing line + moving particles | Utility's **scheduled** flow on that segment; width and particle density scale with quantity |
| Base pipe width | Design capacity |
| Arrowhead | Allowed flow direction |
| Amber dashed + "⚠ RESTRICTED 65,000" | Restriction; particles slow and turn amber |
| Red dotted | Outage or a selected infeasible route |
| Green pulsing glow | Feasible alternative after an event |

Rules: a route animates only after purchase **and** schedule confirmation. Speed control (0.5×–4×), flow pause/resume and scenario replay are separate from the simulated gas-day clock. The UI states that animation speed is not physical transport time and that **particles are not tracked molecules**. `prefers-reduced-motion` starts with flow paused.

## Library evaluation
| Option | License | Strengths | Weaknesses | Netlify fit | Cost | Verdict |
|---|---|---|---|---|---|---|
| d3-geo + SVG (prototype) | ISC | Tiny, no keys, perfect hit-testing and a11y | No base-map tiles; slow beyond ~thousands of elements | Static, ideal | $0 | **Prototype** and operational view |
| MapLibre GL JS | BSD-3-Clause [CONTEXT] | Open fork of Mapbox GL v1; vector tiles; WebGL performance | Needs a tile source | Static + tiles | $0 + tiles | **Recommended GIS base** |
| deck.gl | MIT | PathLayer, TripsLayer (animated flow), great with MapLibre | Learning curve; WebGL a11y needs a parallel DOM | Static | $0 | **Recommended flow layer** |
| Mapbox GL JS v3 | Proprietary terms; token required | Polished styles | Billed per map load; ~50,000 free loads/month per third-party guides (verify) | Static + token | Usage-based | Only if approved |
| ArcGIS Maps SDK for JS | Esri terms; account required | Enterprise GIS, rich analysis | Account, usage-based basemaps; heavier | Static + key | Free tier then usage (verify) | Not needed for scope |
| React Flow (xyflow) | MIT | Great for node/edge schematics, interactions | Not geographic | Static | $0 | Option for operational view |
| Three.js / React Three Fiber | MIT | 3D landing scene, globe, depth | Heavy; not needed for 2D map | Static | $0 | Optional landing hero |
| Rive | Runtime MIT; editor has free and paid plans | State-machine avatars, tiny files | Separate design tool | Static | Editor plan (verify) | **Avatars and IQ orb** |
| Motion (Framer Motion) | MIT | Declarative React UI motion | UI only | Static | $0 | **UI transitions** |

Sources for pricing claims: Mapbox docs/pricing pages ([docs.mapbox.com pricing](https://docs.mapbox.com/accounts/guides/pricing/)) and third-party summaries; verify all prices before purchase. License labels for MapLibre/deck.gl/React Flow/Three.js/Motion are from their public repositories [CONTEXT]; d3-geo, topojson-client and us-atlas licenses were read from npm (ISC) [VERIFIED].

## Connected plugins and tools reviewed
| Tool available to Claude in this environment | Use for the digital twin |
|---|---|
| GIS Cloud connector (hosted GIS: maps, layers, features) | Could host layers, but requires the user's GIS Cloud account; not needed for a public static site. Not used. |
| `dataviz` skill | Chart standards for Daily Performance dashboards (Phase 3). |
| `21st` UI skill (21st.dev components) | Optional source of UI components for the landing page; check licenses per component. |
| Expo connector | Only if a native mobile app is wanted later; a PWA is recommended first. |
| Firecrawl / web search | Research of public sources (used for Phase 2). |
No paid GIS plugin is required for the recommended stack.

## Pipeline geometry
Real pipeline routes are not drawn in the prototype. Options for later: EIA's public U.S. energy mapping layers (check terms of use and attribution), or hand-drawn approximate corridors labeled "approximate". The prototype uses approximate waypoints and fictional segment names on real public geography.
