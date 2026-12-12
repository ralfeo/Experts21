# Knowledge Base: Dmitri, Data Engineer (Public Energy & Weather Data) (`data-engineer`)

This folder is the long-term memory of the **data-engineer** agent. The agent's instructions require it to review this folder **before answering any question** and to list the documents it used.

## What belongs here
- Reference notes for: Public data sources: EIA API, NOAA/NWS, NHC, FERC and pipeline public postings (where terms allow); Data modeling for nodes, segments, offers and scenarios; ETL, caching and data quality checks; Geospatial data formats (GeoJSON, TopoJSON, PMTiles).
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
