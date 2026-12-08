---
name: source-research-retrieval
description: Find, evaluate, file and cite public energy-industry sources (EIA, FERC, NERC, FPSC, NOAA/NHC, CFTC), and maintain the research index and knowledge folders. Use when new facts or reference documents are needed.
---

# Source Research & Retrieval

## Steps
1. Search primary sources first (`WebSearch` with `allowed_domains` such as eia.gov, ferc.gov, nerc.com, floridapsc.com, nhc.noaa.gov, cftc.gov).
2. Record: the claim, the exact figure, the source title, the URL, the publication date and the retrieval date.
3. Evaluate: is the source primary? Is it current? Does it conflict with other sources?
4. File: shared facts go in `docs/research/` and get a row in `docs/research/README.md`. Role-specific references go in `knowledge/<agent>/`.
5. Label everything VERIFIED, CONTEXT or HYPOTHETICAL.

## Never
- Fabricate URLs or numbers.
- Store confidential, paywalled or proprietary data.
- Store API keys or credentials.
