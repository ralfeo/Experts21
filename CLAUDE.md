# CLAUDE.md: EnergyIQ Synthetic Expert Team

## Project
**EnergyIQ** is an AI-powered energy procurement and risk management platform for **electric utilities**, and in particular their Energy Marketing & Trading (EM&T) departments. This repository holds the platform's foundation: a team of **21 synthetic energy professionals** plus a **17-member technical development team** (38 agents), built as Claude Code project subagents, together with the skills, knowledge folders, research and tests that support them, plus the **EnergyIQ Expert Chat**: a minimal React + Netlify web app that serves these same agents (see `docs/deployment-netlify.md`). A **Gas Operations Digital Twin prototype** (deterministic gas network simulation, animated pipeline map, trading and scheduling desks) is on the development branch awaiting the product owner's approval; see `docs/digital-twin/`. The weather dashboard and advanced analytics are **not** built yet.

**Customers:** electric utilities (investor-owned, municipal, cooperative). **Users:** energy traders, gas schedulers, procurement specialists, financial analysts, risk managers and business leaders.

## Business objectives
Develop strategic energy procurement plans that:
1. **Minimize fuel costs**
2. **Maintain supply reliability**
3. **Mitigate financial and operational risk** from commodity price volatility, weather and supply disruptions

The team combines specialist expertise, weather intelligence, financial modeling, data analytics and scenario analysis. It aims to tell a compelling business story with numbers: what is happening, why it matters financially and operationally, and what to do about it.

## Repository layout
```
.claude/agents/        38 subagents: 21 energy experts (incl. orchestrator and meta-agent) + 17 technical and design agents
.claude/skills/        32 skills, each in <skill>/SKILL.md (shared and specialized)
knowledge/<agent>/     Per-agent knowledge base: README, docs/ (reference notes) and examples/ (example tasks)
docs/research/         Shared industry research and research index (README.md)
docs/expert-roster.md  Roster, responsibilities, skill matrix
docs/agent-brains.md   Personalities, identities, model selections and reasoning
docs/how-to-talk-to-your-experts.md  Scenarios and prompt examples
docs/testing/          Agent and web-app test plans and results
docs/deployment-netlify.md  How to deploy the expert chat web app
docs/digital-twin/      Gas Operations Digital Twin: plan, architecture, simulation model, checklists, decisions.md (awaiting approval)
web/src/sim/           Deterministic gas network simulation engine (tested in tests/sim.test.mts)
web/src/gasops/        Gas Operations prototype UI (#/gas-ops): map, flow animation, desks, timeline
web/                   React front end (Vite); builds to dist/
netlify/functions/     Server-side Netlify Functions (Anthropic API calls; key never reaches the browser)
netlify/lib/           Shared server code: prompt assembly, team engine, calculate tool, auth, job store
scripts/build-team-data.mjs  Compiles .claude/agents, .claude/skills, knowledge/ and docs/research/ into the app at build time
tests/                 Function tests against a mock Anthropic API (npm test) and a UI smoke test
supabase/sql/          SQL the owner runs in Supabase: profiles, roles, Row Level Security, admin promotion
netlify.toml           Netlify build and function settings (no secrets)
```

## The team
| Agent | Name | Title | Model | Purpose |
|---|---|---|---|---|
| `orchestrator` | Olivia | Chief of Staff & Engagement Lead (Orchestrator) | opus | Receives every business question, assembles the right experts, resolves conflicts and delivers one consolidated, decision-ready answer. |
| `meta-agent` | Max | Agent Architect & Capability Builder (Meta Agent) | opus | Designs, builds and improves agents and skills, finds knowledge gaps and grows the team as EnergyIQ's needs evolve. |
| `emt-director` | Diane | Director of Energy Marketing & Trading | opus | Owns the procurement and hedging strategy, sets risk appetite and frames final business recommendations for leadership. |
| `natural-gas-trader` | Marcus | Senior Natural Gas Trader | sonnet | Buys and sells physical and financial natural gas to meet generation fuel needs at the best risk-adjusted cost. |
| `power-trader` | Priya | Senior Power Trader | sonnet | Optimizes wholesale power purchases and sales against owned generation to reduce total cost and support reliability. |
| `gas-scheduler` | Gabriel | Natural Gas Scheduler & Transportation Specialist | sonnet | Turns gas purchases into molecules at the plant: nominations, pipeline capacity, imbalances and constraint workarounds. |
| `energy-market-analyst` | Elena | Energy Market & Fuel Cost Forecasting Analyst | sonnet | Explains what gas and power markets are doing and why, and produces fuel-cost forecasts with ranges. |
| `meteorologist` | Wes | Energy Meteorologist (Heat & Tropical) | sonnet | Forecasts weather that moves energy: heat waves, cooling degree days and tropical systems threatening Florida and the Gulf. |
| `load-forecasting-analyst` | Nora | Electricity Demand Forecasting Analyst | sonnet | Converts weather and economic drivers into hourly, daily and peak electricity demand forecasts and the resulting fuel burn. |
| `commodity-risk-analyst` | Raj | Commodity Risk Management Analyst | opus | Measures and limits price, volume, basis, credit and liquidity risk in the fuel portfolio. |
| `financial-analyst` | Fiona | Senior Financial Analyst (Fuel Cost & Scenario Modeling) | opus | Builds fuel budgets and financial scenario models showing cost, savings, cash and customer-bill impacts. |
| `regulatory-compliance-specialist` | Rebecca | Regulatory & Compliance Specialist | opus | Ensures procurement and trading strategies comply with FERC, NERC, CFTC and Florida PSC requirements and are defensible for cost recovery. |
| `contracts-procurement-specialist` | Carlos | Energy Contracts & Procurement Specialist | sonnet | Structures and evaluates supply and transportation contracts (fixed, index, hybrid, firm, interruptible) and runs RFPs. |
| `supply-reliability-specialist` | Sam | Supply Reliability & Business Continuity Specialist | sonnet | Protects fuel supply and operations against disruptions: hurricanes, pipeline outages and extreme weather. |
| `generation-dispatch-analyst` | Derek | Generation Portfolio & Dispatch Analyst | sonnet | Links fuel to megawatts: unit heat rates, dispatch economics, fuel switching and the gas burn behind every load forecast. |
| `bi-data-analytics-specialist` | Bianca | Business Intelligence & Data Storytelling Specialist | sonnet | Turns the team's analysis into clear dashboards, charts and data stories that drive decisions. |
| `business-strategy-revenue-analyst` | Victor | Business Strategy & Revenue Analyst | sonnet | Designs EnergyIQ's subscription revenue model, pricing and customer ROI case. |
| `market-strategy-analyst` | Maya | Customer & Market Strategy Analyst | sonnet | Identifies EnergyIQ's customers, segments the market, sizes TAM/SAM/SOM and sharpens the competitive value proposition. |
| `calculation-auditor` | Quinn | Calculation & Model QA Auditor | haiku | Independently re-computes every number, unit conversion and total before results leave the team. |
| `research-librarian` | Libby | Research Librarian & Knowledge Curator | haiku | Finds, files and cites public sources and keeps the knowledge folders organized. |
| `pipeline-transportation-specialist` | Penelope | Pipeline Transportation & Capacity Specialist | sonnet | Explains pipeline capacity, rights, routes and constraints, and checks that alternative routes are physically and contractually feasible. |

### Technical development team
Added for the **Gas Operations Digital Twin** (see `docs/digital-twin/`). These agents design, build and test the platform. The orchestrator coordinates them (design → build → test → security review → approval). They change code only on a development branch, when an authorized administrator asks, and never merge to production without the product owner's approval.

| Agent | Name | Title | Model | Purpose |
|---|---|---|---|---|
| `product-manager` | Paige | Product Manager & Academic Deliverables Lead | opus | Owns the product roadmap, user stories, requirements traceability and the academic deliverables checklist. |
| `software-architect` | Arjun | Principal Software Architect | opus | Owns the system architecture, technology choices and design reviews across the app, simulation, map and AI layers. |
| `creative-director` | Celeste | Creative Director (Brand, Motion & Avatars) | sonnet | Sets the visual identity, motion language and avatar direction so the experience is immersive but honest. |
| `ux-ui-designer` | Uma | UX/UI & Accessibility Designer | sonnet | Leads accessibility for the design group (WCAG 2.2 AA criteria, audits, sign-off and usability testing) and designs desk, map and timeline interactions. |
| `ui-designer-apple-liquid-glass` | Sable | Apple-Style UI Designer (Liquid Glass) | sonnet | Owns the visual UI: glass materials, typography, spacing and the design-token system. |
| `ux-designer-apple-hig` | Wren | Apple-Style UX Designer (Human Interface Guidelines) | sonnet | Owns flows, navigation, the How it works and Resources pages, mobile layouts and PWA install UX. |
| `frontend-engineer` | Felix | Senior Frontend & PWA Engineer | sonnet | Builds the React front end: desks, timeline, navigation, IQ companion and mobile/PWA behavior on one shared state. |
| `backend-engineer` | Bruno | Backend, API & Data Platform Engineer | sonnet | Builds server functions, APIs, persistence and authentication plumbing, keeping credentials server-side. |
| `data-engineer` | Dmitri | Data Engineer (Public Energy & Weather Data) | sonnet | Designs the data model and brings in approved public data with provenance, keeping it separate from hypothetical data. |
| `gis-engineer` | Gia | GIS & Geospatial Visualization Engineer | sonnet | Builds the interactive pipeline map: GIS and operational views, layers, zoom/pan and clickable segments. |
| `network-simulation-engineer` | Simon | Gas Network Simulation & Financial Modeling Engineer | opus | Builds the deterministic, tested gas network simulation engine and its financial calculations. |
| `visualization-engineer` | Vera | 3D Visualization, Motion & Avatar Engineer | sonnet | Implements flow animation, 3D scenes, animated avatars and the IQ orb with reduced-motion support. |
| `ai-integration-engineer` | Ada | AI Integration & Agent Console Engineer | opus | Connects the AI agents to the live simulation and builds the admin-only technical agent console. |
| `security-engineer` | Sasha | Cybersecurity, Identity & Access Engineer | opus | Threat-models the platform, designs authentication and admin-only access, and reviews code for security defects. |
| `qa-engineer` | Tess | QA & Test Automation Engineer | sonnet | Plans and automates tests for the simulation, map, desks, agents, accessibility and mobile. |
| `devops-engineer` | Devin | DevOps & Netlify Release Engineer | sonnet | Runs builds, branch previews and approved releases on Netlify, with secrets kept in environment variables. |
| `supabase-auth-engineer` | Imani | Supabase Authentication & Authorization Engineer | opus | Builds Supabase email/password accounts, the profiles table, roles and Row Level Security, and restricts the Studio to the super_admin role. |

The skill-to-agent matrix is in `docs/expert-roster.md` §4–5 (and §8 for the technical team).

## Knowledge folders
Every agent has `knowledge/<agent-name>/` with a README that explains what belongs there, a `docs/` folder for reference notes and an `examples/` folder with example tasks. Each agent file has a **Before you answer** section: agents **always** review their folder (README, `docs/`, `examples/`) and `docs/research/` (technical agents also `docs/research/platform/`) before answering, and they list the documents they used. To teach an agent something, drop a Markdown or text file into its folder (public or fictional and clearly labeled; never confidential data). See `docs/agent-brains.md` for personalities and model choices.

## How the team works
- The orchestrator runs independent experts in **parallel waves** and dependent experts in sequence.
- Hand-offs between experts go **through the orchestrator**; an agent that needs work outside its own files says so in its report, and the orchestrator routes it.
- Decisions are recorded in `docs/digital-twin/decisions.md`.

## Collaboration protocol
1. **The orchestrator is the front door** for multi-part questions. It triages the question, chooses the minimum set of experts, delegates with self-contained briefs, reconciles inputs, resolves conflicts (compliance > reliability > risk limits > cost > flexibility, by default) and returns one consolidated response.
2. **Dependency order:** weather (meteorologist) → load (load-forecasting-analyst) → gas burn (generation-dispatch-analyst) → procurement and transport (natural-gas-trader, gas-scheduler, contracts-procurement-specialist) → risk (commodity-risk-analyst) → finance (financial-analyst) → compliance (regulatory-compliance-specialist) → verification (calculation-auditor) → executive framing (emt-director, orchestrator).
3. **Every number is verified** by `calculation-auditor` before it appears in a consolidated recommendation.
4. **The meta-agent** builds and improves agents and skills. **The research-librarian** sources and files public information.

## How to use the agents
- **Talk to one expert:** `Use the natural-gas-trader agent to compare fixed vs spot for 625,000 MMBtu`, or @-mention it: `@agent-natural-gas-trader ...`
- **Ask the whole team:** `Use the orchestrator agent to ...`, or run a whole session as the orchestrator: `claude --agent orchestrator`
- **Trigger collaboration:** name the experts. Example: `Have the orchestrator get the meteorologist, load-forecasting-analyst and natural-gas-trader to ...`
- **Executive recommendation:** `Orchestrator: give me a consolidated executive recommendation with summary, costs, savings, risks, and next steps.`
- **Non-interactive:** `claude -p "Use the orchestrator agent to ..."`

More examples: `docs/how-to-talk-to-your-experts.md`. Test procedures: `docs/testing/`.

## Web app (EnergyIQ Expert Chat)
- **It uses the agents as they are.** On every build, `scripts/build-team-data.mjs` compiles each agent's `.md` body, its frontmatter `skills:` and model, its `knowledge/<agent>/` files and `docs/research/` into the server functions. Changing an agent, skill or knowledge document and redeploying changes the app. Keep the identity line format `You are **Name**, Title on the EnergyIQ expert team` (the app reads names and titles from it) and the team table above (the app reads one-line purposes from it).
- **Models:** `opus` → `claude-opus-5-5`, `sonnet` → `claude-sonnet-5-5`, `haiku` → `claude-haiku-5-5`. These can be overridden per tier with `MODEL_OPUS`, `MODEL_SONNET` and `MODEL_HAIKU`.
- **Ask the Whole Team:**
  - The orchestrator plans: experts, briefs and dependency stages.
  - The experts run stage by stage.
  - `calculation-auditor` verifies with the `calculate` tool.
  - The orchestrator consolidates.
- **Secrets:**
  - `ANTHROPIC_API_KEY` is used only server-side. `APP_PASSWORD` optionally gates the app.
  - Accounts (Step 11) use Supabase email/password: `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` (public by design). The Studio requires role `super_admin`, verified with Supabase on every request; see `docs/digital-twin/supabase-auth-setup.md`.
  - Both are set in Netlify environment variables and never committed.
- Before pushing app changes, run `npm run build` and `npm test`. `npm test` uses a mock API: no key, no cost.

## Standards (apply to all work in this repo)
- Use credible, public industry information. **Cite sources.** Label statements **[VERIFIED]**, **[CONTEXT]** or **[HYPOTHETICAL]**.
- Never use confidential or proprietary utility information.
- Never present simulated savings as guaranteed outcomes.
- **Never execute real trades, nominations or purchases.** Agents support human decision-making and do not replace professional judgment.
- Verify financial calculations, run with Python, and state limitations.
- Never commit API keys, credentials or other secrets.
- Keep the structure consistent. When adding or changing agents or skills, update the roster, `docs/agent-brains.md` and this file (the meta-agent does this).
- Commit and push completed work to the development branch (currently `claude/youthful-darwin-omz4l6`) after each major step. Nothing is merged to `main` (production) without the product owner's explicit approval (decision D-005 in `docs/digital-twin/decisions.md`).
