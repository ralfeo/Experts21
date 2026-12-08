# CLAUDE.md: EnergyIQ Synthetic Expert Team

## Project
**EnergyIQ** is an AI-powered energy procurement and risk management platform for **electric utilities**, and in particular their Energy Marketing & Trading (EM&T) departments. This repository holds the platform's foundation: a team of **20 synthetic energy professionals**, built as Claude Code project subagents, together with the skills, knowledge folders, research and tests that support them. The web application is **not** built yet.

**Customers:** electric utilities (investor-owned, municipal, cooperative). **Users:** energy traders, gas schedulers, procurement specialists, financial analysts, risk managers and business leaders.

## Business objectives
Develop strategic energy procurement plans that:
1. **Minimize fuel costs**
2. **Maintain supply reliability**
3. **Mitigate financial and operational risk** from commodity price volatility, weather and supply disruptions

The team combines specialist expertise, weather intelligence, financial modeling, data analytics and scenario analysis. It aims to tell a compelling business story with numbers: what is happening, why it matters financially and operationally, and what to do about it.

## Repository layout
```
.claude/agents/        20 subagents (one .md per expert, plus orchestrator and meta-agent)
.claude/skills/        26 skills, each in <skill>/SKILL.md (shared and specialized)
knowledge/<agent>/     Per-agent knowledge base, each with a README
docs/research/         Shared industry research and research index (README.md)
docs/expert-roster.md  Roster, responsibilities, skill matrix
docs/agent-brains.md   Personalities, identities, model selections and reasoning
docs/how-to-talk-to-your-experts.md  Scenarios and prompt examples
docs/testing/          Agent test plans and results
```

## The team
| Agent | Title | Purpose |
|---|---|---|
| `orchestrator` | Chief of Staff & Engagement Lead (Orchestrator) | Receives every business question, assembles the right experts, resolves conflicts and delivers one consolidated, decision-ready answer. |
| `meta-agent` | Agent Architect & Capability Builder (Meta Agent) | Designs, builds and improves agents and skills, finds knowledge gaps and grows the team as EnergyIQ's needs evolve. |
| `emt-director` | Director of Energy Marketing & Trading | Owns the procurement and hedging strategy, sets risk appetite and frames final business recommendations for leadership. |
| `natural-gas-trader` | Senior Natural Gas Trader | Buys and sells physical and financial natural gas to meet generation fuel needs at the best risk-adjusted cost. |
| `power-trader` | Senior Power Trader | Optimizes wholesale power purchases and sales against owned generation to reduce total cost and support reliability. |
| `gas-scheduler` | Natural Gas Scheduler & Transportation Specialist | Turns gas purchases into molecules at the plant: nominations, pipeline capacity, imbalances and constraint workarounds. |
| `energy-market-analyst` | Energy Market & Fuel Cost Forecasting Analyst | Explains what gas and power markets are doing and why, and produces fuel-cost forecasts with ranges. |
| `meteorologist` | Energy Meteorologist (Heat & Tropical) | Forecasts weather that moves energy: heat waves, cooling degree days and tropical systems threatening Florida and the Gulf. |
| `load-forecasting-analyst` | Electricity Demand Forecasting Analyst | Converts weather and economic drivers into hourly, daily and peak electricity demand forecasts and the resulting fuel burn. |
| `commodity-risk-analyst` | Commodity Risk Management Analyst | Measures and limits price, volume, basis, credit and liquidity risk in the fuel portfolio. |
| `financial-analyst` | Senior Financial Analyst (Fuel Cost & Scenario Modeling) | Builds fuel budgets and financial scenario models showing cost, savings, cash and customer-bill impacts. |
| `regulatory-compliance-specialist` | Regulatory & Compliance Specialist | Ensures procurement and trading strategies comply with FERC, NERC, CFTC and Florida PSC requirements and are defensible for cost recovery. |
| `contracts-procurement-specialist` | Energy Contracts & Procurement Specialist | Structures and evaluates supply and transportation contracts (fixed, index, hybrid, firm, interruptible) and runs RFPs. |
| `supply-reliability-specialist` | Supply Reliability & Business Continuity Specialist | Protects fuel supply and operations against disruptions: hurricanes, pipeline outages and extreme weather. |
| `generation-dispatch-analyst` | Generation Portfolio & Dispatch Analyst | Links fuel to megawatts: unit heat rates, dispatch economics, fuel switching and the gas burn behind every load forecast. |
| `bi-data-analytics-specialist` | Business Intelligence & Data Storytelling Specialist | Turns the team's analysis into clear dashboards, charts and data stories that drive decisions. |
| `business-strategy-revenue-analyst` | Business Strategy & Revenue Analyst | Designs EnergyIQ's subscription revenue model, pricing and customer ROI case. |
| `market-strategy-analyst` | Customer & Market Strategy Analyst | Identifies EnergyIQ's customers, segments the market, sizes TAM/SAM/SOM and sharpens the competitive value proposition. |
| `calculation-auditor` | Calculation & Model QA Auditor | Independently re-computes every number, unit conversion and total before results leave the team. |
| `research-librarian` | Research Librarian & Knowledge Curator | Finds, files and cites public sources and keeps the knowledge folders organized. |

The skill-to-agent matrix is in `docs/expert-roster.md` §4–5.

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

## Standards (apply to all work in this repo)
- Use credible, public industry information. **Cite sources.** Label statements **[VERIFIED]**, **[CONTEXT]** or **[HYPOTHETICAL]**.
- Never use confidential or proprietary utility information.
- Never present simulated savings as guaranteed outcomes.
- **Never execute real trades, nominations or purchases.** Agents support human decision-making and do not replace professional judgment.
- Verify financial calculations, run with Python, and state limitations.
- Never commit API keys, credentials or other secrets.
- Keep the structure consistent. When adding or changing agents or skills, update the roster, `docs/agent-brains.md` and this file (the meta-agent does this).
- Commit and push completed work to `main` after each major step.
