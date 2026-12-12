# EIA Open Data API and gas heat content

- **Date:** 2026-12-12
- **Status:** PUBLIC-VERIFIED (facts below); applications marked [CONTEXT]
- **Sources (official):**
  - EIA Open Data: https://www.eia.gov/opendata/ (retrieved 2026-12-12)
  - EIA FAQ, converting cubic feet of natural gas to Btu: https://www.eia.gov/tools/faqs/faq.php?id=45&t=8 (retrieved 2026-12-12)

## Facts [VERIFIED]
- EIA offers free energy time series (electricity, natural gas, petroleum and more) through API v2; the page links to API key registration.
- EIA states the 2025 U.S. annual average heat content of natural gas delivered to end users was about 1,037 Btu per cubic foot (1 Mcf ≈ 1.037 MMBtu), and that it varies by location and over time.

## How this applies to EnergyIQ [CONTEXT]
- Any EIA key is a secret: server-side only, never in the repo.
- Tag every record with source, URL and retrieval date; keep public and hypothetical data in separate fields.

## Related shared research (do not duplicate)
- `docs/research/platform/netlify-platform.md`
