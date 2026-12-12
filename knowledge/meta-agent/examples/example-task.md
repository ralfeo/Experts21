# Example: Capability-gap analysis for a new design need

- **Date:** 2026-12-12
- **Status:** HYPOTHETICAL (training example of the expected output style)
- **Based on:** Guide B Step 6 design-role requirement (Sprint 2)
- **Note:** This example shows structure and method only. It deliberately leaves results blank so it cannot act as an answer key in blind tests; compute every number fresh (with `python3`) and have `calculation-auditor` verify it.

## Example task
> Use the meta-agent. The course guide asks for Apple-style UI and UX designers. Check the roster for overlap and propose the smallest change.

## Expected output style
1. **Bottom line** in 1–3 sentences, with the key number.
2. **Why it matters**: financial, operational and risk impact.
3. **Analysis** with a table like this:

| Gap | Evidence | Proposed change | Model | Priority |
|---|---|---|---|---|
| Apple-style visual UI | Course requirement; no owner of glass tokens | New `ui-designer-apple-liquid-glass` (Sable) | sonnet | High |
| Apple-style UX/IA | Course requirement; Uma overloaded | New `ux-designer-apple-hig` (Wren); Uma stays accessibility lead | sonnet | High |

4. **Recommendation and next steps** for human decision-makers (owner, action, date).
5. **Assumptions & Limitations**, with every input labeled [VERIFIED], [CONTEXT] or [HYPOTHETICAL].
6. **Knowledge documents used** table.

## Points to get right
- Show the diff for each file, the roster/brains/CLAUDE.md updates, and the `npm run build && npm test` result.
- Record the smoke-test prompt and result honestly.
