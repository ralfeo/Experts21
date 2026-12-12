# 2. Responsibilities, Skills and Knowledge Requirements

Full definitions live in `.claude/agents/<agent>.md` (role, responsibilities, expertise, personality, model, skills, guardrails) and `knowledge/<agent>/README.md` (what belongs in each knowledge folder).

## Skill matrix (new agents)
Every technical agent also has: `knowledge-base-review`, `facts-vs-assumptions-citation`, `executive-communication`, `secure-delivery-and-change-control`, `product-requirements-traceability`.

| Agent | Role-specific skills |
|---|---|
| pipeline-transportation-specialist (SME) | gas-nomination-scheduling, pipeline-transportation-analysis, gas-network-simulation, energy-units-conversions |
| product-manager | (core set only) |
| software-architect | web-app-engineering-standards, gas-network-simulation, gis-pipeline-visualization |
| creative-director | gis-pipeline-visualization, data-storytelling-visualization |
| ux-ui-designer | web-app-engineering-standards, gis-pipeline-visualization, data-storytelling-visualization |
| frontend-engineer | web-app-engineering-standards, gis-pipeline-visualization |
| backend-engineer | web-app-engineering-standards |
| data-engineer | gas-network-simulation, source-research-retrieval |
| gis-engineer | gis-pipeline-visualization, web-app-engineering-standards |
| network-simulation-engineer | gas-network-simulation, calculation-verification, procurement-strategy-comparison, scenario-modeling |
| visualization-engineer | gis-pipeline-visualization, web-app-engineering-standards |
| ai-integration-engineer | multi-agent-orchestration, web-app-engineering-standards, gas-network-simulation |
| security-engineer | web-app-engineering-standards, regulatory-compliance-screen |
| qa-engineer | web-app-engineering-standards, calculation-verification, gas-network-simulation |
| devops-engineer | web-app-engineering-standards |

## New skills
| Skill | What it standardizes |
|---|---|
| `gas-network-simulation` | Graph model, distinct volumes, feasibility rules, pro-rata cuts, exact money, the reference scenario that must stay green |
| `gis-pipeline-visualization` | GIS vs network views, clickable/keyboard segments, flow particle semantics (scheduled flow, not molecules), reduced motion, library choice |
| `web-app-engineering-standards` | Structure, shared state, WCAG 2.2 AA, mobile, performance budgets, build/test gates |
| `secure-delivery-and-change-control` | Server-side secrets, roles, admin-only technical administration, branch → review → approval → release |
| `product-requirements-traceability` | Requirement → feature → test → owner matrix; approval packages; assignment checklist |

## Knowledge requirements (what each folder should accumulate next)
| Agent | Seeded now | Needed next |
|---|---|---|
| pipeline-transportation-specialist | `gas-transportation-and-scheduling-fundamentals.md` (cited public sources) | Public tariff GT&C excerpts (scheduling priority, OFO, imbalance) for FGT, Gulfstream, Sabal Trail; examples of public critical notices |
| network-simulation-engineer | README; model doc in `docs/digital-twin/04` | Intraday ratable-flow rules; fuel retention conventions; scenario library specs |
| gis-engineer | README | Licensed public pipeline geometry options (e.g., EIA map layers' terms), tile hosting notes |
| security-engineer | README | Threat model, access-control design, CSP decisions |
| qa-engineer | README | Test plan matrix; accessibility audit results |
| ai-integration-engineer | README | Context schema for agents; evaluation set of scenario questions with expected answers |
| creative-director / visualization-engineer | README | Motion tokens; avatar character sheets; IQ orb states |
| product-manager | README | Assignment instructions (needed from you); stakeholder decisions log |
| data-engineer | README | EIA API terms and series list; NOAA/NWS endpoints; refresh policy |
| devops-engineer | README | Branch deploy runbook; cost log |
| others | README | Role-specific decisions as work proceeds |
