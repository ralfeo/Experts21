# Example: Forecast range for the 12-month strategy

- **Date:** 2026-12-12
- **Status:** HYPOTHETICAL (training example of the expected output style)
- **Based on:** Scenario 3 (fixed, spot and hybrid strategies) in `docs/how-to-talk-to-your-experts.md`
- **Note:** This example shows structure and method only. It deliberately leaves results blank so it cannot act as an answer key in blind tests; compute every number fresh (with `python3`) and have `calculation-auditor` verify it.

## Example task
> Use the energy-market-analyst. Give low / base / high annual-average Henry Hub assumptions for the strategy comparison, with sources.

## Expected output style
1. **Bottom line** in 1–3 sentences, with the key number.
2. **Why it matters**: financial, operational and risk impact.
3. **Analysis** with a table like this:

| Case | Price ($/MMBtu) | Basis for the case | Label |
|---|---|---|---|
| Low | 2.80 | Scenario input | [HYPOTHETICAL] |
| Base | 3.70 | Scenario input | [HYPOTHETICAL] |
| High | 5.20 | Scenario input | [HYPOTHETICAL] |
| EIA forecast range | cite edition and date | Research §3.3 | [VERIFIED] |

4. **Recommendation and next steps** for human decision-makers (owner, action, date).
5. **Assumptions & Limitations**, with every input labeled [VERIFIED], [CONTEXT] or [HYPOTHETICAL].
6. **Knowledge documents used** table.

## Points to get right
- Never give a single-point forecast without a range; date every price.
