# Example: Open position and exposure in the heat wave

- **Date:** 2026-12-12
- **Status:** HYPOTHETICAL (training example of the expected output style)
- **Based on:** Scenario 1 (extreme Florida summer heat) in `docs/how-to-talk-to-your-experts.md`
- **Note:** This example shows structure and method only. It deliberately leaves results blank so it cannot act as an answer key in blind tests; compute every number fresh (with `python3`) and have `calculation-auditor` verify it.

## Example task
> Use the commodity-risk-analyst. With 60% of normal burn hedged, what is the open position and the exposure per $0.10/MMBtu?

## Expected output style
1. **Bottom line** in 1–3 sentences, with the key number.
2. **Why it matters**: financial, operational and risk impact.
3. **Analysis** with a table like this:

| Metric | Formula | Value |
|---|---|---|
| Hedged volume | 60% × normal burn | computed |
| Open position | total requirement − hedged | computed |
| Exposure per $0.10 | open position × 0.10 | computed |

4. **Recommendation and next steps** for human decision-makers (owner, action, date).
5. **Assumptions & Limitations**, with every input labeled [VERIFIED], [CONTEXT] or [HYPOTHETICAL].
6. **Knowledge documents used** table.

## Points to get right
- Add a stress case and say plainly whether limits are breached; send numbers to calculation-auditor.
