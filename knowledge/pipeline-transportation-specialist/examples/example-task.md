# Example: Is the alternative route feasible?

- **Date:** 2026-12-12
- **Status:** HYPOTHETICAL (training example of the expected output style)
- **Based on:** Scenario 2 (pipeline disruption) in `docs/how-to-talk-to-your-experts.md`
- **Note:** This example shows structure and method only. It deliberately leaves results blank so it cannot act as an answer key in blind tests; compute every number fresh (with `python3`) and have `calculation-auditor` verify it.

## Example task
> Use the pipeline-transportation-specialist. Pipeline A is cut 40%. Is moving up to 10,000 MMBtu/d of released capacity on Pipeline B physically and contractually feasible?

## Expected output style
1. **Bottom line** in 1–3 sentences, with the key number.
2. **Why it matters**: financial, operational and risk impact.
3. **Analysis** with a table like this:

| Check | Question | Result | Label |
|---|---|---|---|
| Physical | Does B reach the plant's delivery point? | ... | [HYPOTHETICAL] network |
| Contractual | Is released capacity firm or recallable? | ... | [CONTEXT] |
| Timing | Which nomination cycle is still open? | ... | [CONTEXT] |

4. **Recommendation and next steps** for human decision-makers (owner, action, date).
5. **Assumptions & Limitations**, with every input labeled [VERIFIED], [CONTEXT] or [HYPOTHETICAL].
6. **Knowledge documents used** table.

## Points to get right
- Pipeline A and B are generic placeholders, not real pipelines.
