# Platform research index (Sprint 2)

- **Date retrieved:** 2026-12-12
- **Owner:** research-librarian (Libby)
- **Status:** PUBLIC-VERIFIED for each file; unverified items are listed inside each file.
- **Purpose:** Official-documentation research the course guide requires before building. Consumed by backend-engineer, ai-integration-engineer, frontend-engineer, gis-engineer, visualization-engineer, devops-engineer and qa-engineer.

| File | Topic | Key findings | Open items |
|---|---|---|---|
| [pwa.md](pwa.md) | Installability on Android and iPhone, manifest, service worker, Capacitor | Android installs on criteria plus a prompt; iPhone installs from Share menu with no prompt; Capacitor is the native-wrapper option | Apple's own developer page returned 404; iOS rules rely on WebKit and MDN |
| [netlify-platform.md](netlify-platform.md) | Functions, time limits, background jobs, Blobs, env vars, deploy types, headers, password protection | Sync 60 s; background 15 min (202); password protection needs a paid plan | Streaming limit conflicts (60 s vs 10 s on an older page) |
| [claude-api.md](claude-api.md) | Messages, streaming, tool use, prompt caching, model IDs | Model IDs `claude-opus-5-5`, `claude-sonnet-5-5`, `claude-haiku-5-5` confirmed | `anthropic-version` value differs between pages; full response schema not read |
| [github-contents-api.md](github-contents-api.md) | Contents API, Git Data API, fine-grained tokens | Atomic multi-file path = blobs, trees, commits, ref PATCH; fine-grained token scoping | Branch protection and rate limits not researched |
| [agent-console-security.md](agent-console-security.md) | OWASP controls for an owner-only console | Cookie flags, 64-bit session IDs, CSP, LLM01 human approval | Request-rate numbers not sourced; no threat model |
| [maplibre-deckgl.md](maplibre-deckgl.md) | Licenses, GeoJSON-only styles, overlays, TripsLayer, PathLayer, WebGL | MapLibre BSD-3, deck.gl MIT; use MapLibreOverlay (not MapboxOverlay) | MapLibre's own WebGL requirement not verified |
| [testing-accessibility.md](testing-accessibility.md) | Playwright emulation, axe-core, WCAG 2.2 | reducedMotion and devices verified; WCAG 2.2 Recommendation 12 Dec 2024 | 2.3.3 is AAA, not AA as the brief states |

## Corrections to the sprint brief (for the orchestrator)
1. **MapLibre overlay:** use `MapLibreOverlay` from `@deck.gl/maplibre`. `MapboxOverlay` is for Mapbox GL JS.
2. **WCAG 2.3.3** is Level AAA. Decide whether it is a target.
3. **Password protection** on Netlify needs a paid plan (Pro and above). This touches "no paid services authorized".

## Labeling
- [VERIFIED]: stated on a cited official page read on 2026-12-12.
- [CONTEXT]: general practice, not a single cited statistic.
- [HYPOTHETICAL]: illustrative values in examples only.
