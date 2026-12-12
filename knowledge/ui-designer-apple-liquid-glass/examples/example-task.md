# Example: Token spec for the glass command bar

- **Date:** 2026-12-12
- **Status:** HYPOTHETICAL (example of the expected output style; values are illustrative)

## Example task
> Specify tokens for the glass command bar floating over the map.

## Expected output style
1. **Bottom line** (1–3 sentences) and **why it matters** (user, cost, risk).
2. **Analysis** as a table, for example:

| Token | Value | Usage | Check |
|---|---|---|---|
| `--glass-bg` | rgba(10, 25, 47, 0.62) [HYPOTHETICAL] | Command bar | Text ≥ 4.5:1 on worst-case map |
| `--glass-blur` | 16px | backdrop-filter | Fallback: opaque navy |
| `--space-2` | 8px | Inner padding | 8-point grid |
| `--font-num` | tabular-nums | Prices, volumes | Alignment |

3. **Recommendation and next steps** with owners; changes only on the development branch, production only after owner approval.
4. **Assumptions & Limitations**, labeled [VERIFIED], [CONTEXT] or [HYPOTHETICAL].
5. **Knowledge documents used** table.
