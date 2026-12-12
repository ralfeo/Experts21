# 7. Working Animated Pipeline Prototype and Test Results

**Route:** `/#/gas-ops` (lazy-loaded; the Expert Chat at `/` is unchanged apart from a header link).
**Code:** `web/src/sim/` (engine), `web/src/gasops/` (UI: `GasOps.tsx`, `geo.ts`, `gasops.css`).

## What it demonstrates (actual state changes)
| Requirement | Shown by |
|---|---|
| Purchase gas | Trading desk → Buy; KPIs: Purchased 100,000, Scheduled 0 ("transport NOT yet confirmed") |
| Schedule transport | Scheduling desk → route → Submit nomination → Pipeline: confirm; particles start on the primary route |
| Trigger a constraint | Trigger constraint / guided step 9: Peninsula Lateral turns amber, scheduled drops to 65,000, Shortfall tile turns amber |
| Activate a feasible alternative | Gulf Crossing glows green; infeasible routes list why; replacement purchase + Evening nomination restores 100,000; Gulf Crossing animates |
| Centralized state | Map, KPIs, desks, segment panel, results, event log and agent context all derive from one `SimState` |
| Finance | Day results: planned $350,000, total $376,250, premium $26,250, exclusions listed |
| Modifiable assumptions | Assumptions tab (requirement, prices, restricted capacity, alternative rights) |
| IQ and avatars | Animated IQ orb in the header; four animated expert avatars with a "thinking" state |

## Automated tests (all passing on 2026-12-12)
| Suite | Command | Result |
|---|---|---|
| Simulation engine | `node --test --experimental-strip-types tests/sim.test.mts` (part of `npm test`) | **12/12 pass** |
| Server functions (mock Anthropic API) | `npm test` | 11/11 pass (unchanged) |
| UI smoke test (Playwright, Chromium) | `npx vite preview --port 4173` then `node tests/gasops-smoke.cjs` | **20/20 checks pass** |

Engine tests cover: exact money; route feasibility and reasons; graph search vs route catalogue; distinct volumes; invalid actions rejected; constraint cut and blocking; full reference scenario numbers; determinism; user-modified assumptions with a resulting imbalance; total outage; replacement gas cannot use the wrong receipt route; the auditor's variant ($368,750).

UI checks cover: state outlines and 7 segments render; purchase doesn't schedule; nomination and confirmation; particles appear only when scheduled; constraint → 65,000 and 35,000 shortfall; alternative illuminates; infeasible route explains why; segment panel shows restriction; replacement → 100,000 delivered, $376,250; results $350,000 and $26,250; guided replay reaches the same result; network view; no horizontal overflow at 390 px; reduced-motion starts paused; no page errors.

## Screenshots
| | |
|---|---|
| ![Scheduled](screenshots/gasops-1-scheduled.png) | ![Constraint](screenshots/gasops-2-constraint.png) |
| ![Results](screenshots/gasops-3-results.png) | ![Mobile](screenshots/gasops-4-mobile.png) |

## Not tested yet
- "Ask an expert" with a live API key on a Netlify preview (needs a branch deploy and your approval; it uses the existing, already-tested chat functions).
- Screen-reader walkthrough (keyboard and ARIA are in place; a manual NVDA/VoiceOver pass is planned).
- Performance on low-end phones.
