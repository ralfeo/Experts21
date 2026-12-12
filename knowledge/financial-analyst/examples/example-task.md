# Example: Budget variance split into price and volume

- **Date:** 2026-12-12
- **Status:** HYPOTHETICAL (training example of the expected output style)
- **Based on:** Scenario 1 (extreme Florida summer heat) in `docs/how-to-talk-to-your-experts.md`
- **Note:** This example shows structure and method only. It deliberately leaves results blank so it cannot act as an answer key in blind tests; compute every number fresh (with `python3`) and have `calculation-auditor` verify it.

## Example task
> Use the financial-analyst. Split July's variance vs budget into volume and price effects.

## Expected output style
1. **Bottom line** in 1–3 sentences, with the key number.
2. **Why it matters**: financial, operational and risk impact.
3. **Analysis** with a table like this:

| Item | Formula | Value |
|---|---|---|
| Budget | normal burn × budget price | computed |
| Volume effect | incremental burn × budget price | computed |
| Price effect | total variance − volume effect | computed |

4. **Recommendation and next steps** for human decision-makers (owner, action, date).
5. **Assumptions & Limitations**, with every input labeled [VERIFIED], [CONTEXT] or [HYPOTHETICAL].
6. **Knowledge documents used** table.

## Points to get right
- Use one volume basis throughout (the auditor once caught a mixed-basis $/MWh error).
- Present savings as modeled outcomes under stated assumptions.
