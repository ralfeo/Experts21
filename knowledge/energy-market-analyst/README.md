# Knowledge Base: Elena, Energy Market & Fuel Cost Forecasting Analyst (`energy-market-analyst`)

This folder is the long-term memory of the **energy-market-analyst** agent. The agent's instructions require it to review this folder **before answering any question** and to list the documents it used.

## What belongs here
**Documents & research**
- Market fundamentals briefs, EIA STEO excerpts
- Forward-curve snapshots (public, dated)
- Forecast-revision logs

**Data**
- Price history tables (public)

**Reference material**
- Methodology notes on basis and regional pricing

**Preferred public sources**
- EIA STEO
- EIA Natural Gas Monthly
- EIA storage reports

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
| [docs/README.md](docs/README.md) | POINTER | `knowledge/energy-market-analyst/docs/` |
| [examples/example-task.md](examples/example-task.md) | HYPOTHETICAL | Example: Forecast range for the 12-month strategy |
