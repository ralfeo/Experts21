---
name: fuel-cost-forecasting
description: Produce natural gas and delivered fuel cost forecasts as ranges using fundamentals, forward curves and public forecasts (EIA STEO), and convert them to monthly fuel budgets. Use for fuel price outlooks and budget projections.
---

# Fuel Cost Forecasting

## Inputs
- Benchmark: the Henry Hub forward curve or public forecasts (EIA STEO). [VERIFIED when cited with the edition date]
- Florida delivered basis and transport: cite them or label them HYPOTHETICAL.
- Volume forecast from load-forecasting-analyst or generation-dispatch-analyst.

## Method
1. Base price = benchmark + basis + transport/fuel retention.
2. Range: use the size of historical forecast revisions as a guide. For example, EIA's 2026 forecasts moved between about $2.87 and $4.30 across editions (Research §3.3). Set low and high cases accordingly.
3. Fuel budget = volume × price for each case.
4. Note the drivers: production, LNG exports, storage vs the 5-year average, power burn, weather and hurricanes.

## Output
| Month | Volume | Low $/MMBtu | Base | High | Low $ | Base $ | High $ |

Always date the forecast. Never present it as a certainty.
