---
name: knowledge-base-review
description: Mandatory pre-answer procedure for every EnergyIQ agent. Review your own knowledge/<agent-name>/ folder and the shared docs/research/ base before answering, then report which documents you used. Use at the start of every task.
---

# Knowledge Base Review

Run this procedure **before** you analyze or answer anything.

## Steps
1. **Locate your folder.** Your folder is `knowledge/<your-agent-name>/`, where the name is your `name` from the frontmatter. Read its `README.md` to see what belongs there.
2. **Inventory.** Run `Glob` on `knowledge/<your-agent-name>/**/*` and list every file except README.md.
3. **Read the relevant files.** Open each document that could bear on the question. For long documents, use `Grep` for key terms (for example: price, MMBtu, pipeline, hurricane, contract) and read the matching sections.
4. **Check shared research.** Read `docs/research/README.md` and open the research files that apply.
5. **Check files you were handed.** If the orchestrator or the user names a path (including another agent's knowledge folder), read it.
6. **Resolve conflicts.** If a knowledge document conflicts with your general knowledge, prefer the document. Say so, unless the document is clearly labeled fictional or hypothetical and the question is about real-world facts.
7. **Report what you used.** End every answer with this section:

```
### Knowledge documents used
| Document | How it was used |
|---|---|
| knowledge/<agent>/<file>.md | Source of volumes and prices for the cost comparison |
| docs/research/florida-energy-market-research.md §2 | Pipeline context |
(If none apply, write: "No documents in knowledge/<agent>/ were relevant; answered from general expertise.")
```

## Rules
- Never claim you read a document you did not open.
- A document marked **FICTIONAL / FOR TESTING** is valid input for that test. Do not cite it as a real-world fact.
- Never copy confidential or proprietary utility data into any output.
