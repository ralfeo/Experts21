# 9. Academic Assignment Compliance Checklist

**The professor's assignment instructions were not found in this repository** (searched for "professor", "assignment", "syllabus", "rubric", "deliverable"). Rows that depend on them are marked **Pending**. Please add the instructions (e.g., `docs/assignment/instructions.md`) so `product-manager` can map every required item.

## A. Deliverables already in the repository (preserved)
| Deliverable (from earlier project steps) | Location | Status |
|---|---|---|
| Industry research with citations | `docs/research/` | Preserved |
| Expert roster and skill matrix | `docs/expert-roster.md` | Preserved; technical team in `docs/digital-twin/01–02` |
| Agent definitions (Claude Code subagents) | `.claude/agents/` (35) | Preserved + extended |
| Skills | `.claude/skills/` (31) | Preserved + extended |
| Knowledge folders per agent | `knowledge/<agent>/` | Preserved + 15 new |
| Personalities and model selection | `docs/agent-brains.md` | Preserved; new agents in doc 01 |
| Scenarios and prompting guide | `docs/how-to-talk-to-your-experts.md` | Preserved |
| Agent test plans and results | `docs/testing/` | Preserved |
| Web app (Expert Chat) + deployment guide | `web/`, `netlify/`, `docs/deployment-netlify.md` | Preserved; production unchanged |
| Server-side credentials | Netlify env vars only | Preserved |
| Authentication | `APP_PASSWORD` gate | Preserved (roles planned, Phase 5) |

## B. Digital twin requirements (from your brief)
| Requirement | Status | Evidence |
|---|---|---|
| Two AI teams (SME + technical) with roles, skills, knowledge folders | Done | doc 01–02, `.claude/agents/` |
| Orchestrator coordinates technical agents | Done (protocol) | `orchestrator.md` "Coordinating the technical team" |
| Documented contributions, research, decisions, testing | Done for Phase 0 | doc 11, doc 07 |
| Phase 2 research with credible public sources in knowledge folders | Done (first pass) | `knowledge/pipeline-transportation-specialist/gas-transportation-and-scheduling-fundamentals.md` |
| Interactive GIS network, clickable segments, zoom/pan/layers, two views | Prototype | doc 07 |
| Continuous directional flow animation, constraint, alternative, speed/pause/replay | Prototype | doc 07 |
| Deterministic tested engine; distinct volumes; path validation | Prototype (tested) | `tests/sim.test.mts` |
| Gas-day clock and 13-step timeline; real vs simplified timing | Prototype | doc 06 |
| Trading desk / Scheduling desk with shared state | Prototype | doc 07 |
| Agents receive sim state; real AI responses | Prototype (needs live preview test) | "Ask an expert" tab |
| Scenario library (7 scenarios) | 1 of 7 | Phase 3 |
| Animated landing page, navigation (8 sections), IQ everywhere | Not started (did not exist in repo) | Phase 1 |
| Animated avatars per agent | Basic prototype | Phase 4 |
| Roles, admin-only technical administration, code-review/approval workflow in app | Designed, not built | Phase 5; `secure-delivery-and-change-control` skill |
| Accessibility, mobile, reduced motion | Prototype checks pass | doc 07 |
| Separate dev branch; production preserved | Done | branch `claude/youthful-darwin-omz4l6`; `main` untouched |
| No connection to real utility systems | Done | No such integrations exist |
| Live public vs hypothetical clearly distinguished | Done in prototype | badges, labels, agent context header |

## C. Assignment-specific items
| Item | Status |
|---|---|
| Required format, length, sections, due dates | **Pending: instructions not provided** |
| Required technical deliverables (e.g., architecture diagram, test report, demo video, reflection) | **Pending** |
| Citation style | **Pending** (repo uses inline links with [VERIFIED]/[CONTEXT]/[HYPOTHETICAL]) |
| Individual vs team contribution reporting | **Pending** |
