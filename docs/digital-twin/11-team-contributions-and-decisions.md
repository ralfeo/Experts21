# 11. Team Contributions, Decisions and Open Questions

## How the work was actually done (transparency)
This deliverable was produced in one Claude Code session. The **new technical agents were created in this session**. Claude Code loads subagent definitions when a session starts, so they could not yet be invoked as separate subagents. Their **role definitions and skills guided the work**, and they are ready to be invoked from the next session.

Two **existing** agents ran as real, independent subagents and reviewed the work:

| Agent | What it did | Result | Action taken |
|---|---|---|---|
| `calculation-auditor` (Quinn) | Recomputed the reference scenario and two variants in Python; ran the engine tests | 13/13 reference checks PASS; 11/11 tests PASS; variant 1 PASS ($271,000); variant 2 computed at $368,750 | Added variant 2 as a regression test; added the "not like-for-like" premium flag when there is a shortfall |
| `gas-scheduler` (Gabriel) | Reviewed the model's realism | Core mechanics sound for teaching. Found the step-13 clock bug. Flagged the Evening-cycle timing, the backhaul simplification, missing priority classes, delivered = scheduled, and the excluded costs (premium is a floor) | Fixed the clock (with a test); disclosed the simplifications in the UI and docs 04/06; ranked improvements into Phase 3 |

Gabriel was unsure whether Timely scheduled quantities are posted at 4:30 or 5:00 p.m. CCT. The FERC Order 809 summary found in research says 5:00 p.m. CCT [VERIFIED, FERC/Federal Register], so the prototype keeps 5:00 p.m.

## Contributions by role (Phase 0)
| Work product | Role it belongs to | Status |
|---|---|---|
| Roster, skills, knowledge folders, orchestrator and meta-agent updates | meta-agent, orchestrator | Done |
| Requirements, phased plan, compliance checklist | product-manager | Done (assignment items pending) |
| Architecture and ADRs | software-architect | Done |
| Visualization strategy and library evaluation | gis-engineer, visualization-engineer, creative-director | Done |
| Deterministic engine + 12 tests | network-simulation-engineer, qa-engineer | Done |
| Map, flow animation, desks, timeline UI | frontend-engineer, gis-engineer, visualization-engineer, ux-ui-designer | Prototype |
| Public-source research | pipeline-transportation-specialist, research-librarian | First pass |
| Security posture (no new secrets, no new endpoints, server-side key unchanged) | security-engineer | Reviewed: the prototype adds no new server functions or credentials |
| Cost estimate | devops-engineer, business-strategy-revenue-analyst | Done (estimates) |

## Decisions taken (reversible)
1. Fictional pipelines and suppliers on real public geography (avoids implying real tariffs or internal procedures).
2. SVG + d3-geo for the prototype; MapLibre + deck.gl recommended for production.
3. Restriction modeled as a pro-rata firm cut (390,000 of 600,000 → 65%), reproducing the 65,000 in your brief.
4. Delivered-cost basis; stranded original gas tracked separately with its settlement excluded and disclosed.
5. Gas Ops is a lazy-loaded route in the existing app, so production users see no change until you approve.

## Approval questions for you
1. **Direction:** approve the architecture and phased plan (docs 03, 08)?
2. **Technical agents in the public chat:** show them in the Expert Chat sidebar as an advisory group (current branch behavior), or hide them until the admin console (Phase 5)?
3. **Preview deploy:** may I enable a Netlify branch deploy of this branch so you can test it online (production stays on `main`)?
4. **Map stack:** approve MapLibre + deck.gl with free self-hosted tiles (no paid map service)?
5. **Assignment instructions:** please add the professor's instructions so the checklist can be completed.
6. **Merge:** after you've reviewed the preview, may the prototype be merged into `main` (production)?
