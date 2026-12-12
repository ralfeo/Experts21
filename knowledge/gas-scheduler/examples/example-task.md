# Example: Covering a 40% firm cut for seven days

- **Date:** 2026-12-12
- **Status:** HYPOTHETICAL (training example of the expected output style)
- **Based on:** Scenario 2 (pipeline disruption) in `docs/how-to-talk-to-your-experts.md`
- **Note:** This example shows structure and method only. It deliberately leaves results blank so it cannot act as an answer key in blind tests; compute every number fresh (with `python3`) and have `calculation-auditor` verify it.

## Example task
> Use the gas-scheduler. Pipeline A cuts firm deliveries by 40% for 7 days. Size the shortfall and lay out the nomination-cycle plan to cover it.

## Expected output style
1. **Bottom line** in 1–3 sentences, with the key number.
2. **Why it matters**: financial, operational and risk impact.
3. **Analysis** with a table like this:

| Gas day | Requirement | Available firm | Shortfall | Cover (route, cycle) |
|---|---|---|---|---|
| D1 | 120,000 | A 48,000 + B 50,000 | computed | Timely/Evening cycle, released capacity on B |

4. **Recommendation and next steps** for human decision-makers (owner, action, date).
5. **Assumptions & Limitations**, with every input labeled [VERIFIED], [CONTEXT] or [HYPOTHETICAL].
6. **Knowledge documents used** table.

## Points to get right
- Use NAESB cycle names and deadlines from your skill; list OFO and imbalance-penalty risk.
- Decision support only: you draft nominations for human schedulers, never submit them.
