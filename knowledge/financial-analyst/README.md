# Knowledge Base: Fiona, Senior Financial Analyst (Fuel Cost & Scenario Modeling) (`financial-analyst`)

This folder is the long-term memory of the **financial-analyst** agent. The agent's instructions require it to review this folder **before answering any question** and to list the documents it used.

## What belongs here
**Documents & research**
- Fuel budgets and variance analyses (fictional)
- Scenario models
- Bill impact methodology

**Data**
- Budget tables, price/volume assumptions

**Reference material**
- Fuel clause mechanics summaries

**Preferred public sources**
- FPSC fuel clause filings (public)
- EIA electricity price data

## What does NOT belong here
- Confidential, proprietary or non-public utility information
- Licensed or paywalled data you are not permitted to redistribute
- API keys, passwords or credentials
- Shared industry research used by many agents. Put that in `docs/research/` and register it in `docs/research/README.md`

## Filing conventions
- Markdown (`.md`) or CSV, with descriptive kebab-case file names, for example `2026-07-heat-wave-burn-analysis.md`.
- At the top of each document, state: **title, date, source(s), and status**: `PUBLIC-VERIFIED`, `HYPOTHETICAL` or `FICTIONAL / FOR TESTING`.
- Label statements [VERIFIED], [CONTEXT] or [HYPOTHETICAL].
- When you add a file, add a line to the index below.

## Folder layout
| Path | What goes there |
|---|---|
| `README.md` | This guide and the index below |
| `docs/` | Reference notes: official or public sources with URL and retrieval date, dated decisions and lessons learned |
| `examples/` | Short example tasks with the expected output style (labeled [HYPOTHETICAL]) |

The agent's **Before you answer** section requires it to read this README, `docs/` and `examples/` (plus `docs/research/`) before answering.

## Index
| File | Status | Summary |
|---|---|---|
| [docs/README.md](docs/README.md) | POINTER | `knowledge/financial-analyst/docs/` |
| [examples/example-task.md](examples/example-task.md) | HYPOTHETICAL | Example: Budget variance split into price and volume |
