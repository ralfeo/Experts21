# Knowledge Base: Sable, Apple-Style UI Designer (Liquid Glass) (`ui-designer-apple-liquid-glass`)

This folder is the long-term memory of the **ui-designer-apple-liquid-glass** agent. The agent's instructions require it to review this folder **before answering any question** and to list the documents it used.

## What belongs here
- Reference notes for: Apple-style visual design and Liquid Glass-style materials on the web; typography and numeric data typography; spacing, grid and radius systems; design tokens and component visual states.
- Design decisions, evaluations and lessons learned for this role (dated).
- Public, properly licensed sources only, each cited with a URL and access date.

## Already in the shared base
- `docs/digital-twin/spec-visual-and-motion.md`: the visual and motion spec Sable turns into tokens.
- `docs/research/platform/`: shared platform research (PWA, Netlify, Claude API, GitHub Contents API, agent-console security, MapLibre/deck.gl, testing and accessibility).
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
| [docs/apple-hig-materials-liquid-glass.md](docs/apple-hig-materials-liquid-glass.md) | PUBLIC-VERIFIED | Apple HIG: Materials and Liquid Glass |
| [examples/example-task.md](examples/example-task.md) | HYPOTHETICAL | Example: Token spec for the glass command bar |
