# 1. Revised Technical Agent Roster

## Review of the existing team
The existing 20 agents are energy subject-matter experts (SMEs) plus the orchestrator (Olivia) and meta-agent (Max). None covered software product, design, engineering, GIS, simulation, security, QA or DevOps. The gas trader (Marcus) and scheduler (Gabriel) already fit the digital twin's primary characters. Pipeline transportation was part of Gabriel's role; the digital twin needs a dedicated specialist to validate routes, rights and constraints.

## Changes
- **Added 1 SME:** `pipeline-transportation-specialist` (Penelope).
- **Added 14 technical agents** (below), each a real Claude Code subagent in `.claude/agents/`, with skills and a `knowledge/<agent>/` folder.
- **Enhanced:** `orchestrator` (new "Coordinating the technical team" protocol and team table) and `meta-agent` (maintains both teams).
- **Added 5 skills:** `gas-network-simulation`, `gis-pipeline-visualization`, `web-app-engineering-standards`, `secure-delivery-and-change-control`, `product-requirements-traceability`.
- Team size: **35 agents, 31 skills** at the December 2026 expansion.
- **Sprint 2 (2026-12-12):** added 2 design agents for Guide B, Step 6 (p.10–12): `ui-designer-apple-liquid-glass` (Sable) and `ux-designer-apple-hig` (Wren). `ux-ui-designer` (Uma) stays as the accessibility lead. Team size: **37 agents (21 SMEs + 16 technical and design), 31 skills**.

## Team 1: Energy SMEs (interact with users)
Primary characters: **Marcus** (natural-gas-trader) and **Gabriel** (gas-scheduler). Supporting: **Penelope** (pipeline-transportation-specialist, new), **Wes** (meteorologist), **Elena** (energy-market-analyst), **Fiona** (financial-analyst), **Raj** (commodity-risk-analyst), **Diane** (emt-director, trading director), with the rest of the existing team available.

## Team 2: Technical development team (16 agents)
| Agent | Name | Title | Model | Tools |
|---|---|---|---|---|
| `product-manager` | Paige | Product Manager & Academic Deliverables Lead | opus | read-only |
| `software-architect` | Arjun | Principal Software Architect | opus | read-only |
| `creative-director` | Celeste | Creative Director (Brand, Motion & Avatars) | sonnet | read-only |
| `ux-ui-designer` | Uma | UX/UI & Accessibility Designer (accessibility lead) | sonnet | read-only |
| `ui-designer-apple-liquid-glass` | Sable | Apple-Style UI Designer (Liquid Glass) | sonnet | read-only |
| `ux-designer-apple-hig` | Wren | Apple-Style UX Designer (Human Interface Guidelines) | sonnet | read-only |
| `frontend-engineer` | Felix | Senior Frontend & PWA Engineer | sonnet | read/write |
| `backend-engineer` | Bruno | Backend, API & Data Platform Engineer | sonnet | read/write |
| `data-engineer` | Dmitri | Data Engineer (Public Energy & Weather Data) | sonnet | read/write |
| `gis-engineer` | Gia | GIS & Geospatial Visualization Engineer | sonnet | read/write |
| `network-simulation-engineer` | Simon | Gas Network Simulation & Financial Modeling Engineer | opus | read/write |
| `visualization-engineer` | Vera | 3D Visualization, Motion & Avatar Engineer | sonnet | read/write |
| `ai-integration-engineer` | Ada | AI Integration & Agent Console Engineer | opus | read/write |
| `security-engineer` | Sasha | Cybersecurity, Identity & Access Engineer | opus | read-only (reviewer) |
| `qa-engineer` | Tess | QA & Test Automation Engineer | sonnet | read/write |
| `devops-engineer` | Devin | DevOps & Netlify Release Engineer | sonnet | read/write |

**Model choices:** opus for roles where wrong judgment is expensive (product scope, architecture, simulation correctness, AI integration, security). sonnet for high-volume building and design work. Haiku is not used for technical roles because they need multi-step reasoning about code.

## Coverage of the 24 requested capability areas
Some areas are combined into one agent where the work is tightly coupled. This keeps the team small enough for the orchestrator to coordinate.

| Requested area | Owner (primary) | Support |
|---|---|---|
| Product management | product-manager | orchestrator |
| Software architecture | software-architect | – |
| Creative direction | creative-director | – |
| UI design | ui-designer-apple-liquid-glass | creative-director, ux-ui-designer (accessibility) |
| UX design | ux-designer-apple-hig | ux-ui-designer (accessibility lead), product-manager |
| Frontend development | frontend-engineer | – |
| Backend development | backend-engineer | – |
| GIS / geospatial | gis-engineer | data-engineer |
| Network simulation | network-simulation-engineer | pipeline-transportation-specialist |
| 3D visualization | visualization-engineer | gis-engineer |
| Motion design / animation | creative-director (design), visualization-engineer (build) | – |
| Digital avatar engineering | visualization-engineer | creative-director |
| AI integration | ai-integration-engineer | – |
| Data engineering | data-engineer | backend-engineer |
| API integration | backend-engineer | data-engineer |
| Financial modeling | network-simulation-engineer (engine) | financial-analyst (SME) |
| Database management | backend-engineer | data-engineer |
| Authentication | security-engineer (design), backend-engineer (build) | – |
| Mobile / PWA | frontend-engineer | ux-designer-apple-hig (install UX) |
| Cybersecurity | security-engineer | – |
| QA / automated testing | qa-engineer | calculation-auditor |
| DevOps / Netlify deployment | devops-engineer | – |
| Agent console engineering | ai-integration-engineer | security-engineer |
| Orchestration | orchestrator (existing, enhanced) | software-architect |
| Meta-agent development | meta-agent (existing, enhanced) | – |
