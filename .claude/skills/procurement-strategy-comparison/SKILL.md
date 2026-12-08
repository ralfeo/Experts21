---
name: procurement-strategy-comparison
description: Method and formulas to compare fixed-price, spot/index and hybrid natural gas procurement strategies, including total cost, savings vs baseline, breakeven price, price/volume variance and sensitivity. Use for any fuel purchasing strategy question.
---

# Procurement Strategy Comparison

## Inputs (state each and label it VERIFIED or HYPOTHETICAL)
- Baseline volume V0 and baseline price P0
- Required volume V1 (for example V0 × (1 + growth %))
- Spot/index price Ps (expected), plus a high and a low scenario
- Fixed price Pf and the fixed-volume share f (0–1)
- Constraints: deliverable volume and the premium cost of any shortfall

## Formulas
- **Baseline budget** B0 = V0 × P0
- **All-spot cost** Cs = V1 × Ps
- **All-fixed cost** Cf = V1 × Pf
- **Hybrid cost** Ch = f·V1·Pf + (1−f)·V1·Ps. A variant fixes the baseline volume and buys the increment at spot: Ch = V0·Pf + (V1−V0)·Ps
- **Savings vs all-spot** = Cs − C_strategy
- **Variance vs budget** = C − B0, split into:
  - Volume effect = (V1 − V0) × P0
  - Price effect = V1 × (P − P0)
  - The two effects must sum to the total variance.
- **Breakeven**: fixed beats spot when realized Ps > Pf. The opportunity cost of fixing if prices fall = (Pf − Ps_low) × fixed volume.
- **Sensitivity**: Δcost per $0.10/MMBtu move = 0.10 × unhedged (spot) volume.
- **Constraint cost** = undeliverable volume × (alternative delivered price − planned price).

## Output table (required)
| Strategy | Fixed vol | Spot vol | Expected cost | vs budget | Savings vs spot | Cost if spot −$1 | Cost if spot +$1 | Exposure per $0.10 |

## Interpretation rules
- Fixed price gives **certainty**, not guaranteed savings. It loses if prices fall.
- In a rising market a fixed price below the current spot price is unusual. Flag it as an assumption to verify (forward curve, counterparty, credit terms).
- Hybrid strategies trade some upside for protection. Present them as a risk/cost frontier.
- Always run the arithmetic in Python (`python3 -c ...`) and hand it to `calculation-auditor` for checking.
- Do not execute trades. Recommendations go to human decision-makers.
