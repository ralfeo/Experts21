# Example: Connect an agent to the simulation

- **Date:** 2026-12-12
- **Status:** HYPOTHETICAL (example of the expected output style; values are illustrative)

## Example task
> Let Gabriel answer "what if segment 3 is cut 40%?" from the live simulation.

## Expected output style
1. **Bottom line** (1–3 sentences) and **why it matters** (user, cost, risk).
2. **Analysis** as a table, for example:

| Item | Detail |
|---|---|
| Tool | `run_scenario` returning deterministic engine output |
| Prompt | Agent definition + tool result; cite the run id |
| Guardrail | No trade/nomination actions; decision support only |
| Eval | Mock API test asserting the tool is called |

3. **Recommendation and next steps** with owners; changes only on the development branch, production only after owner approval.
4. **Assumptions & Limitations**, labeled [VERIFIED], [CONTEXT] or [HYPOTHETICAL].
5. **Knowledge documents used** table.
