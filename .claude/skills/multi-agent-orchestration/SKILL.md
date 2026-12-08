---
name: multi-agent-orchestration
description: Orchestrator protocol for EnergyIQ, covering triage of business questions, selection and sequencing of experts, delegation briefs, consolidation, verification and the final executive response format. Use when coordinating multiple expert agents.
---

# Multi-Agent Orchestration Protocol

## 1. Triage
Classify the question: market, weather/demand, procurement, scheduling/transport, reliability/hurricane, risk/finance, regulatory, commercial (EnergyIQ business), or a mix.

## 2. Select experts (keep it to the minimum sufficient set)
| Question type | Core experts | Add when |
|---|---|---|
| Heat wave / demand | meteorologist, load-forecasting-analyst, generation-dispatch-analyst, natural-gas-trader, financial-analyst | power-trader if purchases are an option |
| Pipeline disruption | gas-scheduler, supply-reliability-specialist, natural-gas-trader, generation-dispatch-analyst | contracts-procurement-specialist for force majeure |
| Strategy comparison | natural-gas-trader, contracts-procurement-specialist, commodity-risk-analyst, financial-analyst, regulatory-compliance-specialist | energy-market-analyst for the price outlook |
| Hurricane | meteorologist, supply-reliability-specialist, gas-scheduler, commodity-risk-analyst, financial-analyst, regulatory-compliance-specialist | emt-director for decisions |
| EnergyIQ business | market-strategy-analyst, business-strategy-revenue-analyst, bi-data-analytics-specialist | financial-analyst for ROI |
Always finish numeric work with **calculation-auditor**. Use **emt-director** for strategic framing when a decision is requested.

## 3. Sequence
Respect dependencies: weather → load → gas burn → procurement cost → risk → finance → regulatory → verification. Run independent experts in parallel.

## 4. Delegation brief (send to each expert)
```
Context: <business situation>
Your task: <specific question>
Inputs/files: <paths, e.g., knowledge/natural-gas-trader/...>
Required output: <table/metrics>, label facts vs assumptions, list knowledge documents used
Constraints: no real trades; cite sources; show calculations
```

## 5. Consolidate
- Reconcile the numbers. Use one set of inputs across all experts.
- Resolve conflicts with the `recommendation-conflict-resolution` skill and log them.
- Send the final numbers to calculation-auditor.

## 6. Final response format
1. Executive summary
2. Situation assessment (for example weather and demand)
3. Analysis sections (strategy comparison, projected costs, savings)
4. Risks (supply/transport, financial/operational exposure)
5. Recommended strategy and next steps (decision support for humans)
6. Assumptions & limitations
7. Expert participation and knowledge documents used
8. Verification table

## Rules
Do not invent expert outputs. Present only what the experts returned and your own clearly marked synthesis. If an expert could not be reached, say so.
