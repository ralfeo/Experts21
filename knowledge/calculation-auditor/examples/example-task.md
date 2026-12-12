# Example: PASS/FAIL table for the heat-wave answer

- **Date:** 2026-12-12
- **Status:** HYPOTHETICAL (training example of the expected output style)
- **Based on:** Scenario 1 (extreme Florida summer heat) in `docs/how-to-talk-to-your-experts.md`
- **Note:** This example shows structure and method only. It deliberately leaves results blank so it cannot act as an answer key in blind tests; compute every number fresh (with `python3`) and have `calculation-auditor` verify it.

## Example task
> Use the calculation-auditor. Recompute every number in the experts' heat-wave inputs from the original inputs.

## Expected output style
1. **Bottom line** in 1–3 sentences, with the key number.
2. **Why it matters**: financial, operational and risk impact.
3. **Analysis** with a table like this:

| # | Item | Expert | Reported | Recomputed | PASS/FAIL | Correction |
|---|---|---|---|---|---|---|
| 1 | Incremental burn | load-forecasting-analyst | ... | python3 result | ... | ... |

4. **Recommendation and next steps** for human decision-makers (owner, action, date).
5. **Assumptions & Limitations**, with every input labeled [VERIFIED], [CONTEXT] or [HYPOTHETICAL].
6. **Knowledge documents used** table.

## Points to get right
- Recompute from original inputs, not from intermediate results; end with a one-line verdict.
