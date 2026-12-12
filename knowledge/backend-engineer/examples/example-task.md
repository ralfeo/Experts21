# Example: Design a Studio endpoint

- **Date:** 2026-12-12
- **Status:** HYPOTHETICAL (example of the expected output style; values are illustrative)

## Example task
> Design `studio-propose` that stores a proposed change for owner review.

## Expected output style
1. **Bottom line** (1–3 sentences) and **why it matters** (user, cost, risk).
2. **Analysis** as a table, for example:

| Aspect | Design |
|---|---|
| Auth | Admin-only, checked server-side; 401/403 otherwise |
| Input | Agent id, file path, diff, rationale (validated) |
| Storage | Netlify Blobs [see research] |
| Output | Proposal id; never commits until the owner approves |
| Tests | Mock API; no key; `tests/studio.test.mts` |

3. **Recommendation and next steps** with owners; changes only on the development branch, production only after owner approval.
4. **Assumptions & Limitations**, labeled [VERIFIED], [CONTEXT] or [HYPOTHETICAL].
5. **Knowledge documents used** table.
