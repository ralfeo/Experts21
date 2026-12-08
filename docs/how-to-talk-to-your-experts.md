# How to Talk to Your Experts

> **Step 6 deliverable.** This guide covers how to talk to the EnergyIQ synthetic expert team, and gives four collaborative business scenarios with hypothetical numbers you can run.
>
> ⚠️ **All company names, volumes, prices and probabilities in the scenarios are HYPOTHETICAL** and exist only for training and testing. "Example Florida Utility (EFU)" is fictional, and "Pipeline A" and "Pipeline B" are generic placeholders, not real pipelines. Verified industry context comes from [`docs/research/florida-energy-market-research.md`](research/florida-energy-market-research.md). Modeled savings are **not** guaranteed outcomes, and nothing here executes a real trade.

---

## Part 1: Four ways to talk to the team

Run Claude Code from the repository root (`claude`). The agents in `.claude/agents/` load automatically.

### 1. Talk to one expert
Name the agent in natural language or @-mention it:

```text
Use the natural-gas-trader agent to compare an all-fixed vs all-spot purchase for 625,000 MMBtu,
with fixed at $3.50 and spot at $4.55/MMBtu. Show breakeven and sensitivity per $0.10.
```
```text
@agent-meteorologist What does a week of 98°F highs and 80°F lows mean in cooling degree days versus normal Florida July weather?
```
```text
@agent-regulatory-compliance-specialist Screen a 12-month fixed-price gas purchase against Florida PSC fuel-clause prudence expectations.
```
To make a whole session **be** one expert: `claude --agent financial-analyst`.

### 2. Ask the entire team a question
Go through the orchestrator. It decides who needs to answer.

```text
Use the orchestrator agent: What are the three biggest fuel-cost risks for a Florida utility this summer, and which experts should own each one?
```
Or start an orchestrator session: `claude --agent orchestrator`, then ask your question directly.

### 3. Trigger collaboration between specific experts
Name the experts and the hand-offs:

```text
Use the orchestrator agent. Have the meteorologist produce a heat-wave scenario, pass it to the
load-forecasting-analyst for incremental MWh, then to the generation-dispatch-analyst for gas burn,
then to the natural-gas-trader for procurement cost. Have the calculation-auditor verify all numbers.
```

### 4. Request a consolidated executive recommendation
```text
Use the orchestrator agent to produce a consolidated executive recommendation for the CFO and VP of Energy
Marketing & Trading: executive summary, projected costs, savings vs alternatives, financial exposure, risks,
recommended strategy, next steps with owners, and assumptions & limitations. One page, numbers verified.
```

### Prompting tips
| Tip | Example |
|---|---|
| Give the numbers or a file path | "Use `knowledge/natural-gas-trader/fictional-gas-procurement-test-report.md`" |
| Name the audience | "for the board", "for the gas desk" |
| Ask for both levels | "Explain in executive terms, then the technical detail" |
| Ask for sources | "List the knowledge documents you used and cite public sources" |
| Ask for verification | "Have calculation-auditor verify" |
| Non-interactive | `claude -p "Use the orchestrator agent to ..."` |

---

## Part 2: Collaborative business scenarios

Each scenario lists the hypothetical data, the experts the orchestrator should involve, a ready-to-paste prompt, and an **answer key** (computed and verified in Python) so you can check the team's arithmetic.

### Scenario 1: Extreme Florida summer heat drives up demand and fuel costs

**Situation (HYPOTHETICAL).** EFU's July plan assumes normal weather. Forecasters now expect a 10-day heat wave with highs of 97–99°F, plus a hotter-than-normal remainder of the month. Spot gas has risen.

| Input | Value |
|---|---|
| Normal July gas burn | 3,100,000 MMBtu (100,000 MMBtu/d × 31 days) |
| Heat-wave burn uplift | +18% for 10 days |
| Rest-of-month uplift | +5% for 21 days |
| Budget price | $3.40/MMBtu |
| Hedged (fixed) volume | 60% of the *normal* burn at $3.30/MMBtu |
| Spot price for unhedged gas | $4.60/MMBtu |

**Experts:** meteorologist → load-forecasting-analyst → generation-dispatch-analyst → natural-gas-trader → power-trader (buy instead?) → commodity-risk-analyst → financial-analyst → calculation-auditor → orchestrator.

**Prompt:**
```text
Use the orchestrator agent. Scenario 1 from docs/how-to-talk-to-your-experts.md (extreme heat).
Estimate total July gas requirement and cost, variance vs budget split into price and volume effects,
remaining exposure per $0.10/MMBtu, and whether buying peak power instead of running peakers could help.
Give an executive recommendation.
```

**Answer key (verified):**
| Item | Value |
|---|---|
| Heat-wave incremental burn | 10 × 100,000 × 18% = **180,000 MMBtu** |
| Rest-of-month incremental | 21 × 100,000 × 5% = **105,000 MMBtu** |
| Total July requirement | **3,385,000 MMBtu** |
| Budget | 3,100,000 × $3.40 = **$10,540,000** |
| Hedged cost | 1,860,000 × $3.30 = **$6,138,000** |
| Unhedged cost | 1,525,000 × $4.60 = **$7,015,000** |
| Projected total cost | **$13,153,000** |
| Variance vs budget | **+$2,613,000** (volume effect 285,000 × $3.40 = $969,000; price effect $1,644,000) |
| Exposure per $0.10 move | 1,525,000 × $0.10 = **$152,500** |

---

### Scenario 2: Natural gas pipeline disruption

**Situation (HYPOTHETICAL).** Pipeline A declares force majeure after a compressor failure and cuts EFU's firm deliveries by 40% for 7 days.

| Input | Value |
|---|---|
| Daily gas requirement | 120,000 MMBtu/d |
| Firm capacity: Pipeline A / Pipeline B | 80,000 / 50,000 MMBtu/d |
| Pipeline A cut | 40% for 7 days → 48,000 MMBtu/d available |
| Planned gas cost | $4.00/MMBtu |
| Option 1: released capacity on Pipeline B | up to 10,000 MMBtu/d at +$1.25/MMBtu |
| Option 2: delivered spot gas | up to 8,000 MMBtu/d at +$2.75/MMBtu |
| Option 3: switch to fuel oil | oil $18.00/MMBtu; heat rate 10.5 MMBtu/MWh on oil vs 7.5 on gas |
| Imbalance penalty if uncovered | $15/MMBtu (reliability risk unacceptable) |

**Experts:** gas-scheduler → supply-reliability-specialist → natural-gas-trader → generation-dispatch-analyst → contracts-procurement-specialist (force majeure terms) → financial-analyst → calculation-auditor.

**Prompt:**
```text
Use the orchestrator agent for Scenario 2 (pipeline disruption) in docs/how-to-talk-to-your-experts.md.
Quantify the shortfall, build the least-cost mitigation stack, estimate incremental cost and residual
reliability risk, and review what our supply contracts' force majeure clauses likely mean.
```

**Answer key (verified):**
| Item | Value |
|---|---|
| Available supply | 48,000 + 50,000 = 98,000 MMBtu/d |
| Shortfall | 22,000 MMBtu/d × 7 = **154,000 MMBtu** |
| Option 1 (released capacity) | 70,000 MMBtu × $1.25 = **$87,500** |
| Option 2 (delivered spot) | 56,000 MMBtu × $2.75 = **$154,000** |
| Option 3 (oil for remaining 28,000 MMBtu gas-equivalent) | 3,733.3 MWh → 39,200 MMBtu oil × $18 = $705,600, less avoided gas $112,000 = **$593,600** |
| **Total incremental cost of the mitigation stack** | **$835,100** |
| Cost of leaving the shortfall uncovered (penalty only) | 154,000 × $15 = $2,310,000, plus reliability risk |

---

### Scenario 3: Commodity volatility, comparing fixed, spot and hybrid strategies

**Situation (HYPOTHETICAL).** EFU must set its 12-month procurement strategy while forecasts swing widely. EIA's own 2026 Henry Hub forecasts ranged from about $2.87 to $4.30 across editions [VERIFIED, Research §3.3].

| Input | Value |
|---|---|
| Annual volume | 12,000,000 MMBtu (1,000,000/month) |
| 12-month fixed-price strip offer | $3.85/MMBtu |
| Spot scenarios (annual average) | Low $2.80 · Base $3.70 · High $5.20 |
| Hybrid | 60% fixed / 40% spot |

**Experts:** energy-market-analyst → natural-gas-trader → contracts-procurement-specialist → commodity-risk-analyst → financial-analyst → regulatory-compliance-specialist → emt-director → calculation-auditor.

**Prompt:**
```text
Use the orchestrator agent for Scenario 3 in docs/how-to-talk-to-your-experts.md. Compare all-fixed,
all-spot and 60/40 hybrid across low/base/high prices, show cost range and regret, assess risk and
fuel-clause prudence, and recommend a strategy for executive approval.
```

**Answer key (verified):**
| Strategy | Low ($2.80) | Base ($3.70) | High ($5.20) | Range (high − low) |
|---|---|---|---|---|
| All fixed @ $3.85 | $46,200,000 | $46,200,000 | $46,200,000 | $0 |
| All spot | $33,600,000 | $44,400,000 | $62,400,000 | $28,800,000 |
| Hybrid 60/40 | $41,160,000 | $45,480,000 | $52,680,000 | $11,520,000 |

Takeaways for the team to confirm: spot is cheapest in the base case by $1.8M vs fixed. The hybrid cuts the cost range by 60% (from $28.8M to $11.52M). The fixed strip's breakeven is $3.85, and fixed loses whenever the average spot price comes in below that.

---

### Scenario 4: Hurricane preparedness

**Situation (HYPOTHETICAL).** A Category 3 hurricane is forecast to approach EFU's territory in 72 hours. The meteorologist puts the probability of landfall in the service territory at 40%. EFU has pre-purchased gas for the next 5 days.

| Input | Value |
|---|---|
| Pre-purchased gas | 150,000 MMBtu/d × 5 days at $3.90/MMBtu |
| If landfall (40%) | Load falls 35% from outages → excess gas resold at $2.60/MMBtu |
| If miss (60%) | Gulf supply disruption raises replacement price +$0.80 on a 30% open position |
| Backup fuel top-up under consideration | 50,000 bbl distillate at $95/bbl (inventory, not expense) |

**Experts:** meteorologist → supply-reliability-specialist → gas-scheduler → load-forecasting-analyst → natural-gas-trader → commodity-risk-analyst → financial-analyst → regulatory-compliance-specialist → emt-director → calculation-auditor.

**Prompt:**
```text
Use the orchestrator agent for Scenario 4 (hurricane) in docs/how-to-talk-to-your-experts.md. Evaluate
supply reliability, operational risks and financial exposure under landfall vs miss, recommend T-72h
actions with owners, and give a probability-weighted exposure and an executive recommendation.
```

**Answer key (verified):**
| Item | Value |
|---|---|
| Landfall excess gas | 150,000 × 35% × 5 = **262,500 MMBtu** |
| Landfall resale loss | 262,500 × ($3.90 − $2.60) = **$341,250** |
| Miss: replacement cost | 150,000 × 30% × 5 × $0.80 = **$180,000** |
| Probability-weighted fuel exposure | 0.4 × $341,250 + 0.6 × $180,000 = **$244,500** |
| Backup fuel top-up (inventory value) | 50,000 × $95 = **$4,750,000** |

Restoration and capital costs are outside fuel scope. The team should flag them, not model them.

---

## Part 3: Testing the team
The fictional natural gas procurement test (98°F, 500,000 → 625,000 MMBtu, $3.50 → $4.55/MMBtu) and its results are in [`docs/testing/`](testing/). That folder also has step-by-step instructions for repeating the individual-agent and team tests yourself.
