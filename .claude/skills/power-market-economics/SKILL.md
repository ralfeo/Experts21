---
name: power-market-economics
description: Wholesale power economics for a vertically integrated Florida utility, covering heat rates, spark spreads, dispatch cost, buy-vs-generate decisions and fuel switching. Use for power trading, dispatch and generation cost questions.
---

# Power Market Economics

## Market structure [CONTEXT, Research §7.5]
Peninsular Florida is not in an RTO/ISO. Utilities self-dispatch and trade power bilaterally. Import capability into the peninsula is limited.

## Core formulas
- **Fuel cost of generation** ($/MWh) = fuel price ($/MMBtu) × heat rate (MMBtu/MWh) + variable O&M
- **Spark spread** = power price − gas price × heat rate
- **Buy vs generate**: buy when delivered purchase price < own incremental cost (including transmission and losses)
- **Fuel switch (gas to oil)**: switch when oil $/MMBtu × oil heat rate + extra O&M < gas cost per MWh, or when gas is physically unavailable

## Example (HYPOTHETICAL)
Gas $4.55/MMBtu × 7.0 MMBtu/MWh = $31.85/MWh fuel cost for a combined cycle. A peaker at 10.5 MMBtu/MWh costs $47.78/MWh.

## Output
A merit-order table (unit or block, heat rate, $/MWh, MW available) and the recommended buy, generate or switch decision.
