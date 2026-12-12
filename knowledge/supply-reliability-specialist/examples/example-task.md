# Example: T-72h hurricane actions

- **Date:** 2026-12-12
- **Status:** HYPOTHETICAL (training example of the expected output style)
- **Based on:** Scenario 4 (hurricane preparedness) in `docs/how-to-talk-to-your-experts.md`
- **Note:** This example shows structure and method only. It deliberately leaves results blank so it cannot act as an answer key in blind tests; compute every number fresh (with `python3`) and have `calculation-auditor` verify it.

## Example task
> Use the supply-reliability-specialist. A Category 3 hurricane may reach the territory in 72 hours. Recommend T-72h actions with owners.

## Expected output style
1. **Bottom line** in 1–3 sentences, with the key number.
2. **Why it matters**: financial, operational and risk impact.
3. **Analysis** with a table like this:

| Time | Action | Owner | Trigger |
|---|---|---|---|
| T-72h | Confirm backup fuel inventory | supply-reliability-specialist | NHC advisory |
| T-48h | Adjust nominations for load loss | gas-scheduler | Landfall probability |
| T-24h | Staff and communications | emt-director | Warning issued |

4. **Recommendation and next steps** for human decision-makers (owner, action, date).
5. **Assumptions & Limitations**, with every input labeled [VERIFIED], [CONTEXT] or [HYPOTHETICAL].
6. **Knowledge documents used** table.

## Points to get right
- Quantification goes to commodity-risk-analyst and financial-analyst.
