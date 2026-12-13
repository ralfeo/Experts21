# EnergyIQ Gas Operations Digital Twin: First Deliverable (for approval)

**Status:** Prototype on the development branch `claude/youthful-darwin-omz4l6`. **Not merged to `main`. Production (energyiq1.netlify.app) is unchanged.**
**Date:** 2026-12-12

This folder is the first deliverable requested before major changes: a revised team, the architecture, the simulation model, the visualization strategy, the gas-day journey, a **working animated pipeline prototype**, a phased plan, an assignment compliance checklist and an external services and costs estimate.

| # | Deliverable | Document |
|---|---|---|
| 1 | Revised technical agent roster | [01-technical-agent-roster.md](01-technical-agent-roster.md) |
| 2 | Responsibilities, skills and knowledge requirements | [02-responsibilities-skills-knowledge.md](02-responsibilities-skills-knowledge.md) |
| 3 | Revised architecture | [03-architecture.md](03-architecture.md) |
| 4 | Gas network simulation model | [04-gas-network-simulation-model.md](04-gas-network-simulation-model.md) |
| 5 | Pipeline visualization strategy (incl. library and plugin evaluation) | [05-pipeline-visualization-strategy.md](05-pipeline-visualization-strategy.md) |
| 6 | Gas-day user journey | [06-gas-day-user-journey.md](06-gas-day-user-journey.md) |
| 7 | Working animated pipeline prototype and test results | [07-prototype-and-test-results.md](07-prototype-and-test-results.md) |
| 8 | Phased development plan | [08-phased-development-plan.md](08-phased-development-plan.md) |
| 9 | Academic assignment compliance checklist | [09-assignment-compliance-checklist.md](09-assignment-compliance-checklist.md) |
| 10 | External service requirements and costs | [10-external-services-and-costs.md](10-external-services-and-costs.md) |
| – | Team contributions, decisions and open questions | [11-team-contributions-and-decisions.md](11-team-contributions-and-decisions.md) |
| – | Sprint 2: which agents built and tested what, waves and hand-offs | [12-sprint-2-contributions.md](12-sprint-2-contributions.md) |
| – | Specs and decisions: UX, visual/motion, Studio security, branch deploy and env vars, decision records | [spec-control-center-ux.md](spec-control-center-ux.md), [spec-visual-and-motion.md](spec-visual-and-motion.md), [studio-security-spec.md](studio-security-spec.md), [netlify-branch-deploy-and-env.md](netlify-branch-deploy-and-env.md), [decisions.md](decisions.md) |

## Try the prototype
- Locally: `npm ci && npm run build && npx vite preview`, then open `http://localhost:4173/#/gas-ops` (map and simulation need no server; "Ask an expert" needs `netlify dev` and an API key).
- On Netlify: once approved, a branch deploy or deploy preview of this branch serves it at `/#/gas-ops`. The Expert Chat header also links to it.
- Press **▶ Play scenario** for the guided 13-step story, or drive it yourself: Trading desk → Buy, Scheduling desk → pick a route → Submit nomination → Pipeline: confirm schedules → Trigger constraint → buy replacement → nominate on the green alternative → confirm → Close gas day.

## What needs your decision
See the approval questions at the end of [11-team-contributions-and-decisions.md](11-team-contributions-and-decisions.md).

## Honest scope notes
- The repository did **not** contain an animated landing page, animated AI employee avatars, an IQ orb, authentication beyond `APP_PASSWORD`, administrative controls or code-review workflows. The prototype adds a first animated IQ orb and simple animated avatars; the rest is planned (doc 08), not claimed.
- The professor's assignment instructions were **not found** in the repository. Checklist rows that depend on them are marked "Pending" (doc 09).
- All operational quantities, pipelines, suppliers and prices in the simulator are **hypothetical**; NAESB deadlines and public geography are **real public information** and are labeled as such.
