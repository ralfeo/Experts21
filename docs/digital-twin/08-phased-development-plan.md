# 8. Phased Development Plan

Every phase: development branch → build + tests → security review (where relevant) → deploy preview → **your approval** → merge to `main`.

| Phase | Scope | Lead agents | Exit criteria |
|---|---|---|---|
| **0. First deliverable (this)** | Team, docs, research, deterministic engine, animated prototype | orchestrator, product-manager, software-architect, network-simulation-engineer, gis-engineer | Your approval of direction and open questions (doc 11) |
| **1. Foundation** | App shell and navigation (8 sections), shared store with event log and replay, design tokens, landing page refocused on the gas journey, IQ companion everywhere | software-architect, frontend-engineer, creative-director, ux-ui-designer | All pages reachable; Lighthouse a11y ≥ 95; reduced motion; mobile |
| **2. GIS map v1** | MapLibre + deck.gl GIS view, base-map tiles, layers, segment panels, React Flow/SVG operational view, TripsLayer flow animation | gis-engineer, visualization-engineer | Parity with prototype + base map; 60 fps on mid-range laptop |
| **3. Simulator v2 + scenarios** | Cycle-aware scheduling queue (Timely/Evening/ID1-3 with ratable hours), priority classes (primary firm, secondary firm, IT) and bumping, backhaul netting, stranded-gas settlement and cash-out options, fuel retention, burn variance; scenario library (normal, maintenance, restriction, demand spike, price spike, extreme weather, replacement); Daily Performance dashboard | network-simulation-engineer, pipeline-transportation-specialist, gas-scheduler, natural-gas-trader, financial-analyst, qa-engineer, calculation-auditor | Each scenario has tests with independently verified numbers |
| **4. AI workforce** | Agents get structured state + a server-side `run_scenario`/`evaluate_route` tool (no AI arithmetic); animated avatars (Rive) with processing states; IQ contextual hints; AI Workforce page | ai-integration-engineer, visualization-engineer, creative-director | Evaluation set: ≥ 90% of answers cite engine numbers correctly |
| **5. Security, roles and console** | Authentication (viewer/analyst/admin), admin-only Technical Agent Console (view agent configs, run technical agents in read-only/advisory mode, approval queue), audit log, CSP | security-engineer, backend-engineer, ai-integration-engineer | Threat model done; server-side role checks tested; no secrets in client |
| **6. Live public data** | EIA and NOAA/NWS feeds (server-side, cached, labeled "live public") separate from hypothetical sim data | data-engineer, backend-engineer, energy-market-analyst, meteorologist | Freshness and source labels visible |
| **7. Hardening and release** | Accessibility audit, mobile/PWA, performance, documentation, academic deliverables pack | qa-engineer, devops-engineer, product-manager | Checklist (doc 09) complete; your release approval |

## SME review fixes already applied in Phase 0
- Gas-day clock bug at step 13 (D+1 09:00) fixed and tested.
- Evening cycle timing and backhaul simplification now disclosed in the UI and docs.
- Premium flagged as "not like-for-like" when there is a shortfall (auditor's flag).
