# Example: Who feels the heat-wave pain most?

- **Date:** 2026-12-12
- **Status:** HYPOTHETICAL (training example of the expected output style)
- **Based on:** Scenario 1 (extreme Florida summer heat) in `docs/how-to-talk-to-your-experts.md`
- **Note:** This example shows structure and method only. It deliberately leaves results blank so it cannot act as an answer key in blind tests; compute every number fresh (with `python3`) and have `calculation-auditor` verify it.

## Example task
> Use the market-strategy-analyst. Which utility segments (IOU, municipal, cooperative) gain most from heat-wave decision support, and why?

## Expected output style
1. **Bottom line** in 1–3 sentences, with the key number.
2. **Why it matters**: financial, operational and risk impact.
3. **Analysis** with a table like this:

| Segment | Pain point | Buying center | Evidence | Label |
|---|---|---|---|---|
| Municipal | Thin trading staff | GM, fuel buyer | cite public source | [VERIFIED]/[CONTEXT] |
| Cooperative | ... | ... | ... | ... |

4. **Recommendation and next steps** for human decision-makers (owner, action, date).
5. **Assumptions & Limitations**, with every input labeled [VERIFIED], [CONTEXT] or [HYPOTHETICAL].
6. **Knowledge documents used** table.

## Points to get right
- Cite public sources (EIA, APPA, NRECA) for segment counts; never invent market sizes.
