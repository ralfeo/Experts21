# Example: Trace a requirement to evidence

- **Date:** 2026-12-12
- **Status:** HYPOTHETICAL (example of the expected output style; values are illustrative)

## Example task
> Trace the requirement "Studio commits go to the dev branch, not main" to features, tests and owners.

## Expected output style
1. **Bottom line** (1–3 sentences) and **why it matters** (user, cost, risk).
2. **Analysis** as a table, for example:

| Req ID | Requirement | Source | Feature | Test | Owner | Status |
|---|---|---|---|---|---|---|
| R-STU-03 | Studio commits target the dev branch only | Owner decision, decisions.md | Studio commit function | `tests/studio.test.mts` branch check | backend-engineer | In progress [HYPOTHETICAL] |

3. **Recommendation and next steps** with owners; changes only on the development branch, production only after owner approval.
4. **Assumptions & Limitations**, labeled [VERIFIED], [CONTEXT] or [HYPOTHETICAL].
5. **Knowledge documents used** table.
