# Example: Gas burn behind the heat-wave load

- **Date:** 2026-12-12
- **Status:** HYPOTHETICAL (training example of the expected output style)
- **Based on:** Scenario 1 (extreme Florida summer heat) in `docs/how-to-talk-to-your-experts.md`
- **Note:** This example shows structure and method only. It deliberately leaves results blank so it cannot act as an answer key in blind tests; compute every number fresh (with `python3`) and have `calculation-auditor` verify it.

## Example task
> Use the generation-dispatch-analyst. Turn the incremental MWh into gas burn by unit type and say whether peakers or purchases should serve the peak.

## Expected output style
1. **Bottom line** in 1–3 sentences, with the key number.
2. **Why it matters**: financial, operational and risk impact.
3. **Analysis** with a table like this:

| Unit type | Heat rate (MMBtu/MWh) | MWh served | Burn (MMBtu) |
|---|---|---|---|
| Combined cycle | 7.5 [HYPOTHETICAL] | ... | heat rate × MWh |
| Peaker | 10.5 [HYPOTHETICAL] | ... | heat rate × MWh |

4. **Recommendation and next steps** for human decision-makers (owner, action, date).
5. **Assumptions & Limitations**, with every input labeled [VERIFIED], [CONTEXT] or [HYPOTHETICAL].
6. **Knowledge documents used** table.

## Points to get right
- Label unit data as hypothetical unless it comes from a public filing.
