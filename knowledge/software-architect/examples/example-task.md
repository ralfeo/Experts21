# Example: Design review of a new Studio feature

- **Date:** 2026-12-12
- **Status:** HYPOTHETICAL (example of the expected output style; values are illustrative)

## Example task
> Review the proposal to let the Studio call the GitHub API directly from the browser.

## Expected output style
1. **Bottom line** (1–3 sentences) and **why it matters** (user, cost, risk).
2. **Analysis** as a table, for example:

| Concern | Finding | Decision | Label |
|---|---|---|---|
| Token exposure | A browser call needs the token in client code | Reject; route through a server function | [VERIFIED] Vite env docs |
| Branch target | Must be the dev branch | Enforce server-side | [CONTEXT] |

3. **Recommendation and next steps** with owners; changes only on the development branch, production only after owner approval.
4. **Assumptions & Limitations**, labeled [VERIFIED], [CONTEXT] or [HYPOTHETICAL].
5. **Knowledge documents used** table.
