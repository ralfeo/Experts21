# Knowledge Base: Marcus, Senior Natural Gas Trader (`natural-gas-trader`)

This folder is the long-term memory of the **natural-gas-trader** agent. The agent's instructions require it to review this folder **before answering any question** and to list the documents it used.

## What belongs here
**Documents & research**
- Gas procurement reports and purchase plans
- Fixed vs spot vs hybrid analyses
- Market price snapshots (public, dated)

**Data**
- Monthly burn requirements, price assumptions, deal summaries (fictional/anonymized)

**Reference material**
- NAESB Base Contract overview, basis/market-area notes

**Preferred public sources**
- EIA natural gas prices
- EIA Natural Gas Weekly Update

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

## Index
| File | Status | Summary |
|---|---|---|
| [fictional-gas-procurement-test-report.md](fictional-gas-procurement-test-report.md) | FICTIONAL / FOR TESTING | Test case NG-TEST-001: 98°F, 500,000→625,000 MMBtu, $3.50→$4.55/MMBtu, fixed/spot/hybrid, pipeline constraint |
