# ⚠️ FICTIONAL / FOR TESTING ONLY: Natural Gas Procurement Report, July 2026 (Test Case NG-TEST-001)

| Field | Value |
|---|---|
| **Status** | **FICTIONAL / FOR TESTING.** All conditions are hypothetical. This is not real utility data and not a forecast. |
| Document ID | NG-TEST-001 |
| Prepared for | EnergyIQ agent knowledge and collaboration testing |
| Fictional company | Example Florida Utility (EFU) |
| Owner knowledge folder | `knowledge/natural-gas-trader/` (primary). Also relevant to: financial-analyst, commodity-risk-analyst, contracts-procurement-specialist, gas-scheduler, meteorologist, load-forecasting-analyst |
| Date prepared | December 2026 (for a hypothetical July planning month) |

> This document was created to test whether EnergyIQ agents can find, interpret and cite knowledge-base documents. Do **not** cite any figure here as a real-world fact. Do **not** treat any analysis based on it as a trading instruction.

## 1. Business conditions (HYPOTHETICAL)

| # | Condition | Value |
|---|---|---|
| 1 | Florida summer temperature (forecast daily high, service territory) | **98°F** |
| 2 | Original monthly natural gas requirement | **500,000 MMBtu** |
| 3 | Anticipated increase in fuel requirements (heat-driven) | **25%** |
| 4 | Original natural gas price (budget basis) | **$3.50 per MMBtu** |
| 5 | Increased natural gas price (current spot/index for delivery) | **$4.55 per MMBtu** |
| 6 | Pipeline transportation | **Potential constraints.** Up to **25,000 MMBtu** of the month's requirement may be undeliverable on firm capacity during peak days. Replacement delivered gas would cost an estimated **$1.50/MMBtu premium** over spot. |
| 7 | Fixed-price contract availability | A supplier has indicated a fixed-price offer at **$3.50 per MMBtu**, for up to the full monthly requirement (offer subject to confirmation and credit approval) |
| 8 | Procurement alternatives | All spot-market (index) purchasing; all fixed-price; or a hybrid |

### Hybrid structures to evaluate
- **Hybrid A**: fix the original 500,000 MMBtu at $3.50 and buy the incremental volume at spot.
- **Hybrid B**: fix 70% of the total requirement at $3.50 and buy 30% at spot.

### Price scenarios for stress testing
- Spot falls to **$3.00/MMBtu** (the fixed price becomes an opportunity cost)
- Spot rises to **$6.00/MMBtu** (stress case)

## 2. Weather narrative (FICTIONAL)
A persistent subtropical ridge is forecast to hold daytime highs near **98°F**, with overnight lows near 80°F, across the service territory for much of the month. Air-conditioning load rises with temperature and humidity. Gas-fired combined-cycle and peaking units provide the marginal generation. The fuel planning team has translated the heat into a **25% increase** in monthly gas requirements.

## 3. Questions management wants answered
1. What is the new total monthly requirement and its cost under each strategy?
2. How much more than the original budget will fuel cost? How much of that is caused by price, and how much by volume?
3. What are the potential savings of fixed and hybrid strategies compared with all-spot?
4. What happens if prices fall to $3.00 or rise to $6.00?
5. How large is the pipeline constraint risk, and how should it be mitigated?
6. Which strategy is recommended, and what are the assumptions and limitations?

## 4. Known limitations of this test case
- A fixed-price offer at the **old** price ($3.50) while spot is **$4.55** would be unusual in a real rising market. Treat it as a test assumption that must be verified against the forward curve, the counterparty and credit terms.
- The 25% volume increase is given, not derived from a load model.
- Basis, transport fuel retention, taxes and imbalance penalties are excluded unless stated.
