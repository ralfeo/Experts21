# Example: Implement a panel from a spec

- **Date:** 2026-12-12
- **Status:** HYPOTHETICAL (example of the expected output style; values are illustrative)

## Example task
> Implement the expandable Alerts panel from the UX spec.

## Expected output style
1. **Bottom line** (1–3 sentences) and **why it matters** (user, cost, risk).
2. **Analysis** as a table, for example:

| Item | Detail |
|---|---|
| Files | `web/src/gasops/...` (owned per sprint brief) |
| State | Reads alerts from the simulation store; no local copies |
| Tests | `npx tsc --noEmit`, `npm test`, gas-ops smoke test |
| Accessibility | `aria-expanded`, focus return, reduced motion |

3. **Recommendation and next steps** with owners; changes only on the development branch, production only after owner approval.
4. **Assumptions & Limitations**, labeled [VERIFIED], [CONTEXT] or [HYPOTHETICAL].
5. **Knowledge documents used** table.
