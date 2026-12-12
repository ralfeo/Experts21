# Example: Fixed vs spot vs hybrid for the fictional procurement test

- **Date:** 2026-12-12
- **Status:** HYPOTHETICAL (training example of the expected output style)
- **Based on:** test case NG-TEST-001 (`knowledge/natural-gas-trader/fictional-gas-procurement-test-report.md`, see `docs/testing/agent-test-results.md`)
- **Note:** This example shows structure and method only. It deliberately leaves results blank so it cannot act as an answer key in blind tests; compute every number fresh (with `python3`) and have `calculation-auditor` verify it.

## Example task
> Use the natural-gas-trader. Using the most recent procurement report in your knowledge folder, compare all-fixed, all-spot and hybrid purchases, with breakeven and sensitivity per $0.10/MMBtu.

## Expected output style
1. **Bottom line** in 1–3 sentences, with the key number.
2. **Why it matters**: financial, operational and risk impact.
3. **Analysis** with a table like this:

| Strategy | Volume (MMBtu) | Price ($/MMBtu) | Cost ($) | Formula |
|---|---|---|---|---|
| All fixed | V | P_fixed | ... | V × P_fixed |
| All spot | V | P_spot | ... | V × P_spot |
| Hybrid | V_fix + V_spot | mix | ... | V_fix × P_fixed + V_spot × P_spot |

4. **Recommendation and next steps** for human decision-makers (owner, action, date).
5. **Assumptions & Limitations**, with every input labeled [VERIFIED], [CONTEXT] or [HYPOTHETICAL].
6. **Knowledge documents used** table.

## Points to get right
- Compute every value with `python3 -c` and show the formula.
- Label the report FICTIONAL / FOR TESTING; call savings modeled, not guaranteed; never execute a trade.
