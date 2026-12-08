// Starter prompts. All scenario data is HYPOTHETICAL (from docs/how-to-talk-to-your-experts.md).
const HEAT_WAVE =
  "HYPOTHETICAL July heat wave for a fictional Florida utility. Normal July gas burn is 3,100,000 MMBtu (100,000 MMBtu/d × 31 days). " +
  "A 10-day heat wave raises burn 18% on those days and the other 21 days run 5% above normal. Budget price $3.40/MMBtu; 60% of the normal burn is hedged at $3.30/MMBtu; " +
  "all other gas is bought at spot $4.60/MMBtu. Estimate the total July requirement and cost, the variance vs budget split into price and volume effects, the remaining exposure per $0.10/MMBtu, " +
  "and whether buying peak power instead of running gas peakers could help. Give an executive recommendation.";

const PIPELINE =
  "HYPOTHETICAL pipeline disruption: Pipeline A declares force majeure and cuts our firm deliveries 40% for 7 days. Daily requirement 120,000 MMBtu/d; firm capacity Pipeline A 80,000 and Pipeline B 50,000 MMBtu/d; planned gas cost $4.00/MMBtu. " +
  "Options: released capacity on Pipeline B up to 10,000 MMBtu/d at +$1.25; delivered spot gas up to 8,000 MMBtu/d at +$2.75; switch to fuel oil at $18.00/MMBtu (heat rate 10.5 on oil vs 7.5 on gas). " +
  "Imbalance penalty $15/MMBtu. Quantify the shortfall, build the least-cost mitigation stack and its cost, and the residual reliability risk.";

export const TEAM_SUGGESTIONS = [
  HEAT_WAVE,
  PIPELINE,
  "Compare all-fixed ($3.85), all-spot and a 60/40 hybrid for 12,000,000 MMBtu/year across spot prices of $2.80, $3.70 and $5.20 (HYPOTHETICAL). Show cost range and regret, assess risk and fuel-clause prudence, and recommend a strategy for executive approval.",
];

const BY_AGENT: Record<string, string[]> = {
  "natural-gas-trader": [
    "Using the most recent natural gas procurement report in your knowledge folder, compare all-spot, all-fixed, Hybrid A and Hybrid B and give your recommendation.",
    "Compare an all-fixed vs all-spot purchase for 625,000 MMBtu, with fixed at $3.50 and spot at $4.55/MMBtu. Show breakeven and sensitivity per $0.10.",
  ],
  meteorologist: ["What does a week of 98°F highs and 80°F lows mean in cooling degree days versus normal Florida July weather?"],
  "regulatory-compliance-specialist": ["Screen a 12-month fixed-price gas purchase against Florida PSC fuel-clause prudence expectations."],
  "financial-analyst": [HEAT_WAVE.replace(" and whether buying peak power instead of running gas peakers could help. Give an executive recommendation.", ", the effective hedge ratio after the heat wave, and your recommendation to the CFO.")],
  "calculation-auditor": ["Verify: 3,100,000 MMBtu + 10 days × 100,000 × 18% + 21 days × 100,000 × 5% = 3,385,000 MMBtu; cost = 1,860,000 × $3.30 + 1,525,000 × $4.60 = $13,153,000."],
  "commodity-risk-analyst": ["We have 1,525,000 MMBtu of open July gas at $4.60 spot (HYPOTHETICAL). Quantify the exposure per $0.10, a 1-in-20 stress move and how a top-up hedge would change it."],
  "power-trader": ["At a $4.60/MMBtu gas price and a 10.5 MMBtu/MWh peaker heat rate, what bilateral power price makes buying cheaper than running our peakers? Include variable O&M."],
  "gas-scheduler": ["Walk me through the NAESB nomination cycles and what we can still change if a heat wave shows up after the Timely cycle."],
  "supply-reliability-specialist": ["A Category 3 hurricane may approach in 72 hours. What should the fuel supply team do at T-72, T-48 and T-24?"],
  orchestrator: ["Which experts would you involve to decide how much of next summer's gas to hedge, and in what order?"],
  "meta-agent": ["Which knowledge gaps should we fill first, and which public documents would close them?"],
  "research-librarian": ["Which public sources should we use for Henry Hub prices, Florida generation mix and FPSC fuel-clause decisions?"],
};

export function suggestionsFor(agentId: string): string[] {
  return BY_AGENT[agentId] ?? ["What can you help me with, and which knowledge documents do you have?", "Explain your area of expertise in executive terms, then in technical terms."];
}
