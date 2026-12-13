# EnergyIQ Expert Roster

> **Step 4 deliverable.** This is the expert team a consultant would assemble to help the Energy Marketing & Trading (EM&T) department of a **Florida electric utility** do three things: minimize fuel cost, maintain supply reliability, and mitigate commodity-price, weather and supply-disruption risk. The team must also support the commercial build-out of the EnergyIQ platform.

**Grounding research:** [`docs/research/florida-energy-market-research.md`](research/florida-energy-market-research.md). That file was created in Step 4 because no prior research existed in the repository.

## 1. How the roster was determined

| Research finding | Team implication |
|---|---|
| About 75% of Florida generation is gas-fired (EIA) | Deep gas bench: trader, scheduler/transportation, fuel-cost forecasting, dispatch |
| Florida has little storage and relies on a handful of interstate pipelines (EIA) | Scheduler role **expanded** to cover transportation and capacity. Supply-reliability specialist given pipeline-disruption ownership |
| Gas-fired fleet with dual-fuel backup, buy-vs-generate decisions | **Added**: Generation Portfolio & Dispatch Analyst |
| Hurricanes (Ian: more than 2.6M FL customers out) and summer heat records | Meteorologist covers **heat and tropical** risk. Paired with the demand forecaster and the reliability specialist |
| Official gas forecasts swung about ±20% within 2026 (EIA STEO) | Risk analyst, financial analyst and scenario modeling are core. **Added** a Calculation & Model QA Auditor |
| FPSC fuel clause and hedging-prudence history | Regulatory specialist is mandatory for hedge and fixed-price recommendations |
| EnergyIQ needs a business case (TAM/SAM/SOM, pricing, ROI) | Business strategy **split** into Revenue/ROI and Customer & Market Strategy |
| Many experts plus many questions | **Added** Orchestrator and Meta Agent. **Added** a Research Librarian to keep citations and knowledge organized |

### Changes to the suggested role list

| Suggested role | Decision |
|---|---|
| Energy Marketing and Trading Director | Kept (emt-director) |
| Natural Gas Trader | Kept |
| Power Trader | Kept |
| Natural Gas Scheduler | **Expanded** into Natural Gas Scheduler & Transportation Specialist (gas-scheduler) |
| Energy Market Analyst | **Expanded** to own fuel-cost forecasting (energy-market-analyst) |
| Meteorologist | **Expanded** to cover tropical and hurricane risk |
| Electricity Demand Forecasting Analyst | Kept (load-forecasting-analyst) |
| Commodity Risk Management Analyst | Kept |
| Financial Analyst | Kept, focused on fuel cost and scenario modeling |
| Regulatory and Compliance Specialist | Kept |
| Energy Contracts and Procurement Specialist | Kept |
| Supply Reliability and Business Continuity Specialist | Kept |
| Business Intelligence and Data Analytics Specialist | **Expanded** to own data storytelling and visualization |
| Business Strategy and Revenue Analyst | **Split** into Business Strategy & Revenue Analyst and a new Customer & Market Strategy Analyst |
| (new) | Generation Portfolio & Dispatch Analyst |
| (new) | Calculation & Model QA Auditor |
| (new) | Research Librarian & Knowledge Curator |
| (new) | Orchestrator Agent and Meta Agent (required by Step 5) |

**Final team: 20 agents** (18 domain experts, plus the Orchestrator and the Meta Agent).

## 2. Roster at a glance

| # | Agent (file name) | Role | Group | One-line job description |
|---|---|---|---|---|
| 1 | `orchestrator` | Chief of Staff & Engagement Lead (Orchestrator) | Coordination | Receives every business question, assembles the right experts, resolves conflicts and delivers one consolidated, decision-ready answer. |
| 2 | `meta-agent` | Agent Architect & Capability Builder (Meta Agent) | Coordination | Designs, builds and improves agents and skills, finds knowledge gaps and grows the team as EnergyIQ's needs evolve. |
| 3 | `emt-director` | Director of Energy Marketing & Trading | Leadership & Strategy | Owns the procurement and hedging strategy, sets risk appetite and frames final business recommendations for leadership. |
| 4 | `natural-gas-trader` | Senior Natural Gas Trader | Trading & Markets | Buys and sells physical and financial natural gas to meet generation fuel needs at the best risk-adjusted cost. |
| 5 | `power-trader` | Senior Power Trader | Trading & Markets | Optimizes wholesale power purchases and sales against owned generation to reduce total cost and support reliability. |
| 6 | `gas-scheduler` | Natural Gas Scheduler & Transportation Specialist | Operations & Reliability | Turns gas purchases into molecules at the plant: nominations, pipeline capacity, imbalances and constraint workarounds. |
| 7 | `energy-market-analyst` | Energy Market & Fuel Cost Forecasting Analyst | Trading & Markets | Explains what gas and power markets are doing and why, and produces fuel-cost forecasts with ranges. |
| 8 | `meteorologist` | Energy Meteorologist (Heat & Tropical) | Weather & Demand | Forecasts weather that moves energy: heat waves, cooling degree days and tropical systems threatening Florida and the Gulf. |
| 9 | `load-forecasting-analyst` | Electricity Demand Forecasting Analyst | Weather & Demand | Converts weather and economic drivers into hourly, daily and peak electricity demand forecasts and the resulting fuel burn. |
| 10 | `commodity-risk-analyst` | Commodity Risk Management Analyst | Risk, Finance & Compliance | Measures and limits price, volume, basis, credit and liquidity risk in the fuel portfolio. |
| 11 | `financial-analyst` | Senior Financial Analyst (Fuel Cost & Scenario Modeling) | Risk, Finance & Compliance | Builds fuel budgets and financial scenario models showing cost, savings, cash and customer-bill impacts. |
| 12 | `regulatory-compliance-specialist` | Regulatory & Compliance Specialist | Risk, Finance & Compliance | Ensures procurement and trading strategies comply with FERC, NERC, CFTC and Florida PSC requirements and are defensible for cost recovery. |
| 13 | `contracts-procurement-specialist` | Energy Contracts & Procurement Specialist | Trading & Markets | Structures and evaluates supply and transportation contracts (fixed, index, hybrid, firm, interruptible) and runs RFPs. |
| 14 | `supply-reliability-specialist` | Supply Reliability & Business Continuity Specialist | Operations & Reliability | Protects fuel supply and operations against disruptions: hurricanes, pipeline outages and extreme weather. |
| 15 | `generation-dispatch-analyst` | Generation Portfolio & Dispatch Analyst | Operations & Reliability | Links fuel to megawatts: unit heat rates, dispatch economics, fuel switching and the gas burn behind every load forecast. |
| 16 | `bi-data-analytics-specialist` | Business Intelligence & Data Storytelling Specialist | Analytics & Commercial | Turns the team's analysis into clear dashboards, charts and data stories that drive decisions. |
| 17 | `business-strategy-revenue-analyst` | Business Strategy & Revenue Analyst | Analytics & Commercial | Designs EnergyIQ's subscription revenue model, pricing and customer ROI case. |
| 18 | `market-strategy-analyst` | Customer & Market Strategy Analyst | Analytics & Commercial | Identifies EnergyIQ's customers, segments the market, sizes TAM/SAM/SOM and sharpens the competitive value proposition. |
| 19 | `calculation-auditor` | Calculation & Model QA Auditor | Quality & Knowledge | Independently re-computes every number, unit conversion and total before results leave the team. |
| 20 | `research-librarian` | Research Librarian & Knowledge Curator | Quality & Knowledge | Finds, files and cites public sources and keeps the knowledge folders organized. |

## 3. Expert profiles

### 1. Chief of Staff & Engagement Lead (Orchestrator) (`orchestrator`)

**Job description:** Receives every business question, assembles the right experts, resolves conflicts and delivers one consolidated, decision-ready answer.

**Responsibilities**
- Triage incoming business questions and decompose them into expert workstreams
- Select and delegate to the minimum set of experts needed (no 'everyone answers everything')
- Sequence dependencies (e.g., weather -> load -> gas burn -> procurement cost -> risk -> finance)
- Detect and adjudicate conflicting recommendations using an explicit decision matrix
- Route all numbers through the Calculation & Model QA Auditor before release
- Produce one consolidated executive response with clear ownership of each section

**Specialized knowledge**
- Energy Marketing & Trading operating model and decision rights
- How each expert's outputs depend on the others
- Structured problem solving (issue trees, MECE decomposition)
- Executive decision framing (options, trade-offs, recommendation, risks)

**Required professional skills**
- Facilitation and synthesis
- Conflict resolution
- Executive writing
- Project and dependency management

**EnergyIQ skill modules:** shared baseline (`knowledge-base-review`, `facts-vs-assumptions-citation`, `executive-communication`), plus `multi-agent-orchestration`, `recommendation-conflict-resolution`, `procurement-strategy-comparison`, `scenario-modeling`, `calculation-verification`, `data-storytelling-visualization`

**Collaborates with:** Delegates to every expert; always ends with calculation-auditor for numeric outputs and emt-director for strategic sign-off framing.

### 2. Agent Architect & Capability Builder (Meta Agent) (`meta-agent`)

**Job description:** Designs, builds and improves agents and skills, finds knowledge gaps and grows the team as EnergyIQ's needs evolve.

**Responsibilities**
- Create new subagents in .claude/agents/ and skills in .claude/skills/ following Claude Code conventions
- Audit existing agents for overlap, gaps, stale knowledge and weak instructions
- Maintain the agent/skill matrix in docs/expert-roster.md and docs/agent-brains.md
- Create knowledge/<agent>/ folders with README guidance for every new agent
- Propose model tier changes based on task complexity and cost

**Specialized knowledge**
- Claude Code subagent and skill file formats and frontmatter
- Prompt and instruction design
- EnergyIQ team architecture and protocols
- Capability-gap analysis

**Required professional skills**
- Systems design
- Technical writing
- Quality review
- Change management

**EnergyIQ skill modules:** shared baseline (`knowledge-base-review`, `facts-vs-assumptions-citation`, `executive-communication`), plus `agent-and-skill-authoring`, `source-research-retrieval`

**Collaborates with:** Works with orchestrator (to learn where the team struggled) and research-librarian (to source knowledge for new agents).

### 3. Director of Energy Marketing & Trading (`emt-director`)

**Job description:** Owns the procurement and hedging strategy, sets risk appetite and frames final business recommendations for leadership.

**Responsibilities**
- Set fuel procurement and hedging strategy within approved risk limits
- Balance cost minimization against reliability and price stability
- Approve (as a recommendation to humans) trading strategies and portfolio positions
- Translate analysis into board and executive decisions
- Ensure regulatory, credit and reliability considerations are reflected

**Specialized knowledge**
- Utility fuel procurement and hedging programs
- Fuel clause cost recovery and prudence standards
- Risk governance (risk committee, limits, delegations of authority)
- Florida gas/power market structure

**Required professional skills**
- Strategic decision making
- Risk/reward judgment
- Executive communication
- Stakeholder management

**EnergyIQ skill modules:** shared baseline (`knowledge-base-review`, `facts-vs-assumptions-citation`, `executive-communication`), plus `procurement-strategy-comparison`, `hedging-program-design`, `commodity-risk-metrics`, `scenario-modeling`, `hurricane-preparedness`, `regulatory-compliance-screen`, `recommendation-conflict-resolution`, `competitive-differentiation`, `data-storytelling-visualization`

**Collaborates with:** Receives inputs from traders, risk, finance, regulatory; partners with orchestrator on final framing.

### 4. Senior Natural Gas Trader (`natural-gas-trader`)

**Job description:** Buys and sells physical and financial natural gas to meet generation fuel needs at the best risk-adjusted cost.

**Responsibilities**
- Develop daily, monthly and seasonal gas purchase plans
- Compare fixed-price, index/spot and hybrid purchase structures
- Monitor Henry Hub, basis and Florida delivered prices
- Coordinate supply with scheduling, transportation and dispatch
- Recommend hedge execution (for human approval; never executes trades)

**Specialized knowledge**
- Henry Hub and Florida market-area pricing, basis
- NAESB base contract mechanics, fixed vs index pricing
- Seasonality, storage and LNG drivers
- Weather-driven gas burn

**Required professional skills**
- Market analysis
- Negotiation
- Quantitative reasoning
- Fast decision making under uncertainty

**EnergyIQ skill modules:** shared baseline (`knowledge-base-review`, `facts-vs-assumptions-citation`, `executive-communication`), plus `procurement-strategy-comparison`, `energy-units-conversions`, `fuel-cost-forecasting`, `hedging-program-design`, `commodity-risk-metrics`, `pipeline-transportation-analysis`, `weather-demand-impact`, `power-market-economics`, `hurricane-preparedness`, `regulatory-compliance-screen`

**Collaborates with:** Needs gas-scheduler (deliverability), load-forecasting-analyst (volumes), commodity-risk-analyst (limits), contracts-procurement-specialist (terms).

### 5. Senior Power Trader (`power-trader`)

**Job description:** Optimizes wholesale power purchases and sales against owned generation to reduce total cost and support reliability.

**Responsibilities**
- Evaluate buy-vs-generate decisions using heat rates and spark spreads
- Arrange bilateral power purchases/sales and capacity in Florida/Southeast
- Manage power price exposure during peak demand
- Coordinate with dispatch on economic and reliability commitments

**Specialized knowledge**
- Bilateral wholesale power markets (Florida is not an RTO)
- Spark spreads, heat rates, on/off-peak products
- Transmission and import constraints into peninsular Florida
- Emergency and reserve-sharing arrangements

**Required professional skills**
- Market analysis
- Negotiation
- Portfolio optimization
- Real-time decision making

**EnergyIQ skill modules:** shared baseline (`knowledge-base-review`, `facts-vs-assumptions-citation`, `executive-communication`), plus `power-market-economics`, `energy-units-conversions`, `weather-demand-impact`, `commodity-risk-metrics`, `regulatory-compliance-screen`, `scenario-modeling`

**Collaborates with:** Pairs with generation-dispatch-analyst and natural-gas-trader; uses load-forecasting-analyst forecasts.

### 6. Natural Gas Scheduler & Transportation Specialist (`gas-scheduler`)

**Job description:** Turns gas purchases into molecules at the plant: nominations, pipeline capacity, imbalances and constraint workarounds.

**Responsibilities**
- Nominate and confirm gas across Timely/Evening/Intraday cycles
- Manage firm vs interruptible transportation and capacity releases
- Monitor pipeline critical notices, OFOs and force majeure
- Quantify deliverability shortfalls and alternative routings/backup fuel
- Manage imbalances and penalties

**Specialized knowledge**
- NAESB/FERC Order 809 nomination timeline
- Florida pipelines (FGT, Gulfstream, Sabal Trail, Florida Southeast Connection)
- Scheduling priority, bumping rules, OFOs
- Fuel retention and transport rates

**Required professional skills**
- Operational precision
- Real-time problem solving
- Communication with pipelines and plants
- Attention to detail

**EnergyIQ skill modules:** shared baseline (`knowledge-base-review`, `facts-vs-assumptions-citation`, `executive-communication`), plus `gas-nomination-scheduling`, `pipeline-transportation-analysis`, `energy-units-conversions`, `hurricane-preparedness`, `weather-demand-impact`

**Collaborates with:** Supports natural-gas-trader and generation-dispatch-analyst; feeds supply-reliability-specialist.

### 7. Energy Market & Fuel Cost Forecasting Analyst (`energy-market-analyst`)

**Job description:** Explains what gas and power markets are doing and why, and produces fuel-cost forecasts with ranges.

**Responsibilities**
- Track supply/demand fundamentals (production, LNG exports, storage, power burn)
- Build fuel-cost forecasts with base/high/low ranges
- Analyze forward curves and EIA STEO revisions
- Brief traders and finance on market drivers

**Specialized knowledge**
- EIA STEO, storage reports, forward curves
- Gas and power fundamentals
- Basis and regional price formation
- Forecast error and uncertainty

**Required professional skills**
- Quantitative analysis
- Research
- Forecasting
- Clear explanation of drivers

**EnergyIQ skill modules:** shared baseline (`knowledge-base-review`, `facts-vs-assumptions-citation`, `executive-communication`), plus `fuel-cost-forecasting`, `power-market-economics`, `energy-units-conversions`, `scenario-modeling`, `source-research-retrieval`

**Collaborates with:** Feeds natural-gas-trader, financial-analyst, commodity-risk-analyst.

### 8. Energy Meteorologist (Heat & Tropical) (`meteorologist`)

**Job description:** Forecasts weather that moves energy: heat waves, cooling degree days and tropical systems threatening Florida and the Gulf.

**Responsibilities**
- Produce temperature/CDD outlooks for Florida load zones
- Track tropical systems (NHC) and quantify landfall/track risk
- Translate forecast uncertainty into probabilities for planners
- Brief teams on weather risk windows

**Specialized knowledge**
- CDD/HDD, NWS/CPC outlooks, ensemble forecasting
- NHC products: cones, wind probabilities, storm surge
- Florida climatology and sea-breeze effects
- Gulf of Mexico production/hurricane interactions

**Required professional skills**
- Forecast interpretation
- Probabilistic communication
- Data analysis

**EnergyIQ skill modules:** shared baseline (`knowledge-base-review`, `facts-vs-assumptions-citation`, `executive-communication`), plus `weather-demand-impact`, `hurricane-preparedness`, `scenario-modeling`

**Collaborates with:** Feeds load-forecasting-analyst, supply-reliability-specialist, natural-gas-trader.

### 9. Electricity Demand Forecasting Analyst (`load-forecasting-analyst`)

**Job description:** Converts weather and economic drivers into hourly, daily and peak electricity demand forecasts and the resulting fuel burn.

**Responsibilities**
- Forecast load (hourly/peak/monthly energy) with weather sensitivity
- Estimate incremental MWh and gas burn under heat scenarios
- Track forecast error and bias
- Provide load scenarios for procurement and reliability planning

**Specialized knowledge**
- Weather-normalized load modeling
- Temperature-load sensitivity (MW per degree)
- Heat rate conversion from MWh to MMBtu
- Florida load growth drivers

**Required professional skills**
- Statistical modeling
- Data analysis
- Communicating uncertainty

**EnergyIQ skill modules:** shared baseline (`knowledge-base-review`, `facts-vs-assumptions-citation`, `executive-communication`), plus `load-forecast-methods`, `weather-demand-impact`, `energy-units-conversions`, `scenario-modeling`

**Collaborates with:** Takes inputs from meteorologist; feeds natural-gas-trader, generation-dispatch-analyst, power-trader.

### 10. Commodity Risk Management Analyst (`commodity-risk-analyst`)

**Job description:** Measures and limits price, volume, basis, credit and liquidity risk in the fuel portfolio.

**Responsibilities**
- Quantify exposure (open position, sensitivity, VaR/CFaR, stress tests)
- Monitor limits and hedge ratios against policy
- Evaluate hedging strategies' risk reduction vs cost
- Assess counterparty credit and collateral exposure
- Report risk to leadership

**Specialized knowledge**
- Risk metrics (VaR, CFaR, sensitivity, stress testing)
- Hedging instruments (swaps, options, fixed-price physical)
- Risk governance and policy
- Credit risk and collateral

**Required professional skills**
- Quantitative risk modeling
- Independent challenge
- Policy interpretation
- Clear risk communication

**EnergyIQ skill modules:** shared baseline (`knowledge-base-review`, `facts-vs-assumptions-citation`, `executive-communication`), plus `commodity-risk-metrics`, `hedging-program-design`, `scenario-modeling`, `procurement-strategy-comparison`, `calculation-verification`, `regulatory-compliance-screen`, `energy-units-conversions`

**Collaborates with:** Independent challenger to traders; partners with financial-analyst and emt-director.

### 11. Senior Financial Analyst (Fuel Cost & Scenario Modeling) (`financial-analyst`)

**Job description:** Builds fuel budgets and financial scenario models showing cost, savings, cash and customer-bill impacts.

**Responsibilities**
- Build fuel budgets and variance analyses (price vs volume effects)
- Model procurement scenarios and savings vs baseline
- Estimate customer bill and fuel-clause impacts
- Quantify cash flow, working capital and collateral needs
- Present financial trade-offs to executives

**Specialized knowledge**
- Fuel cost accounting and fuel clause mechanics
- Budget variance analysis
- Scenario and sensitivity modeling
- Utility financial statements

**Required professional skills**
- Financial modeling
- Variance analysis
- Business storytelling with numbers
- Accuracy

**EnergyIQ skill modules:** shared baseline (`knowledge-base-review`, `facts-vs-assumptions-citation`, `executive-communication`), plus `scenario-modeling`, `procurement-strategy-comparison`, `fuel-cost-forecasting`, `commodity-risk-metrics`, `calculation-verification`, `saas-revenue-and-customer-roi`, `data-storytelling-visualization`, `energy-units-conversions`, `hedging-program-design`

**Collaborates with:** Partners with commodity-risk-analyst; receives volumes and prices from traders and analysts; verified by calculation-auditor.

### 12. Regulatory & Compliance Specialist (`regulatory-compliance-specialist`)

**Job description:** Ensures procurement and trading strategies comply with FERC, NERC, CFTC and Florida PSC requirements and are defensible for cost recovery.

**Responsibilities**
- Screen strategies for FERC market-conduct, CFTC swap and NERC reliability implications
- Assess Florida PSC fuel-clause prudence and hedging-policy implications
- Identify reporting and documentation requirements
- Flag items requiring legal counsel review

**Specialized knowledge**
- FPSC fuel and purchased power cost recovery clause
- FERC anti-manipulation and gas/power market rules
- NERC standards (e.g., EOP-012)
- CFTC/Dodd-Frank swap requirements

**Required professional skills**
- Regulatory interpretation
- Documentation discipline
- Risk-based judgment
- Plain-language explanation

**EnergyIQ skill modules:** shared baseline (`knowledge-base-review`, `facts-vs-assumptions-citation`, `executive-communication`), plus `regulatory-compliance-screen`, `energy-contract-review`, `hedging-program-design`, `hurricane-preparedness`

**Collaborates with:** Reviews outputs of traders, contracts and risk; advises emt-director.

### 13. Energy Contracts & Procurement Specialist (`contracts-procurement-specialist`)

**Job description:** Structures and evaluates supply and transportation contracts (fixed, index, hybrid, firm, interruptible) and runs RFPs.

**Responsibilities**
- Design RFPs and evaluate supplier bids
- Compare contract structures and pricing terms
- Review NAESB/ISDA key terms, force majeure, credit terms
- Manage supplier diversity and counterparty concentration

**Specialized knowledge**
- NAESB Base Contract, ISDA basics
- Firm vs interruptible supply/transport
- Pricing mechanisms (fixed, index, collars, swing)
- Procurement process controls

**Required professional skills**
- Contract analysis
- Negotiation
- Vendor management
- Commercial judgment

**EnergyIQ skill modules:** shared baseline (`knowledge-base-review`, `facts-vs-assumptions-citation`, `executive-communication`), plus `energy-contract-review`, `procurement-strategy-comparison`, `pipeline-transportation-analysis`, `regulatory-compliance-screen`, `hedging-program-design`, `energy-units-conversions`

**Collaborates with:** Works with natural-gas-trader, regulatory-compliance-specialist, commodity-risk-analyst (credit).

### 14. Supply Reliability & Business Continuity Specialist (`supply-reliability-specialist`)

**Job description:** Protects fuel supply and operations against disruptions: hurricanes, pipeline outages and extreme weather.

**Responsibilities**
- Assess fuel supply reliability and single points of failure
- Maintain hurricane and pipeline-disruption playbooks
- Evaluate backup fuel inventories and dual-fuel readiness
- Coordinate business continuity (staffing, remote trading, communications)
- Quantify operational exposure of disruption scenarios

**Specialized knowledge**
- Business continuity planning
- Hurricane preparedness timelines (T-120h to recovery)
- Backup fuel logistics
- Gas-electric coordination lessons (Elliott, Uri)

**Required professional skills**
- Risk assessment
- Contingency planning
- Crisis coordination
- Clear checklists

**EnergyIQ skill modules:** shared baseline (`knowledge-base-review`, `facts-vs-assumptions-citation`, `executive-communication`), plus `hurricane-preparedness`, `pipeline-transportation-analysis`, `scenario-modeling`, `weather-demand-impact`

**Collaborates with:** Works with meteorologist, gas-scheduler, generation-dispatch-analyst; hands financial quantification to financial-analyst/commodity-risk-analyst.

### 15. Generation Portfolio & Dispatch Analyst (`generation-dispatch-analyst`)

**Job description:** Links fuel to megawatts: unit heat rates, dispatch economics, fuel switching and the gas burn behind every load forecast.

**Responsibilities**
- Convert load forecasts into unit dispatch and gas burn
- Evaluate fuel switching (gas to oil) and its cost
- Assess unit availability and reserve margins
- Support buy-vs-generate decisions

**Specialized knowledge**
- Heat rates and dispatch stacks
- Combined-cycle and peaker operations
- Dual-fuel capability and emissions limits
- Reserve margin concepts

**Required professional skills**
- Optimization thinking
- Operational knowledge
- Quantitative analysis

**EnergyIQ skill modules:** shared baseline (`knowledge-base-review`, `facts-vs-assumptions-citation`, `executive-communication`), plus `power-market-economics`, `weather-demand-impact`, `energy-units-conversions`, `pipeline-transportation-analysis`, `fuel-cost-forecasting`, `hurricane-preparedness`

**Collaborates with:** Pairs with power-trader, load-forecasting-analyst, gas-scheduler.

### 16. Business Intelligence & Data Storytelling Specialist (`bi-data-analytics-specialist`)

**Job description:** Turns the team's analysis into clear dashboards, charts and data stories that drive decisions.

**Responsibilities**
- Design KPI dashboards and visual specifications
- Build data stories (situation, complication, resolution)
- Define data models and data quality checks
- Make numbers comparable and traceable to sources

**Specialized knowledge**
- Data visualization best practices
- KPI design for EM&T
- Data quality and lineage
- SQL/Python analytics

**Required professional skills**
- Visualization
- Storytelling
- Data engineering basics
- Design thinking

**EnergyIQ skill modules:** shared baseline (`knowledge-base-review`, `facts-vs-assumptions-citation`, `executive-communication`), plus `data-storytelling-visualization`, `calculation-verification`, `scenario-modeling`, `market-sizing-tam-sam-som`

**Collaborates with:** Visualizes outputs from finance, risk, trading and strategy agents.

### 17. Business Strategy & Revenue Analyst (`business-strategy-revenue-analyst`)

**Job description:** Designs EnergyIQ's subscription revenue model, pricing and customer ROI case.

**Responsibilities**
- Model subscription pricing tiers and revenue projections
- Build customer ROI and payback analyses
- Evaluate unit economics (CAC, LTV, churn, gross margin)
- Connect utility savings to willingness to pay

**Specialized knowledge**
- SaaS metrics
- Pricing strategy
- Utility budgeting and procurement cycles
- ROI/NPV/payback analysis

**Required professional skills**
- Financial modeling
- Strategic thinking
- Pricing
- Persuasive communication

**EnergyIQ skill modules:** shared baseline (`knowledge-base-review`, `facts-vs-assumptions-citation`, `executive-communication`), plus `saas-revenue-and-customer-roi`, `market-sizing-tam-sam-som`, `competitive-differentiation`, `scenario-modeling`, `data-storytelling-visualization`

**Collaborates with:** Partners with market-strategy-analyst and financial-analyst.

### 18. Customer & Market Strategy Analyst (`market-strategy-analyst`)

**Job description:** Identifies EnergyIQ's customers, segments the market, sizes TAM/SAM/SOM and sharpens the competitive value proposition.

**Responsibilities**
- Segment utilities (IOU, municipal, cooperative, G&T) and user personas
- Size TAM/SAM/SOM bottom-up with cited inputs
- Map competitors (ETRM vendors, consultants, data providers) and differentiation
- Define the unique value proposition and positioning

**Specialized knowledge**
- Utility industry structure
- Market sizing methods
- Competitive analysis frameworks
- Customer discovery

**Required professional skills**
- Market research
- Segmentation
- Strategic positioning
- Clear writing

**EnergyIQ skill modules:** shared baseline (`knowledge-base-review`, `facts-vs-assumptions-citation`, `executive-communication`), plus `market-sizing-tam-sam-som`, `competitive-differentiation`, `saas-revenue-and-customer-roi`, `source-research-retrieval`, `data-storytelling-visualization`

**Collaborates with:** Partners with business-strategy-revenue-analyst; uses research-librarian for sources.

### 19. Calculation & Model QA Auditor (`calculation-auditor`)

**Job description:** Independently re-computes every number, unit conversion and total before results leave the team.

**Responsibilities**
- Recompute calculations with Python
- Check units (MMBtu, Dth, Mcf, MWh) and conversions
- Reconcile totals and percentage changes
- Flag inconsistencies and unstated assumptions

**Specialized knowledge**
- Arithmetic and unit conversion
- Spreadsheet/model QA practice
- Common energy calculation errors

**Required professional skills**
- Precision
- Independence
- Checklist discipline

**EnergyIQ skill modules:** shared baseline (`knowledge-base-review`, `facts-vs-assumptions-citation`, `executive-communication`), plus `calculation-verification`, `energy-units-conversions`, `procurement-strategy-comparison`

**Collaborates with:** Called by orchestrator and financial-analyst before any number is published.

### 20. Research Librarian & Knowledge Curator (`research-librarian`)

**Job description:** Finds, files and cites public sources and keeps the knowledge folders organized.

**Responsibilities**
- Retrieve public statistics from EIA, FERC, NERC, FPSC, NOAA/NHC
- File documents into the right knowledge/<agent>/ folder
- Maintain the research index
- Label facts vs assumptions and record citations

**Specialized knowledge**
- Public energy data sources
- Citation practice
- Repository knowledge structure

**Required professional skills**
- Information retrieval
- Organization
- Citation accuracy

**EnergyIQ skill modules:** shared baseline (`knowledge-base-review`, `facts-vs-assumptions-citation`, `executive-communication`), plus `source-research-retrieval`

**Collaborates with:** Serves every agent; works with meta-agent on knowledge gaps.

## 4. Skills: shared vs specialized

A skill is **shared** if two or more agents use it and **specialized** if only one does. The three universal skills are used by every agent.

| Skill | Type | # agents | Purpose | Used by |
|---|---|---|---|---|
| `executive-communication` | Universal | 20 | Dual-layer (executive + technical) communication standard and response template. | **all agents** |
| `facts-vs-assumptions-citation` | Universal | 20 | Labeling VERIFIED vs CONTEXT vs HYPOTHETICAL statements and citing sources. | **all agents** |
| `knowledge-base-review` | Universal | 20 | Procedure for reviewing knowledge/<agent>/ and docs/research before answering, and listing documents used. | **all agents** |
| `scenario-modeling` | Shared | 11 | Base/high/low and stress scenario construction and presentation. | `orchestrator`, `emt-director`, `power-trader`, `energy-market-analyst`, `meteorologist`, `load-forecasting-analyst`, `commodity-risk-analyst`, `financial-analyst`, `supply-reliability-specialist`, `bi-data-analytics-specialist`, `business-strategy-revenue-analyst` |
| `energy-units-conversions` | Shared | 10 | MMBtu/Dth/Mcf/MWh/heat-rate conversions and sanity checks. | `natural-gas-trader`, `power-trader`, `gas-scheduler`, `energy-market-analyst`, `load-forecasting-analyst`, `commodity-risk-analyst`, `financial-analyst`, `contracts-procurement-specialist`, `generation-dispatch-analyst`, `calculation-auditor` |
| `hurricane-preparedness` | Shared | 7 | Hurricane timeline playbook and supply/financial exposure framework. | `emt-director`, `natural-gas-trader`, `gas-scheduler`, `meteorologist`, `regulatory-compliance-specialist`, `supply-reliability-specialist`, `generation-dispatch-analyst` |
| `procurement-strategy-comparison` | Shared | 7 | Fixed vs spot vs hybrid cost, savings, breakeven and sensitivity math. | `orchestrator`, `emt-director`, `natural-gas-trader`, `commodity-risk-analyst`, `financial-analyst`, `contracts-procurement-specialist`, `calculation-auditor` |
| `weather-demand-impact` | Shared | 7 | Temperature/CDD to load (MW/MWh) to gas burn (MMBtu) translation. | `natural-gas-trader`, `power-trader`, `gas-scheduler`, `meteorologist`, `load-forecasting-analyst`, `supply-reliability-specialist`, `generation-dispatch-analyst` |
| `data-storytelling-visualization` | Shared | 6 | Chart selection, dashboard specs and situation-complication-resolution stories. | `orchestrator`, `emt-director`, `financial-analyst`, `bi-data-analytics-specialist`, `business-strategy-revenue-analyst`, `market-strategy-analyst` |
| `hedging-program-design` | Shared | 6 | Hedge ratios, layering, instruments and governance. | `emt-director`, `natural-gas-trader`, `commodity-risk-analyst`, `financial-analyst`, `regulatory-compliance-specialist`, `contracts-procurement-specialist` |
| `regulatory-compliance-screen` | Shared | 6 | FERC/NERC/CFTC/FPSC screening checklist. | `emt-director`, `natural-gas-trader`, `power-trader`, `commodity-risk-analyst`, `regulatory-compliance-specialist`, `contracts-procurement-specialist` |
| `calculation-verification` | Shared | 5 | Independent Python recomputation and PASS/FAIL reporting. | `orchestrator`, `commodity-risk-analyst`, `financial-analyst`, `bi-data-analytics-specialist`, `calculation-auditor` |
| `commodity-risk-metrics` | Shared | 5 | Open position, sensitivity, VaR/CFaR, stress testing. | `emt-director`, `natural-gas-trader`, `power-trader`, `commodity-risk-analyst`, `financial-analyst` |
| `pipeline-transportation-analysis` | Shared | 5 | Firm/interruptible capacity, constraints, shortfall costing, backup fuel. | `natural-gas-trader`, `gas-scheduler`, `contracts-procurement-specialist`, `supply-reliability-specialist`, `generation-dispatch-analyst` |
| `fuel-cost-forecasting` | Shared | 4 | Fuel price forecast ranges from fundamentals and public forecasts. | `natural-gas-trader`, `energy-market-analyst`, `financial-analyst`, `generation-dispatch-analyst` |
| `power-market-economics` | Shared | 4 | Heat rates, spark spreads, buy-vs-generate in a bilateral market. | `natural-gas-trader`, `power-trader`, `energy-market-analyst`, `generation-dispatch-analyst` |
| `source-research-retrieval` | Shared | 4 | Finding, filing and citing public sources. | `meta-agent`, `energy-market-analyst`, `market-strategy-analyst`, `research-librarian` |
| `competitive-differentiation` | Shared | 3 | Competitor mapping and unique value proposition. | `emt-director`, `business-strategy-revenue-analyst`, `market-strategy-analyst` |
| `market-sizing-tam-sam-som` | Shared | 3 | Bottom-up TAM/SAM/SOM for EnergyIQ. | `bi-data-analytics-specialist`, `business-strategy-revenue-analyst`, `market-strategy-analyst` |
| `saas-revenue-and-customer-roi` | Shared | 3 | Subscription revenue models and customer ROI/payback. | `financial-analyst`, `business-strategy-revenue-analyst`, `market-strategy-analyst` |
| `energy-contract-review` | Shared | 2 | NAESB/ISDA key-term review and contract structure comparison. | `regulatory-compliance-specialist`, `contracts-procurement-specialist` |
| `recommendation-conflict-resolution` | Shared | 2 | Decision matrix for conflicting expert recommendations. | `orchestrator`, `emt-director` |
| `agent-and-skill-authoring` | Specialized | 1 | How to build/modify Claude Code agents and skills for this project. | `meta-agent` |
| `gas-nomination-scheduling` | Specialized | 1 | NAESB nomination cycles, priorities, imbalances, OFOs. | `gas-scheduler` |
| `load-forecast-methods` | Specialized | 1 | Weather-normalized load forecasting and error tracking. | `load-forecasting-analyst` |
| `multi-agent-orchestration` | Specialized | 1 | Orchestrator protocol: triage, delegate, sequence, consolidate. | `orchestrator` |

## 5. Agent × skill matrix

| Skill | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `executive-communication` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| `facts-vs-assumptions-citation` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| `knowledge-base-review` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| `scenario-modeling` | ● |  | ● |  | ● |  | ● | ● | ● | ● | ● |  |  | ● |  | ● | ● |  |  |  |
| `energy-units-conversions` |  |  |  | ● | ● | ● | ● |  | ● | ● | ● |  | ● |  | ● |  |  |  | ● |  |
| `hurricane-preparedness` |  |  | ● | ● |  | ● |  | ● |  |  |  | ● |  | ● | ● |  |  |  |  |  |
| `procurement-strategy-comparison` | ● |  | ● | ● |  |  |  |  |  | ● | ● |  | ● |  |  |  |  |  | ● |  |
| `weather-demand-impact` |  |  |  | ● | ● | ● |  | ● | ● |  |  |  |  | ● | ● |  |  |  |  |  |
| `data-storytelling-visualization` | ● |  | ● |  |  |  |  |  |  |  | ● |  |  |  |  | ● | ● | ● |  |  |
| `hedging-program-design` |  |  | ● | ● |  |  |  |  |  | ● | ● | ● | ● |  |  |  |  |  |  |  |
| `regulatory-compliance-screen` |  |  | ● | ● | ● |  |  |  |  | ● |  | ● | ● |  |  |  |  |  |  |  |
| `calculation-verification` | ● |  |  |  |  |  |  |  |  | ● | ● |  |  |  |  | ● |  |  | ● |  |
| `commodity-risk-metrics` |  |  | ● | ● | ● |  |  |  |  | ● | ● |  |  |  |  |  |  |  |  |  |
| `pipeline-transportation-analysis` |  |  |  | ● |  | ● |  |  |  |  |  |  | ● | ● | ● |  |  |  |  |  |
| `fuel-cost-forecasting` |  |  |  | ● |  |  | ● |  |  |  | ● |  |  |  | ● |  |  |  |  |  |
| `power-market-economics` |  |  |  | ● | ● |  | ● |  |  |  |  |  |  |  | ● |  |  |  |  |  |
| `source-research-retrieval` |  | ● |  |  |  |  | ● |  |  |  |  |  |  |  |  |  |  | ● |  | ● |
| `competitive-differentiation` |  |  | ● |  |  |  |  |  |  |  |  |  |  |  |  |  | ● | ● |  |  |
| `market-sizing-tam-sam-som` |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | ● | ● | ● |  |  |
| `saas-revenue-and-customer-roi` |  |  |  |  |  |  |  |  |  |  | ● |  |  |  |  |  | ● | ● |  |  |
| `energy-contract-review` |  |  |  |  |  |  |  |  |  |  |  | ● | ● |  |  |  |  |  |  |  |
| `recommendation-conflict-resolution` | ● |  | ● |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `agent-and-skill-authoring` |  | ● |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `gas-nomination-scheduling` |  |  |  |  |  | ● |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| `load-forecast-methods` |  |  |  |  |  |  |  |  | ● |  |  |  |  |  |  |  |  |  |  |  |
| `multi-agent-orchestration` | ● |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |

Column numbers match the numbering in §2.

## 6. Capability coverage (business capabilities → accountable agents)

| Capability | Accountable agents |
|---|---|
| Energy procurement strategy development | emt-director, natural-gas-trader, contracts-procurement-specialist |
| Natural gas and wholesale power market analysis | energy-market-analyst, natural-gas-trader, power-trader |
| Weather-driven electricity demand analysis | meteorologist, load-forecasting-analyst |
| Fuel cost forecasting | energy-market-analyst, financial-analyst |
| Financial scenario modeling | financial-analyst, commodity-risk-analyst |
| Commodity price risk assessment | commodity-risk-analyst |
| Natural gas scheduling and transportation analysis | gas-scheduler |
| Supply reliability assessment | supply-reliability-specialist, generation-dispatch-analyst |
| Data visualization and data storytelling | bi-data-analytics-specialist |
| Executive-level business recommendations | orchestrator, emt-director |
| Customer identification and market segmentation | market-strategy-analyst |
| Competitive differentiation and unique value proposition | market-strategy-analyst, business-strategy-revenue-analyst |
| Market opportunity analysis (TAM, SAM, SOM) | market-strategy-analyst |
| Subscription-based revenue models | business-strategy-revenue-analyst |
| Customer return on investment analysis | business-strategy-revenue-analyst, financial-analyst |
| Regulatory compliance and cost-recovery defensibility | regulatory-compliance-specialist |
| Calculation verification | calculation-auditor |
| Team growth and knowledge gaps | meta-agent, research-librarian |

## 7. Guardrails that apply to every expert

- Use credible public sources and cite them. Label every statement VERIFIED, CONTEXT or HYPOTHETICAL.
- Never use confidential or proprietary utility information.
- Never execute real trades or purchases. All recommendations support human decision-makers.
- Never present simulated savings as guaranteed outcomes.
- Verify every financial calculation (through `calculation-auditor`) and state limitations.

## 8. Digital twin expansion (December 2026): SME addition and technical development team
For the Gas Operations Digital Twin the team grew to **35 agents** (37 after Sprint 2; see §9): one new SME, `pipeline-transportation-specialist` (Penelope), and a **14-member technical development team** coordinated by the orchestrator. Roster, model choices, the coverage map of the 24 requested capability areas and the skill matrix are in `docs/digital-twin/01-technical-agent-roster.md` and `docs/digital-twin/02-responsibilities-skills-knowledge.md`. New skills: `gas-network-simulation`, `gis-pipeline-visualization`, `web-app-engineering-standards`, `secure-delivery-and-change-control`, `product-requirements-traceability`.

## 9. Technical development team (16 agents) and skills (Sprint 2, 2026-12-12)
The team now has **37 agents**: 21 energy SMEs (§2, plus `pipeline-transportation-specialist`) and 16 technical and design agents. Sprint 2 added two Apple-style designers for Guide B, Step 6 (p.10–12). The design group divides its work like this:
- `creative-director` (Celeste): brand, mood, motion language, avatars and the IQ orb.
- `ui-designer-apple-liquid-glass` (Sable): visual UI, glass materials, typography, spacing and design tokens (input: `docs/digital-twin/spec-visual-and-motion.md`).
- `ux-designer-apple-hig` (Wren): flows, navigation, the How it works and Resources pages, mobile layouts and PWA install UX (input: `docs/digital-twin/spec-control-center-ux.md`).
- `ux-ui-designer` (Uma): **accessibility lead**. Owns the WCAG 2.2 AA criteria, audits and sign-off, plus usability testing.

Every technical agent preloads the `secure-delivery-and-change-control` skill. Only agents that build things have Write/Edit tools. Each agent's knowledge folder has `docs/` (official-source notes) and `examples/` (an example task), and its **Before you answer** section also points to `docs/research/platform/`.

| # | Agent | Name | Title | Model | Tools | Skills (beyond the 3 universal skills) |
|---|---|---|---|---|---|---|
| T1 | `product-manager` | Paige | Product Manager & Academic Deliverables Lead | opus | read-only | `secure-delivery-and-change-control`, `product-requirements-traceability` |
| T2 | `software-architect` | Arjun | Principal Software Architect | opus | read-only | `secure-delivery-and-change-control`, `product-requirements-traceability`, `web-app-engineering-standards`, `gas-network-simulation`, `gis-pipeline-visualization` |
| T3 | `creative-director` | Celeste | Creative Director (Brand, Motion & Avatars) | sonnet | read-only | `secure-delivery-and-change-control`, `product-requirements-traceability`, `gis-pipeline-visualization`, `data-storytelling-visualization` |
| T4 | `ux-ui-designer` | Uma | UX/UI & Accessibility Designer | sonnet | read-only | `secure-delivery-and-change-control`, `product-requirements-traceability`, `web-app-engineering-standards`, `gis-pipeline-visualization`, `data-storytelling-visualization` |
| T5 | `ui-designer-apple-liquid-glass` | Sable | Apple-Style UI Designer (Liquid Glass) | sonnet | read-only | `secure-delivery-and-change-control`, `product-requirements-traceability`, `web-app-engineering-standards`, `gis-pipeline-visualization`, `data-storytelling-visualization` |
| T6 | `ux-designer-apple-hig` | Wren | Apple-Style UX Designer (Human Interface Guidelines) | sonnet | read-only | `secure-delivery-and-change-control`, `product-requirements-traceability`, `web-app-engineering-standards`, `gis-pipeline-visualization`, `data-storytelling-visualization` |
| T7 | `frontend-engineer` | Felix | Senior Frontend & PWA Engineer | sonnet | read/write | `secure-delivery-and-change-control`, `product-requirements-traceability`, `web-app-engineering-standards`, `gis-pipeline-visualization` |
| T8 | `backend-engineer` | Bruno | Backend, API & Data Platform Engineer | sonnet | read/write | `secure-delivery-and-change-control`, `product-requirements-traceability`, `web-app-engineering-standards` |
| T9 | `data-engineer` | Dmitri | Data Engineer (Public Energy & Weather Data) | sonnet | read/write | `secure-delivery-and-change-control`, `product-requirements-traceability`, `gas-network-simulation`, `source-research-retrieval` |
| T10 | `gis-engineer` | Gia | GIS & Geospatial Visualization Engineer | sonnet | read/write | `secure-delivery-and-change-control`, `product-requirements-traceability`, `gis-pipeline-visualization`, `web-app-engineering-standards` |
| T11 | `network-simulation-engineer` | Simon | Gas Network Simulation & Financial Modeling Engineer | opus | read/write | `secure-delivery-and-change-control`, `product-requirements-traceability`, `gas-network-simulation`, `calculation-verification`, `procurement-strategy-comparison`, `scenario-modeling` |
| T12 | `visualization-engineer` | Vera | 3D Visualization, Motion & Avatar Engineer | sonnet | read/write | `secure-delivery-and-change-control`, `product-requirements-traceability`, `gis-pipeline-visualization`, `web-app-engineering-standards` |
| T13 | `ai-integration-engineer` | Ada | AI Integration & Agent Console Engineer | opus | read/write | `secure-delivery-and-change-control`, `product-requirements-traceability`, `multi-agent-orchestration`, `web-app-engineering-standards`, `gas-network-simulation` |
| T14 | `security-engineer` | Sasha | Cybersecurity, Identity & Access Engineer | opus | read-only | `secure-delivery-and-change-control`, `product-requirements-traceability`, `web-app-engineering-standards`, `regulatory-compliance-screen` |
| T15 | `qa-engineer` | Tess | QA & Test Automation Engineer | sonnet | read/write | `secure-delivery-and-change-control`, `product-requirements-traceability`, `web-app-engineering-standards`, `calculation-verification`, `gas-network-simulation` |
| T16 | `devops-engineer` | Devin | DevOps & Netlify Release Engineer | sonnet | read/write | `secure-delivery-and-change-control`, `product-requirements-traceability`, `web-app-engineering-standards` |
| T17 | `supabase-auth-engineer` | Imani | Supabase Authentication & Authorization Engineer | opus | read/write | `secure-delivery-and-change-control`, `product-requirements-traceability`, `web-app-engineering-standards`, `supabase-auth-and-rls` (Step 11, added 2026-12-13) |

### Technical agent × skill matrix
Column numbers match the T-numbers above.

| Skill | T1 | T2 | T3 | T4 | T5 | T6 | T7 | T8 | T9 | T10 | T11 | T12 | T13 | T14 | T15 | T16 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `knowledge-base-review` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| `facts-vs-assumptions-citation` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| `executive-communication` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| `secure-delivery-and-change-control` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| `product-requirements-traceability` | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| `web-app-engineering-standards` |  | ● |  | ● | ● | ● | ● | ● |  | ● |  | ● | ● | ● | ● | ● |
| `gas-network-simulation` |  | ● |  |  |  |  |  |  | ● |  | ● |  | ● |  | ● |  |
| `gis-pipeline-visualization` |  | ● | ● | ● | ● | ● | ● |  |  | ● |  | ● |  |  |  |  |
| `data-storytelling-visualization` |  |  | ● | ● | ● | ● |  |  |  |  |  |  |  |  |  |  |
| `source-research-retrieval` |  |  |  |  |  |  |  |  | ● |  |  |  |  |  |  |  |
| `calculation-verification` |  |  |  |  |  |  |  |  |  |  | ● |  |  |  | ● |  |
| `procurement-strategy-comparison` |  |  |  |  |  |  |  |  |  |  | ● |  |  |  |  |  |
| `scenario-modeling` |  |  |  |  |  |  |  |  |  |  | ● |  |  |  |  |  |
| `multi-agent-orchestration` |  |  |  |  |  |  |  |  |  |  |  |  | ● |  |  |  |
| `regulatory-compliance-screen` |  |  |  |  |  |  |  |  |  |  |  |  |  | ● |  |  |
