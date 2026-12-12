# Research Index

| Document | Scope | Last updated | Notes |
|---|---|---|---|
| [florida-energy-market-research.md](florida-energy-market-research.md) | Florida fuel mix, gas pipelines, gas prices, weather/demand, hurricanes, scheduling rules, FPSC regulation, EnergyIQ market data | Dec 2026 | Created in Step 4. The repository contained no prior research files at that time. |
| [platform/README.md](platform/README.md) | Platform research index (Sprint 2): official-doc research before building | 2026-12-12 | Index for the seven files below. PUBLIC-VERIFIED. |
| [platform/pwa.md](platform/pwa.md) | PWA installability (Android Chrome, iPhone Safari), manifest, service worker, Capacitor | 2026-12-12 | MDN, web.dev, WebKit, Capacitor docs. Apple developer page unavailable. |
| [platform/netlify-platform.md](platform/netlify-platform.md) | Netlify Functions v2, time limits, background functions, Blobs, env vars, deploy types, headers, password protection | 2026-12-12 | docs.netlify.com. Streaming limit conflict noted. Password protection is paid. |
| [platform/claude-api.md](platform/claude-api.md) | Messages API, streaming, tool use, prompt caching, model IDs in use | 2026-12-12 | platform.claude.com. `anthropic-version` value to confirm. |
| [platform/github-contents-api.md](platform/github-contents-api.md) | Contents API, Git Data API (blobs, trees, commits, refs), fine-grained tokens | 2026-12-12 | docs.github.com. Branch protection not researched. |
| [platform/agent-console-security.md](platform/agent-console-security.md) | OWASP controls for the owner-only agent console: auth, cookies, rate limits, least privilege, logging, LLM01 prompt injection, CSP | 2026-12-12 | owasp.org and genai.owasp.org. Research summary, not a threat model. |
| [platform/maplibre-deckgl.md](platform/maplibre-deckgl.md) | MapLibre (BSD-3) and deck.gl (MIT) licenses, GeoJSON-only styles, MapLibreOverlay, TripsLayer, PathLayer, WebGL2 | 2026-12-12 | maplibre.org, github.com, deck.gl. Brief's MapboxOverlay corrected to MapLibreOverlay. |
| [platform/testing-accessibility.md](platform/testing-accessibility.md) | Playwright emulation (reducedMotion, devices), axe-core (MPL-2.0), WCAG 2.2 criteria for maps and animation | 2026-12-12 | playwright.dev, github.com, w3.org. WCAG 2.3.3 is AAA. |

## Labeling convention (used in all research and agent output)
- **[VERIFIED]**: comes from a cited public source.
- **[CONTEXT]**: general industry practice with no single statistic behind it.
- **[HYPOTHETICAL]**: a modeling assumption. Never present it as fact.

## Adding research
1. Put the file in `docs/research/` (shared industry research) or `knowledge/<agent-name>/` (role-specific material).
2. Add a row to this table.
3. Cite primary sources (EIA, FERC, NERC, FPSC, NOAA/NHC, CFTC) wherever possible.
4. Never commit confidential or proprietary utility data.
| `knowledge/pipeline-transportation-specialist/gas-transportation-and-scheduling-fundamentals.md` | Gas day, NAESB cycles, firm/interruptible, capacity release, OFOs, Florida corridors (public sources, Dec 2026) | pipeline-transportation-specialist, gas-scheduler, natural-gas-trader, network-simulation-engineer |
