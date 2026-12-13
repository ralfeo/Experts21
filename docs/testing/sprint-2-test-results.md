# Sprint 2 final QA results

Tester: Tess (qa-engineer). Commit fc28d5e, branch claude/youthful-darwin-omz4l6. Date: 2026-12-13. No app code changed.
Evidence directory (screenshots, logs): /tmp/claude-0/s/175621659335/scratchpad/qa/

## Verdict
**One FAIL (CSP blocks WebAssembly on #/gas-ops).** Everything else passes. Fix is a one-token header change (see F1).

## Failures
| ID | Check | Status | Evidence |
|---|---|---|---|
| F1 | CSP from netlify.toml causes no violations on any route | **FAIL** on #/gas-ops | `netlify.toml:42` has `script-src 'self'` with no `'wasm-unsafe-eval'`. Chromium reports `script-src wasm-eval` violation and pageerror "WebAssembly.instantiate(): Compiling or instantiating WebAssembly module violates the following Content Security policy directive". Source: a WebAssembly call in the shared chunk `dist/assets/dist-Ba_2ZCjq.js` (deck.gl / loaders dependency). Both canvases still created (canvas=2) under swiftshader, so the map may degrade rather than fail; the affected feature is not identified. Suggested fix (devops/security): add `'wasm-unsafe-eval'` to `script-src` (does not allow JS `eval`), then rerun the CSP check. |

## All checks
| # | Check | Status | Evidence |
|---|---|---|---|
| 1 | `npm run build` | PASS | Typecheck and Vite build completed ("built in 1.18s"); chunk-size warning only (maplibre 1.1 MB, 309 KB gzip). |
| 2 | `npm test` (node:test) | PASS | 90 tests, 22 suites, 90 pass, 0 fail. Includes tests/sim.test.mts (reference scenario), tests/functions.test.mts, tests/isolation.test.mts, tests/studio.test.mts, tests/visual-components.test.mts. |
| 3 | `tests/gasops-smoke.cjs` against `vite preview` | PASS | All assertions passed, incl. reference scenario ($350,000 plan, 65,000 scheduled, 35,000 shortfall, $26,250 premium, $376,250 revised), alert ack, guided replay, 390 px overflow on 5 sheets and 4 pages, reduced motion, manifest, icons, SW, offline navigation, "no page errors". INFO: `data-engine` was "loading" at the time it was read (not asserted). |
| 4 | CSP check, adapted csp-test.cjs (added #/chat, port 4398) | PASS: `/`, `#/studio`, `#/how-it-works`, `#/resources`, `#/chat`. **FAIL: `#/gas-ops`** | See F1. Adapted script: scratchpad/qa/csp-test-adapted.cjs. WebGL available (swiftshader). |
| 5 | Playwright pass, 1440 px: every route, screenshots (DSF 1) | PASS | 6 routes; no console errors. Files `e2e-1440-*.png`. |
| 6 | Playwright pass, 390 px: every route, screenshots, no console errors, no horizontal overflow | PASS | 6 routes; scrollWidth minus clientWidth = 0 on all. Files `e2e-390-*.png`. |
| 7 | Guided play to the end on #/gas-ops | PASS | Clock reached D+1 at 4x; end state shows $376,250.00. Screenshot `e2e-1440-gasops-guided-end.png`. |
| 8 | Click a pipeline segment | PASS | `[data-seg="MAIN_S"]` click opens `.gx-inspector`. (Click is dispatched on the element, as in the existing smoke test, because the WebGL canvas can overlay it.) |
| 9 | Studio shows "Studio is not enabled on this deployment" without functions | PASS | Heading visible at 1440 and 390 px (source `web/src/studio/Studio.tsx:64`). |
| 10 | Manifest valid | PASS | JSON parses; name, start_url, display=standalone, 3+ icons. |
| 11 | Service worker file served | PASS | `/sw.js` returns JavaScript, not the SPA fallback; smoke test also confirmed SW active and offline.html served. |
| 12 | Studio Approve flow | PASS (by reference) | Covered by `tests/studio.test.mts` with a mocked GitHub (part of the 90 passing tests). Not re-run in the browser: preview has no functions. |

## Notes and limits
- Console filter: failed `/api/` and `/.netlify` loads are ignored because `vite preview` serves no Netlify Functions.
- Another Vite preview (PID 6273, port 4311) already existed and was left running; QA used `--bypass-lock` on port 4173 and stopped it afterwards.
- Software WebGL (swiftshader) only; no real-GPU frame rate, no screen-reader or axe run in this pass.
- New test: `tests/sprint2-e2e.cjs` (run: `node tests/sprint2-e2e.cjs http://localhost:4173 <dir>`).

## Knowledge documents used
knowledge/qa-engineer/README.md (index and conventions); the skills web-app-engineering-standards (gates, 390 px rule) and gas-network-simulation (reference scenario). No other documents in knowledge/qa-engineer/ were needed.
