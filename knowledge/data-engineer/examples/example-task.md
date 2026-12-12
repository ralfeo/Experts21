# Example: Add a public data series

- **Date:** 2026-12-12
- **Status:** HYPOTHETICAL (example of the expected output style; values are illustrative)

## Example task
> Add EIA Henry Hub daily spot prices as a reference layer.

## Expected output style
1. **Bottom line** (1–3 sentences) and **why it matters** (user, cost, risk).
2. **Analysis** as a table, for example:

| Field | Value |
|---|---|
| Source | EIA API v2, natural gas prices |
| Provenance fields | source, url, retrieved_at, status=PUBLIC-VERIFIED |
| Separation | Never mixed into simulated prices |
| Key handling | Server-side env var only |

3. **Recommendation and next steps** with owners; changes only on the development branch, production only after owner approval.
4. **Assumptions & Limitations**, labeled [VERIFIED], [CONTEXT] or [HYPOTHETICAL].
5. **Knowledge documents used** table.
