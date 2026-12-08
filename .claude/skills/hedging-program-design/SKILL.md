---
name: hedging-program-design
description: Design or evaluate a utility fuel hedging program, covering objectives, hedge ratios, layering over time, instruments (fixed-price physical, swaps, options, collars), governance and regulatory prudence. Use when recommending how much and how to hedge.
---

# Hedging Program Design

## Objectives first
A utility hedging program normally aims for **price stability for customers**, not speculative profit. State the objective.

## Design elements
| Element | Options | Notes |
|---|---|---|
| Hedge ratio | For example 40–70% of forecast burn for near months, declining further out | Leave room for volume uncertainty |
| Layering | Buy in tranches over time (dollar-cost averaging) | Avoids timing risk |
| Instruments | Fixed-price physical, fixed-for-floating swaps, call options/caps, collars | Options cost premium but keep the downside benefit |
| Tenor | Months to 2–3 years | Liquidity falls further out |
| Governance | Risk policy, limits, authority, risk committee | Required for prudence |
| Credit | Collateral thresholds, ISDA/NAESB credit terms | Fixed-price deals create credit exposure |

## Florida regulatory context
Fuel and hedging costs flow through the FPSC fuel clause, and hedging prudence has been examined closely (Research §7.1–7.3). In 2015–2017 several Florida IOUs moved away from **financial** hedging. Any recommendation must be checked by the `regulatory-compliance-specialist` against the current docket position.

## Evaluating a hedge
- Cost of protection (premium or opportunity cost) vs reduction in cost-at-risk
- Performance across scenarios (use `scenario-modeling`)
- Never judge a hedge only by hindsight P&L. Judge it against the objective at inception.
