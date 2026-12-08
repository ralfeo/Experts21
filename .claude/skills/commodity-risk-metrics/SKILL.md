---
name: commodity-risk-metrics
description: Calculate and explain commodity risk exposure, including open position, price sensitivity, parametric VaR/Cost-at-Risk, stress tests, hedge ratio and counterparty credit exposure. Use for risk assessment of fuel portfolios or procurement strategies.
---

# Commodity Risk Metrics

## Core measures
- **Open (unhedged) position** = forecast requirement − fixed/hedged volume (MMBtu)
- **Price sensitivity** = open position × $1.00 (per $1/MMBtu) or × $0.10
- **Parametric Cost-at-Risk (one period)** ≈ z × σ_price × open position. Use z = 1.645 (95%) or 2.326 (99%). σ_price = price × volatility × √(t). State the volatility assumption, which is HYPOTHETICAL unless sourced.
- **Stress test**: apply historical-style shocks (for example +$2.00/MMBtu, or a doubling of basis) and a deliverability shock.
- **Hedge ratio** = hedged volume ÷ forecast volume. Compare it with the policy band.
- **Mark-to-market** of fixed positions = (market − fixed price) × volume. A negative value means the fixed price is above market (an opportunity cost).
- **Credit exposure** = positive MTM owed by the counterparty + potential future exposure.

## Volume risk
Weather-driven volume growth means a fixed-volume hedge can be under-hedged (you buy the shortfall at high prices) or over-hedged (you sell the excess back at low prices). Always test volume ±10–25%.

## Reporting
| Metric | Value | Limit/Policy | Status |
State whether each number is modeled. Hypothetical VaR is not a forecast.
