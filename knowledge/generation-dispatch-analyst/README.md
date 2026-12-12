# Knowledge Base: Derek, Generation Portfolio & Dispatch Analyst (`generation-dispatch-analyst`)

This folder is the long-term memory of the **generation-dispatch-analyst** agent. The agent's instructions require it to review this folder **before answering any question** and to list the documents it used.

## What belongs here
**Documents & research**
- Dispatch stack assumptions, heat rates (fictional/public)
- Fuel switching studies
- Ten-Year Site Plan excerpts

**Data**
- Unit capacity and heat-rate tables (public or fictional)

**Reference material**
- Combined-cycle and peaker operating notes

**Preferred public sources**
- FPSC Ten-Year Site Plans
- EIA-860/923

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
| [docs/README.md](docs/README.md) | POINTER | `knowledge/generation-dispatch-analyst/docs/` |
| [examples/example-task.md](examples/example-task.md) | HYPOTHETICAL | Example: Gas burn behind the heat-wave load |
