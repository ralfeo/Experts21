# Knowledge Base: Gabriel, Natural Gas Scheduler & Transportation Specialist (`gas-scheduler`)

This folder is the long-term memory of the **gas-scheduler** agent. The agent's instructions require it to review this folder **before answering any question** and to list the documents it used.

## What belongs here
**Documents & research**
- Pipeline tariffs summaries, critical notice examples
- Nomination cycle references
- Constraint/OFO case studies

**Data**
- Capacity holdings (fictional), daily requirement profiles

**Reference material**
- FERC Order 809 / NAESB WGQ notes

**Preferred public sources**
- Pipeline informational postings (public)
- FERC Order 809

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
| [docs/README.md](docs/README.md) | POINTER | `knowledge/gas-scheduler/docs/` |
| [examples/example-task.md](examples/example-task.md) | HYPOTHETICAL | Example: Covering a 40% firm cut for seven days |
