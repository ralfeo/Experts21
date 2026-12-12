# Example: Accessibility review of Sable's glass panel

- **Date:** 2026-12-12
- **Status:** HYPOTHETICAL (example of the expected output style; values are illustrative)

## Example task
> Audit the glass command bar against WCAG 2.2 AA.

## Expected output style
1. **Bottom line** (1–3 sentences) and **why it matters** (user, cost, risk).
2. **Analysis** as a table, for example:

| Criterion | Check | Result | Fix | Owner |
|---|---|---|---|---|
| 1.4.3 | Text over blurred map | Measure worst case | Raise panel opacity / dim | Sable |
| 2.4.11 | Focus hidden under sticky bar | ... | scroll-padding-top | Felix |
| 2.5.8 | Layer toggles ≥ 24×24 px | ... | ... | Wren / Felix |

3. **Recommendation and next steps** with owners; changes only on the development branch, production only after owner approval.
4. **Assumptions & Limitations**, labeled [VERIFIED], [CONTEXT] or [HYPOTHETICAL].
5. **Knowledge documents used** table.
