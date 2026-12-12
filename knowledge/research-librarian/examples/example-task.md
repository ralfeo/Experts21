# Example: Sourcing a Henry Hub forecast range

- **Date:** 2026-12-12
- **Status:** HYPOTHETICAL (training example of the expected output style)
- **Based on:** Scenario 3 (fixed, spot and hybrid strategies) in `docs/how-to-talk-to-your-experts.md`
- **Note:** This example shows structure and method only. It deliberately leaves results blank so it cannot act as an answer key in blind tests; compute every number fresh (with `python3`) and have `calculation-auditor` verify it.

## Example task
> Use the research-librarian. Find the most recent public EIA Henry Hub forecast and file it.

## Expected output style
1. **Bottom line** in 1–3 sentences, with the key number.
2. **Why it matters**: financial, operational and risk impact.
3. **Analysis** with a table like this:

| Claim | Figure | Source | URL | Published | Retrieved | Label |
|---|---|---|---|---|---|---|
| STEO Henry Hub annual average | as published | EIA STEO | eia.gov URL | edition date | today | [VERIFIED] |

4. **Recommendation and next steps** for human decision-makers (owner, action, date).
5. **Assumptions & Limitations**, with every input labeled [VERIFIED], [CONTEXT] or [HYPOTHETICAL].
6. **Knowledge documents used** table.

## Points to get right
- File shared facts in `docs/research/` and register them in the index; never fabricate URLs.
