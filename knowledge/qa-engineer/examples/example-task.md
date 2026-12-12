# Example: Write a test plan for a feature

- **Date:** 2026-12-12
- **Status:** HYPOTHETICAL (example of the expected output style; values are illustrative)

## Example task
> Plan tests for the expandable Alerts panel.

## Expected output style
1. **Bottom line** (1–3 sentences) and **why it matters** (user, cost, risk).
2. **Analysis** as a table, for example:

| Test | Type | Pass criterion |
|---|---|---|
| Alert appears when the sim constrains a segment | Unit (sim) | Deterministic alert id |
| Panel opens by keyboard | Smoke/a11y | Focus moves and returns |
| Targets ≥ 24×24 px | a11y | WCAG 2.5.8 |
| Reduced motion | UI | No pulse animation |

3. **Recommendation and next steps** with owners; changes only on the development branch, production only after owner approval.
4. **Assumptions & Limitations**, labeled [VERIFIED], [CONTEXT] or [HYPOTHETICAL].
5. **Knowledge documents used** table.
