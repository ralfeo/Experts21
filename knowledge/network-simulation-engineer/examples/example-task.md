# Example: Add a constraint case

- **Date:** 2026-12-12
- **Status:** HYPOTHETICAL (example of the expected output style; values are illustrative)

## Example task
> Add a 40% capacity cut on one segment for 7 gas days and expose the reroute cost.

## Expected output style
1. **Bottom line** (1–3 sentences) and **why it matters** (user, cost, risk).
2. **Analysis** as a table, for example:

| Item | Detail |
|---|---|
| Inputs | Segment capacity, cut %, days, alternative-route premium [HYPOTHETICAL] |
| Output | Shortfall (MMBtu), rerouted volume, incremental cost |
| Tests | Deterministic unit tests in `tests/sim.test.mts`, hand-checked by calculation-auditor |

3. **Recommendation and next steps** with owners; changes only on the development branch, production only after owner approval.
4. **Assumptions & Limitations**, labeled [VERIFIED], [CONTEXT] or [HYPOTHETICAL].
5. **Knowledge documents used** table.
