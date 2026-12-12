# Example: Consolidating the heat-wave team answer

- **Date:** 2026-12-12
- **Status:** HYPOTHETICAL (training example of the expected output style)
- **Based on:** Scenario 1 (extreme Florida summer heat) in `docs/how-to-talk-to-your-experts.md`
- **Note:** This example shows structure and method only. It deliberately leaves results blank so it cannot act as an answer key in blind tests; compute every number fresh (with `python3`) and have `calculation-auditor` verify it.

## Example task
> Use the orchestrator agent. A 10-day heat wave (+18% burn) and a hotter remainder of July (+5%) hit a 3,100,000 MMBtu normal-burn plan; 60% of normal burn is hedged. Estimate the July gas requirement and cost, variance vs budget, exposure per $0.10/MMBtu, and give an executive recommendation.

## Expected output style
1. **Bottom line** in 1–3 sentences, with the key number.
2. **Why it matters**: financial, operational and risk impact.
3. **Analysis** with a table like this:

| Stage | Expert | Brief (self-contained) | Output handed on |
|---|---|---|---|
| 1 | meteorologist | Heat-wave duration, intensity, confidence | Weather scenario |
| 2 | load-forecasting-analyst, generation-dispatch-analyst | Incremental MWh and gas burn | Burn by day |
| 3 | natural-gas-trader, commodity-risk-analyst | Open position, cost, exposure | Cost and risk tables |
| 4 | financial-analyst, then calculation-auditor | Variance split, PASS/FAIL | Verified numbers |

4. **Recommendation and next steps** for human decision-makers (owner, action, date).
5. **Assumptions & Limitations**, with every input labeled [VERIFIED], [CONTEXT] or [HYPOTHETICAL].
6. **Knowledge documents used** table.

## Points to get right
- Run independent experts in the same wave in parallel; every hand-off goes through you.
- Publish only auditor-verified numbers; log conflicts and how the precedence order resolved them.
- Close with owners and next steps for human decision-makers.
