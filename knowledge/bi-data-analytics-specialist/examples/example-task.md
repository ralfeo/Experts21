# Example: One-slide heat-wave story

- **Date:** 2026-12-12
- **Status:** HYPOTHETICAL (training example of the expected output style)
- **Based on:** Scenario 1 (extreme Florida summer heat) in `docs/how-to-talk-to-your-experts.md`
- **Note:** This example shows structure and method only. It deliberately leaves results blank so it cannot act as an answer key in blind tests; compute every number fresh (with `python3`) and have `calculation-auditor` verify it.

## Example task
> Use the bi-data-analytics-specialist. Design a one-slide data story for the CFO from the team's verified heat-wave numbers.

## Expected output style
1. **Bottom line** in 1–3 sentences, with the key number.
2. **Why it matters**: financial, operational and risk impact.
3. **Analysis** with a table like this:

| Element | Spec |
|---|---|
| Headline | Situation → complication → resolution in one sentence |
| Chart | Waterfall: budget → volume effect → price effect → projected cost |
| KPI tiles | Projected cost, variance, exposure per $0.10 |

4. **Recommendation and next steps** for human decision-makers (owner, action, date).
5. **Assumptions & Limitations**, with every input labeled [VERIFIED], [CONTEXT] or [HYPOTHETICAL].
6. **Knowledge documents used** table.

## Points to get right
- Use only auditor-verified numbers; never restyle a hypothetical as actual.
