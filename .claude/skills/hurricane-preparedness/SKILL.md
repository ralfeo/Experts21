---
name: hurricane-preparedness
description: Hurricane preparedness and response framework for a Florida utility's fuel supply, trading operations and financial exposure, with a T-minus timeline, supply/demand effects and an exposure calculation. Use for tropical storm or hurricane questions.
---

# Hurricane Preparedness

## Verified context (Research §5)
- Hurricane Ian (2022) left more than 2.6 million Florida customers without power, some for over two weeks (EIA).
- Gulf hurricanes can shut in offshore production. A Florida landfall can cut power demand through outages while damaging infrastructure, so the price effects can run in either direction.

## Timeline playbook
| Time | Actions | Owners |
|---|---|---|
| T-120h (NHC cone includes FL) | Start weather briefings; check fuel oil inventory; review the firm transport position; confirm counterparties | meteorologist, supply-reliability-specialist |
| T-72h | Pre-position backup fuel; adjust weekend nomination packages; plan demand scenarios (outage-driven load loss); activate the remote trading site | gas-scheduler, load-forecasting-analyst |
| T-48h | Decide on unit commitment and fuel switching; reduce or adjust purchased gas if large outages are likely (avoid long imbalances); review credit and collateral | generation-dispatch-analyst, natural-gas-trader, commodity-risk-analyst |
| T-0 to T+72h | Monitor pipeline notices/force majeure; sell back or park excess gas; track restoration | gas-scheduler, natural-gas-trader |
| Recovery | Document actions for prudence review; record lessons learned | regulatory-compliance-specialist, supply-reliability-specialist |

## Exposure framework
1. **Demand-loss volume**: forecast gas no longer needed × (purchase price − resale price) = **long-position loss**.
2. **Supply-loss volume**: gas not deliverable × (replacement cost − planned cost) = **short-position cost**.
3. **Backup fuel cost**: MWh on oil × (oil cost per MWh − gas cost per MWh).
4. **Restoration and operational costs**: generally outside fuel. Note them separately and coordinate with finance.
5. **Total financial exposure** = sum across scenarios (landfall vs miss), with probabilities from the meteorologist.

All storm scenarios are HYPOTHETICAL unless they come from official NHC products.
