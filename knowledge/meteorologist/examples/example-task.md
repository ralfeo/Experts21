# Example: Heat-wave cooling degree days

- **Date:** 2026-12-12
- **Status:** HYPOTHETICAL (training example of the expected output style)
- **Based on:** Scenario 1 (extreme Florida summer heat) in `docs/how-to-talk-to-your-experts.md`
- **Note:** This example shows structure and method only. It deliberately leaves results blank so it cannot act as an answer key in blind tests; compute every number fresh (with `python3`) and have `calculation-auditor` verify it.

## Example task
> Use the meteorologist. What does a week of 98°F highs and 80°F lows mean in cooling degree days versus a normal Florida July?

## Expected output style
1. **Bottom line** in 1–3 sentences, with the key number.
2. **Why it matters**: financial, operational and risk impact.
3. **Analysis** with a table like this:

| Day type | High / Low (°F) | Mean (°F) | CDD (base 65°F) |
|---|---|---|---|
| Heat wave | 98 / 80 | (98+80)/2 | mean − 65 |
| Normal (assumed) | state source or label [HYPOTHETICAL] | ... | ... |

4. **Recommendation and next steps** for human decision-makers (owner, action, date).
5. **Assumptions & Limitations**, with every input labeled [VERIFIED], [CONTEXT] or [HYPOTHETICAL].
6. **Knowledge documents used** table.

## Points to get right
- Give confidence and persistence odds in words and numbers; cite NWS/NOAA for real forecasts.
