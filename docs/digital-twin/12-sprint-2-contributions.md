# 12. Sprint 2 Contributions: Who Did What, in Which Wave, and the Hand-offs

**Owner:** Paige (`product-manager`) | **Date:** 2026-12-13 | **Branch:** `claude/youthful-darwin-omz4l6` (commits `46466d2` to `fc28d5e`) | **Status:** Development branch only; not merged to `main` (D-005).

This document is the Sprint 2 report the course asks for (Guide B, Step 12, "who did what, in parallel, with hand-offs"). Phase 0 work is in [11-team-contributions-and-decisions.md](11-team-contributions-and-decisions.md). The sprint plan is in [sprint-2-brief.md](sprint-2-brief.md).

**Sources.** Commit messages (each names the agent that did the work) and the orchestrator's wave records [VERIFIED against `git log`]. Test counts are quoted from commit messages; I did not rerun them for this document.

## How the work was run (honest note)
- The plan was for the `orchestrator` subagent (Olivia) to dispatch each wave. **A nested orchestrator subagent cannot spawn other agents** in this environment. So the **main session acted as orchestrator** and dispatched every wave itself, following the orchestrator's protocol: independent agents in parallel, dependent ones in sequence, and every hand-off routed through the orchestrator.
- **Usage limits stopped three agents mid-task during waves 2 and 3.** Their partial work was not committed. They were resumed in wave 4 (this session), which is why the backend, AI-integration, visualization and frontend commits come last.

## Waves at a glance
| Wave | Mode | Agents | Purpose |
|---|---|---|---|
| 0 | Sequential | orchestrator (main session) | Sprint brief (`46466d2`) |
| 1 | Parallel | orchestrator (compliance review), security-engineer, ux-ui-designer, creative-director, gis-engineer, network-simulation-engineer, research-librarian | Specs, research and independent engine and map work |
| 2 | Parallel | meta-agent, visualization-engineer, backend-engineer, ai-integration-engineer, calculation-auditor | Team build-out, isolation, Studio server start, motion, verification |
| 3 | Parallel | devops-engineer, frontend-engineer | Headers and deploy guide; control-center integration start |
| 4 | Parallel build, then parallel review | backend-engineer, ai-integration-engineer, visualization-engineer, frontend-engineer; then qa-engineer, ui-designer-apple-liquid-glass (Sable), ux-designer-apple-hig (Wren) | Finish interrupted work; independent review |

## Contributions by agent
| Wave | Agent | What it did | Commit |
|---|---|---|---|
| 1 | orchestrator (Olivia) | Read-only compliance review: 43 requirement rows mapped to Guides A and B, with a top-10 gap list and owner-only actions. It was the baseline for `09-assignment-compliance-checklist.md` | none (report) |
| 1 | ux-ui-designer (Uma) | Control-center UX spec: layout, docks, alerts, phone sheet, accessibility criteria | `bcc0627` (`spec-control-center-ux.md`) |
| 1 | creative-director (Celeste) | Visual and motion spec: motion language, label collision priorities, orb states, honest-visual rules | `bcc0627` (`spec-visual-and-motion.md`) |
| 1 | security-engineer (Sasha) | Studio security spec: scrypt gate, sessions, CSRF, lockout, path allow-list, fail-closed config, threat model, §3a public/technical isolation | `8044872` (`studio-security-spec.md`) |
| 1 | research-librarian (Libby) | Platform research from official docs: PWA, Netlify, Claude API, GitHub Contents API, console security, MapLibre/deck.gl, testing and accessibility | `f8fdbab` (`docs/research/platform/`) |
| 1 | gis-engineer (Gia) | MapLibre 6.22.0 (BSD-3-Clause) and deck.gl 9.4.2 (MIT) control map with SVG fallback, no tile service | `a6be5b8` |
| 1 | network-simulation-engineer (Simon) | Segment conditions, operational alerts, scenario registry (planned maintenance, demand spike), 9 new tests; reference scenario unchanged ($376,250 vs $350,000 plan) [HYPOTHETICAL scenario] | `8c76d49` |
| 2 | meta-agent (Max) | Created Sable and Wren (37 agents); added "Before you answer" to all agents; `docs/` and `examples/` in every knowledge folder; decision records | `88b44be` |
| 2 | visualization-engineer (Vera) | Animated avatars, IQ orb states, motion tokens, component tests | `7e2e658` |
| 2 | ai-integration-engineer (Ada) | Spec §3a: explicit public allow-list, technical agents server-side only, technical ids return the same 404 as unknown ids, team plans filter them out; `tests/isolation.test.mts` | `e0c1d5e` |
| 2 | calculation-auditor (Quinn) | Re-checked numbers in the research and model docs; found the prompt-cache example error | fix in `5354c06` |
| 2 | backend-engineer (Bruno) | Started the Studio server; stopped by usage limits, resumed in wave 4 | see wave 4 |
| 3 | devops-engineer (Devin) | CSP, HSTS and COOP headers; `noindex` on non-production deploys; branch-deploy and env-var owner guide; `CLAUDE.md` push rule | `5ae0c76` |
| 3 | frontend-engineer (Felix) | Started control-center integration; stopped by usage limits, resumed in wave 4 | see wave 4 |
| 4 | backend-engineer (Bruno) | Studio server: scrypt login, signed session cookie, CSRF, lockout, path allow/deny-list, content scan, Git Data API commit with `force:false`, `main` refused, audit log, daily caps; 45 Studio tests with mocked GitHub and Anthropic | `f948d3d` |
| 4 | ai-integration-engineer (Ada) | Studio admin UI (roster, chat, proposals with diff and Approve, audit log) and the IQ companion ask panel | `23e01cb` |
| 4 | visualization-engineer (Vera) | Animated landing page, page transitions, animated numbers | `b996ffb` |
| 4 | frontend-engineer (Felix) | Map-first control center (docks, alerts, phone tab sheet), ControlMap wiring, hash routes (`#/`, `#/chat`, `#/gas-ops`, `#/studio`, `#/how-it-works`, `#/resources`), How it works and Resources pages, manifest, service worker and offline page. Reported: smoke test 60 checks pass, `npm test` 90/90 | `fc28d5e` |
| 4 | qa-engineer (Tess) | Independent review of the wave 4 build and tests, in parallel with Sable and Wren | none (report to orchestrator) |
| 4 | ui-designer-apple-liquid-glass (Sable) | Visual review: glass materials, type, spacing, tokens | none (report to orchestrator) |
| 4 | ux-designer-apple-hig (Wren) | Flow, navigation, How it works and Resources, mobile and PWA install review | none (report to orchestrator) |
| all | product-manager (Paige) | Compliance checklist update and this report | uncommitted docs (`09`, `12`) |

## Hand-offs (all routed through the orchestrator)
| From | To | What was handed off | Outcome |
|---|---|---|---|
| calculation-auditor | research-librarian / network-simulation docs | The prompt-cache cost example used the wrong cache-read rate | Fixed to 0.05x of the input rate; variance sign convention documented in `04-gas-network-simulation-model.md` (`5354c06`) |
| security-engineer | ai-integration-engineer | Spec §3a: keep technical agents out of the public roster and API | Implemented and tested (`e0c1d5e`, `tests/isolation.test.mts`) |
| backend-engineer | ai-integration-engineer (Studio UI) | `netlify/lib/studio/api-contract.ts`, the request and response contract for the Studio endpoints | Studio UI built against it (`web/src/studio/api.ts`, `23e01cb`) |
| orchestrator review | ai-integration-engineer | Proposal view showed the session id | Session id removed from the proposal view (`23e01cb`, `netlify/lib/studio/proposals.ts`) |
| gis-engineer | frontend-engineer | Control map built but not wired into Gas Ops | Wired in `fc28d5e` |
| wave 4 build | frontend-engineer | CSS class-name collision between new UI stylesheets | Routed to frontend-engineer for resolution in its integration work (`fc28d5e`); I did not separately verify the fix |
| ux-ui-designer, creative-director | gis, visualization and frontend engineers | Layout, motion and label-collision specs | Applied in `a6be5b8`, `7e2e658`, `b996ffb`, `fc28d5e` |

## What did not happen in Sprint 2
- **No production change.** `main` and the `energyiq1` production site are untouched.
- **Deploy stalled.** The Netlify Free plan's 300 build credits are used up until 2026-12-27, so builds of the new `energyiq-gasops` project are skipped. The last successful branch deploy, https://claude-youthful-darwin-omz4l6--energyiq1.netlify.app, was built from `5ae0c76` and lacks the wave 4 work.
- **No Supabase login.** The Studio uses a scrypt password gate instead (see checklist row B11).
- **No live public data** (EIA or NOAA) yet.

## Assumptions & Limitations
- Agent attribution comes from commit messages and the orchestrator's wave records. Review-only agents (orchestrator compliance review, qa-engineer, Sable, Wren) produced reports, not commits, so their findings are not in `git log`.
- The three agents interrupted by usage limits are not named in the commits. The table shows the agents whose work was resumed in wave 4.
- Test counts are quoted from commit messages and were not rerun for this report.

## Knowledge documents used
| Document | How it was used |
|---|---|
| `knowledge/product-manager/README.md` | Filing and labeling conventions (the folder's two other files were listed but not opened) |
| `docs/research/README.md`, `docs/research/platform/` (index) | Evidence for B5 and the research hand-off |
| `docs/digital-twin/decisions.md`, `netlify-branch-deploy-and-env.md`, the orchestrator's wave 1 compliance review | Decisions D-003, D-005, D-006 and deploy state |
| `git log` `46466d2..fc28d5e` | Agents, waves, commits and test counts |
