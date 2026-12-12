# Example: Review a Studio pull request

- **Date:** 2026-12-12
- **Status:** HYPOTHETICAL (example of the expected output style; values are illustrative)

## Example task
> Review a change that adds a Studio commit endpoint.

## Expected output style
1. **Bottom line** (1–3 sentences) and **why it matters** (user, cost, risk).
2. **Analysis** as a table, for example:

| OWASP | Check | Finding | Severity | Fix |
|---|---|---|---|---|
| A01 | Admin check server-side on every route | ... | ... | ... |
| A07 | No password in logs or client | ... | ... | ... |
| A08 | Commits only to the dev branch; owner approval | ... | ... | ... |

3. **Recommendation and next steps** with owners; changes only on the development branch, production only after owner approval.
4. **Assumptions & Limitations**, labeled [VERIFIED], [CONTEXT] or [HYPOTHETICAL].
5. **Knowledge documents used** table.
