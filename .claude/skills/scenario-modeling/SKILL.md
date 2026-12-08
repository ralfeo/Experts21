---
name: scenario-modeling
description: Framework for building base, high, low and stress scenarios with explicit drivers, probabilities and financial outputs. Use when outcomes depend on uncertain prices, weather, demand or disruptions.
---

# Scenario Modeling

## Steps
1. **Name the drivers**: price, volume (weather and load), deliverability and timing.
2. **Define scenarios** (at least base, high and low; add a stress or tail case when risk matters):

| Scenario | Price | Volume | Deliverability | Probability (if estimable) | Narrative |
|---|---|---|---|---|---|

3. **Compute outputs for each scenario**: total cost, variance vs budget, savings vs reference strategy, cash/collateral need and customer bill impact where relevant.
4. **Compute the probability-weighted expected value** only when the probabilities are defensible. Label subjective probabilities as subjective.
5. **Run a sensitivity table**: one driver at a time (for example price ±$0.50 and ±$1.00, volume ±10%).
6. **Find the decision**: which strategy is robust across scenarios (minimax regret / worst case), not only best in the base case.

## Rules
- Scenarios are **hypothetical**. Label them that way.
- Tie the high and low ranges to evidence where possible, for example the size of historical EIA STEO revisions (Research §3.3).
- Keep units consistent and verify the math with the `calculation-verification` skill.
