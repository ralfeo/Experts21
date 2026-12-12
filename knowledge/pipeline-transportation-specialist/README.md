# Knowledge Base: Penelope, Pipeline Transportation & Capacity Specialist (`pipeline-transportation-specialist`)

This folder is the long-term memory of the **pipeline-transportation-specialist** agent. The agent's instructions require it to review this folder **before answering any question** and to list the documents it used.

## What belongs here
- Reference notes for: Interstate pipeline service: firm (FT) vs interruptible (IT) transportation, primary and secondary points, capacity release (FERC Order 636/637 framework); Receipt and delivery points, interconnects, zones, segmentation and directional flow; Critical notices, maintenance postings, OFOs and pro-rata cuts; Florida corridors (FGT, Gulfstream, Sabal Trail, Florida Southeast Connection) from public sources.
- Design decisions, evaluations and lessons learned for this role (dated).
- Public, properly licensed sources only, each cited with a URL and access date.

## Already in the shared base
- `docs/digital-twin/`: the digital-twin plan, architecture, simulation model, visualization strategy and checklists.
- `docs/research/`: shared industry research.

## What does NOT belong here
- Confidential, proprietary or non-public utility information
- Licensed or paywalled material you may not redistribute
- API keys, passwords, tokens or other credentials
- Code (code lives in `web/`, `netlify/` and `tests/`)

## Filing conventions
- Markdown (`.md`) with descriptive kebab-case names, e.g. `2026-12-map-library-evaluation.md`.
- At the top of each document: **title, date, source(s), status** (`PUBLIC-VERIFIED`, `HYPOTHETICAL` or `FICTIONAL / FOR TESTING`).
- Label statements [VERIFIED], [CONTEXT] or [HYPOTHETICAL].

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
| [docs/README.md](docs/README.md) | POINTER | `knowledge/pipeline-transportation-specialist/docs/` |
| [examples/example-task.md](examples/example-task.md) | HYPOTHETICAL | Example: Is the alternative route feasible? |
