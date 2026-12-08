# Heat-wave Test 1: financial-analyst (Fiona) individual response (unedited)

> HYPOTHETICAL Scenario 1 (extreme Florida summer heat), blind test (the answer-key file was not opened). Captured 2026-12-08 from headless `claude -p`. Subagent model: claude-opus-5-5 (`model: opus`).



# July Heat-Wave Fuel Cost Test: Example Florida Utility (HYPOTHETICAL)

## Bottom line
July fuel cost is projected at **$13.15M**, which is **$2.61M (+24.8%) over** the $10.54M budget. About 63% of the overrun ($1.64M) comes from price: the extra gas is bought at $4.60 spot. The other 37% ($0.97M) comes from the higher volume. The heat wave pushed the effective hedge ratio down from 60% to **54.9%**. That leaves 1,525,000 MMBtu open, so each **$0.10/MMBtu** spot move changes cost by **$152,500**. My recommendation: tell the CFO now, plan for the overrun as a fuel-clause under-recovery, and have the commodity-risk-analyst decide whether to add about 171,000 MMBtu of protection to bring coverage back to 60%.

## Why it matters
- **Financial:** the cost is +24.8% against budget in a single month. Fuel costs flow through the fuel clause, so this mostly becomes a cash and working-capital problem (under-recovery carried until true-up) and a customer-bill issue, not an earnings loss [CONTEXT].
- **Risk:** every additional dollar of spot price adds about $1.53M to the cost. The hedge book did not grow with the extra volume, because it was sized on normal burn.
- **Hedge value:** without the hedge, the cost would be $15.57M. The hedge avoided a modeled **$2.42M** under these assumptions.

## Analysis (all inputs are [HYPOTHETICAL] test inputs)

**Inputs:** 100,000 MMBtu/d normal; 31 days; 10 heat-wave days at +18%; 21 days at +5%; budget $3.40; hedge = 60% × normal burn at $3.30; spot $4.60.

| # | Item | Formula | Result |
|---|---|---|---|
| 1 | Heat-wave days | 10 × 100,000 × 1.18 | 1,180,000 MMBtu |
| | Other days | 21 × 100,000 × 1.05 | 2,205,000 MMBtu |
| | **Total July requirement (V1)** | | **3,385,000 MMBtu** (+285,000, +9.19% vs 3,100,000) |
| 2 | **Original budget (B0)** | 3,100,000 × $3.40 | **$10,540,000** |
| 3 | Hedged gas | 0.60 × 3,100,000 = 1,860,000 × $3.30 | $6,138,000 |
| | Spot gas | 3,385,000 − 1,860,000 = 1,525,000 × $4.60 | $7,015,000 |
| | **Projected total cost** | | **$13,153,000** (avg $3.886/MMBtu) |
| 4 | **Total variance** | $13,153,000 − $10,540,000 | **+$2,613,000 (+24.8%)** |
| | Volume effect | (3,385,000 − 3,100,000) × $3.40 | +$969,000 |
| | Price effect | 3,385,000 × ($3.8857 − $3.40) | +$1,644,000 |
| | *of which, hedge below budget* | 1,860,000 × ($3.30 − $3.40) | −$186,000 |
| | *of which, spot above budget* | 1,525,000 × ($4.60 − $3.40) | +$1,830,000 |
| | Reconciliation | $969,000 + $1,644,000 | = $2,613,000 (reconciles) |
| 5 | **Exposure per $0.10/MMBtu** | 1,525,000 × $0.10 | **$152,500** (about $1.53M per $1.00) |
| 6 | **Effective hedge ratio** | 1,860,000 ÷ 3,385,000 | **54.9%** (was 60.0% of normal burn) |

The volume effect is valued at the budget price, and the price effect at the actual volume. This is the convention in the `procurement-strategy-comparison` skill.

**Sensitivity of total cost to spot price (hedged volume fixed at $3.30):**

| Spot $/MMBtu | Total cost | vs budget |
|---|---|---|
| 3.60 | $11,628,000 | +$1,088,000 |
| 4.10 | $12,390,500 | +$1,850,500 |
| **4.60 (base)** | **$13,153,000** | **+$2,613,000** |
| 5.10 | $13,915,500 | +$3,375,500 |
| 5.60 | $14,678,000 | +$4,138,000 |
| All-spot reference at $4.60 | $15,571,000 | +$5,031,000 |

Even if spot fell $1.00, to $3.60, July would still be $1.09M over budget. The overrun is structural: higher volume plus spot gas priced above budget.

## Options for the CFO
| Option | Effect | Trade-off |
|---|---|---|
| A. Hold the hedge book; manage through the fuel clause | Exposure stays at $152,500 per $0.10 | Full upside and downside to spot on 1.525M MMBtu |
| B. Add about 171,000 MMBtu of protection to restore 60% of the revised burn (0.60 × 3,385,000 = 2,031,000) | Open volume falls to 1,354,000; exposure falls to $135,400 per $0.10 | Locks in at today's elevated price (about $4.60 fixed). This buys certainty, not savings, and loses if prices fall. |
| C. Cap the incremental volume with a call option or cap | Limits upside, keeps the downside | Costs a premium. Financial hedging has regulatory history in Florida (Research §7.2). |

## Recommendation and next steps (decision support only)
1. **CFO (now):** reforecast July at $13.15M (+$2.61M) and recognize the expected fuel-clause under-recovery, including the working-capital need until true-up. Use $152,500 per $0.10 as the headline risk number.
2. **Commodity-risk-analyst (Raj):** compare 54.9% coverage with the policy band. If it is below the band, evaluate Option B or C. My lean: a small, layered top-up or a cap on the increment, not a large fixed-price purchase at peak spot.
3. **Regulatory-compliance-specialist (Rebecca):** confirm whether the projected annual under-recovery triggers mid-course correction reporting. Also check the current FPSC position on hedging instruments (Research §7.1–7.3).
4. **Load-forecasting-analyst (Nora) / generation-dispatch-analyst (Derek):** confirm the +18% and +5% burn uplifts. The volume effect depends directly on them.
5. **Process fix:** size future hedges on a weather-adjusted forecast band, not only on normal burn.
6. **Calculation-auditor (Quinn):** verify these numbers before they go to the CFO. I ran them in Python once and they reconcile.

No trades or purchases have been or will be executed. These are recommendations for human decision-makers.

## Assumptions & Limitations
- All inputs are [HYPOTHETICAL] test values for a fictional utility. They are not market data.
- A single flat spot price of $4.60 is used for all unhedged gas. Real daily heat-wave prices and Florida basis would vary (Research §3.4).
- The hedge is fixed-volume at 1,860,000 MMBtu and fully delivered. It assumes no transport constraints, imbalance penalties or deliverability premiums during the heat wave.
- The $3.30 hedge below $4.60 spot is taken as given. In practice, verify the trade date, counterparty and credit terms.
- The fuel-clause pass-through and mid-course correction mechanics are [CONTEXT] and need confirmation by Rebecca against the current docket.
- No customer bill impact was calculated, because no sales (kWh) or customer data were provided.

## Knowledge documents used
| Document | How it was used |
|---|---|
| knowledge/financial-analyst/README.md | Opened per procedure. The index is empty and the folder holds no other files, so it gave no numerical inputs. |
| docs/research/README.md | Research index; pointed me to the shared research base |
| docs/research/florida-energy-market-research.md §3.4, §7.1–7.3 (read §4–§9; grepped §3) | Basis caveat on the single spot price; fuel-clause cost recovery; history of hedging prudence and the need to check current FPSC policy |

I did not open docs/how-to-talk-to-your-experts.md, as instructed. All calculations come from the inputs given in the request.
