# Example: Release checklist for a branch deploy

- **Date:** 2026-12-12
- **Status:** HYPOTHETICAL (example of the expected output style; values are illustrative)

## Example task
> Prepare the branch deploy of the Sprint 2 control center.

## Expected output style
1. **Bottom line** (1–3 sentences) and **why it matters** (user, cost, risk).
2. **Analysis** as a table, for example:

| Step | Check | Evidence |
|---|---|---|
| Build | `npm run build` passes | log |
| Test | `npm test` passes | log |
| Env | Keys set in Netlify, none in repo | `git grep` clean |
| Approval | Production untouched; owner reviews branch URL | decisions.md |

3. **Recommendation and next steps** with owners; changes only on the development branch, production only after owner approval.
4. **Assumptions & Limitations**, labeled [VERIFIED], [CONTEXT] or [HYPOTHETICAL].
5. **Knowledge documents used** table.
