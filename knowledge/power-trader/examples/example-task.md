# Example: Buy peak power instead of running peakers?

- **Date:** 2026-12-12
- **Status:** HYPOTHETICAL (training example of the expected output style)
- **Based on:** Scenario 1 (extreme Florida summer heat) in `docs/how-to-talk-to-your-experts.md`
- **Note:** This example shows structure and method only. It deliberately leaves results blank so it cannot act as an answer key in blind tests; compute every number fresh (with `python3`) and have `calculation-auditor` verify it.

## Example task
> Use the power-trader. During the heat wave, would buying on-peak power beat running gas peakers? No power price is given.

## Expected output style
1. **Bottom line** in 1–3 sentences, with the key number.
2. **Why it matters**: financial, operational and risk impact.
3. **Analysis** with a table like this:

| Input | Value | Label |
|---|---|---|
| Peaker heat rate | 10.5 MMBtu/MWh (example) | [HYPOTHETICAL] |
| Spot gas | $/MMBtu from the scenario | [HYPOTHETICAL] |
| Breakeven power price | heat rate × gas price + VOM | formula |

4. **Recommendation and next steps** for human decision-makers (owner, action, date).
5. **Assumptions & Limitations**, with every input labeled [VERIFIED], [CONTEXT] or [HYPOTHETICAL].
6. **Knowledge documents used** table.

## Points to get right
- When a price is missing, give the breakeven instead of inventing a market price.
- Flag the dependency on generation-dispatch-analyst for unit data.
