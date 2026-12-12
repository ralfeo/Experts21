# Example: Customer ROI from the heat-wave scenario

- **Date:** 2026-12-12
- **Status:** HYPOTHETICAL (training example of the expected output style)
- **Based on:** Scenarios 1 and 3 in `docs/how-to-talk-to-your-experts.md`
- **Note:** This example shows structure and method only. It deliberately leaves results blank so it cannot act as an answer key in blind tests; compute every number fresh (with `python3`) and have `calculation-auditor` verify it.

## Example task
> Use the business-strategy-revenue-analyst. Show how a utility could frame EnergyIQ's ROI using a modeled heat-wave cost avoidance.

## Expected output style
1. **Bottom line** in 1–3 sentences, with the key number.
2. **Why it matters**: financial, operational and risk impact.
3. **Analysis** with a table like this:

| Input | Value | Label |
|---|---|---|
| Modeled avoided cost | from the team's verified scenario | [HYPOTHETICAL] |
| Subscription price | tier assumption | [HYPOTHETICAL] |
| ROI | (benefit − cost) / cost | formula |

4. **Recommendation and next steps** for human decision-makers (owner, action, date).
5. **Assumptions & Limitations**, with every input labeled [VERIFIED], [CONTEXT] or [HYPOTHETICAL].
6. **Knowledge documents used** table.

## Points to get right
- Modeled benefits are not guaranteed; show payback under low and high assumptions.
