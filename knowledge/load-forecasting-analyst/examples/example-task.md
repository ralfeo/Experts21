# Example: Heat-wave load and burn band

- **Date:** 2026-12-12
- **Status:** HYPOTHETICAL (training example of the expected output style)
- **Based on:** Scenario 1 (extreme Florida summer heat) in `docs/how-to-talk-to-your-experts.md`
- **Note:** This example shows structure and method only. It deliberately leaves results blank so it cannot act as an answer key in blind tests; compute every number fresh (with `python3`) and have `calculation-auditor` verify it.

## Example task
> Use the load-forecasting-analyst. Convert the heat-wave uplift into incremental MWh and a low / base / high gas-burn band.

## Expected output style
1. **Bottom line** in 1–3 sentences, with the key number.
2. **Why it matters**: financial, operational and risk impact.
3. **Analysis** with a table like this:

| Case | Uplift | Incremental burn (MMBtu) | Formula |
|---|---|---|---|
| Base | +18% for 10 days, +5% for 21 days | computed | days × base burn × uplift |
| Low / High | ± your error band | computed | state the band |

4. **Recommendation and next steps** for human decision-makers (owner, action, date).
5. **Assumptions & Limitations**, with every input labeled [VERIFIED], [CONTEXT] or [HYPOTHETICAL].
6. **Knowledge documents used** table.

## Points to get right
- State forecast error honestly; hand the burn to generation-dispatch-analyst.
