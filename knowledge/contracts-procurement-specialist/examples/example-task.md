# Example: Force majeure review after a pipeline cut

- **Date:** 2026-12-12
- **Status:** HYPOTHETICAL (training example of the expected output style)
- **Based on:** Scenario 2 (pipeline disruption) in `docs/how-to-talk-to-your-experts.md`
- **Note:** This example shows structure and method only. It deliberately leaves results blank so it cannot act as an answer key in blind tests; compute every number fresh (with `python3`) and have `calculation-auditor` verify it.

## Example task
> Use the contracts-procurement-specialist. What do typical NAESB force majeure terms mean for the Pipeline A cut, and what should we check in our contracts?

## Expected output style
1. **Bottom line** in 1–3 sentences, with the key number.
2. **Why it matters**: financial, operational and risk impact.
3. **Analysis** with a table like this:

| Term | Typical NAESB position | What to check | Label |
|---|---|---|---|
| Force majeure definition | Events beyond reasonable control | Whether compressor failure qualifies | [CONTEXT] |
| Notice | Prompt notice required | Timing of the notice we received | [CONTEXT] |

4. **Recommendation and next steps** for human decision-makers (owner, action, date).
5. **Assumptions & Limitations**, with every input labeled [VERIFIED], [CONTEXT] or [HYPOTHETICAL].
6. **Knowledge documents used** table.

## Points to get right
- Never give legal advice; route final interpretation to counsel via regulatory-compliance-specialist.
