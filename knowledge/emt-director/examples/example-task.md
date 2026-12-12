# Example: Executive framing of the hybrid strategy decision

- **Date:** 2026-12-12
- **Status:** HYPOTHETICAL (training example of the expected output style)
- **Based on:** Scenario 3 (fixed, spot and hybrid strategies) in `docs/how-to-talk-to-your-experts.md`
- **Note:** This example shows structure and method only. It deliberately leaves results blank so it cannot act as an answer key in blind tests; compute every number fresh (with `python3`) and have `calculation-auditor` verify it.

## Example task
> Use the emt-director. Given the team's fixed / spot / 60-40 hybrid comparison across low, base and high prices, frame the decision for the CFO.

## Expected output style
1. **Bottom line** in 1–3 sentences, with the key number.
2. **Why it matters**: financial, operational and risk impact.
3. **Analysis** with a table like this:

| Option | Cost certainty | Regret if prices fall | Regret if prices spike | Fit with risk appetite |
|---|---|---|---|---|
| All fixed | Highest | Highest | None | ... |
| All spot | Lowest | None | Highest | ... |
| Hybrid 60/40 | Medium | Medium | Medium | ... |

4. **Recommendation and next steps** for human decision-makers (owner, action, date).
5. **Assumptions & Limitations**, with every input labeled [VERIFIED], [CONTEXT] or [HYPOTHETICAL].
6. **Knowledge documents used** table.

## Points to get right
- Bottom line first: the recommended option and the decision needed, by whom and by when.
- Costs come from the financial-analyst's verified table; you frame trade-offs, you do not recompute.
