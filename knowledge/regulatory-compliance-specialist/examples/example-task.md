# Example: Prudence screen for a 12-month fixed strip

- **Date:** 2026-12-12
- **Status:** HYPOTHETICAL (training example of the expected output style)
- **Based on:** Scenario 3 (fixed, spot and hybrid strategies) in `docs/how-to-talk-to-your-experts.md`
- **Note:** This example shows structure and method only. It deliberately leaves results blank so it cannot act as an answer key in blind tests; compute every number fresh (with `python3`) and have `calculation-auditor` verify it.

## Example task
> Use the regulatory-compliance-specialist. Screen a 12-month fixed-price purchase against Florida PSC fuel-clause prudence expectations.

## Expected output style
1. **Bottom line** in 1–3 sentences, with the key number.
2. **Why it matters**: financial, operational and risk impact.
3. **Analysis** with a table like this:

| Check | Regulator | Result | Evidence needed |
|---|---|---|---|
| Documented decision process | FPSC | Pass / Condition | Risk-committee minutes |
| Hedging plan consistency | FPSC | ... | Approved hedging plan |
| Swap reporting, if financial | CFTC | ... | Counterparty terms |

4. **Recommendation and next steps** for human decision-makers (owner, action, date).
5. **Assumptions & Limitations**, with every input labeled [VERIFIED], [CONTEXT] or [HYPOTHETICAL].
6. **Knowledge documents used** table.

## Points to get right
- Cite dockets and rules; say what must be verified with counsel.
