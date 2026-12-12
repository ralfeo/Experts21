# MapLibre GL JS and deck.gl: licenses, GeoJSON-only styles, overlays, TripsLayer, PathLayer, WebGL

- **Title:** Mapping stack facts for the GasOps pipeline control map
- **Date retrieved:** 2026-12-12
- **Status:** PUBLIC-VERIFIED
- **Sources (official):**
  - MapLibre GL JS repository (README, LICENSE): https://github.com/maplibre/maplibre-gl-js
  - MapLibre GL JS docs: https://maplibre.org/maplibre-gl-js/docs/
  - MapLibre style spec, sources: https://maplibre.org/maplibre-style-spec/sources/
  - deck.gl repository license: https://github.com/visgl/deck.gl/blob/master/LICENSE
  - deck.gl MapLibre integration: https://deck.gl/docs/developer-guide/base-maps/using-with-maplibre
  - deck.gl MapLibreOverlay: https://deck.gl/docs/api-reference/maplibre/overview
  - deck.gl MapboxOverlay: https://deck.gl/docs/api-reference/mapbox/mapbox-overlay
  - deck.gl TripsLayer: https://deck.gl/docs/api-reference/geo-layers/trips-layer
  - deck.gl PathLayer: https://deck.gl/docs/api-reference/layers/path-layer

## Executive summary
Both libraries are open-source with permissive licenses and no per-map fee. The stack can draw a pipeline map from GeoJSON files without a paid tile service. One correction to the sprint brief: with MapLibre, deck.gl's integration is **MapLibreOverlay** from `@deck.gl/maplibre`, not MapboxOverlay (which is for Mapbox GL JS). Animated flow uses TripsLayer or PathLayer, and both need WebGL2 for the interleaved mode.

## Licenses

| Component | License | Copyright line | Status |
|---|---|---|---|
| MapLibre GL JS | BSD-3-Clause ("licensed under the 3-Clause BSD license") | Copyright (c) 2023, MapLibre contributors | [VERIFIED] README and LICENSE; npm metadata reported by search, not fetched |
| deck.gl | MIT (standard MIT text) | Copyright Vis.gl contributors (LICENSE); the docs page says OpenJS Foundation and vis.gl contributors | [VERIFIED] LICENSE text; docs wording differs |

- MapLibre is a fork of mapbox-gl-js from before Mapbox's 2020 license change. Do not copy newer mapbox-gl-js code. [CONTEXT] from the MapLibre project note; verify at the README.
- Map tile data has its own terms. Example MapTiler data requires an API key. [VERIFIED] MapLibre docs. Avoid any paid tile service unless the business approves it.

## Styles without a tile service
- A style JSON can include a `geojson` source: `"type": "geojson"` with `data` as inline GeoJSON or a URL. [VERIFIED] MapLibre style spec.
- Browser rule: the data must be on the same origin as the map or served with CORS headers. [VERIFIED] MapLibre style spec.
- No access token is required for GeoJSON data. [VERIFIED] (the spec does not mention one).
- A style with a background layer and only GeoJSON sources draws without any basemap tiles. [CONTEXT] Confirm with a test page before relying on it.
- Keep pipeline GeoJSON static in `web/src/gasops/` or `web/public/`, since the app is static-hosted. [CONTEXT]

## Overlays

| Integration | Import | Use | Status |
|---|---|---|---|
| MapLibre GL JS 4.5.1, 5, 6 | `MapLibreOverlay` from `@deck.gl/maplibre` | Recommended for MapLibre | [VERIFIED] deck.gl |
| Mapbox GL JS | `MapboxOverlay` from `@deck.gl/mapbox` | Mapbox only | [VERIFIED] deck.gl |

- `interleaved: false` (default): deck.gl draws on its own canvas above the map. [VERIFIED]
- `interleaved: true`: deck.gl shares the map's WebGL2 context; layers can be placed with `beforeId`. Fixed at construction. [VERIFIED]
- Add with `map.addControl(overlay)` after the map loads; in React, use the matching hook and `overlay.setProps`. [VERIFIED]
- Pass `antialiasing: true` on thin layers, or enable MSAA on the base map. [VERIFIED] MapboxOverlay page; applies to MapLibre by analogy [CONTEXT].

## TripsLayer (animated flow along a path)
- Props: `getPath` (points), `getTimestamps` (one timestamp per point), `currentTime` (playhead), `trailLength` (default 120), `fadeTrail` (default true). [VERIFIED]
- Timestamps are 32-bit floats: use offsets from a start time, not raw Unix epoch ms; check with `Math.fround`. [VERIFIED]
- `currentTime` and `trailLength` must use the same unit as timestamps. [VERIFIED]
- With globe projection, trails can vanish at some angles; set `parameters: {cullMode: 'none'}`. [VERIFIED]

## PathLayer (static lines, pipelines)
- `getPath`, `getWidth` (default 1), `widthUnits` (`meters` default, `common`, `pixels`), `getColor` (RGBA 0 to 255). [VERIFIED]
- `antialiasing` defaults to false; with it off, artifacts may appear where a path overlaps itself. Set `capRounded: true` to smooth ends. [VERIFIED]

## WebGL requirements
- deck.gl cannot render into a WebGL1 context. Interleaved mode with MapLibre requires WebGL2. [VERIFIED] deck.gl MapLibre page and MapboxOverlay page.
- Some features are WebGL2-only (for example HeatmapLayer). [CONTEXT] from a dated deck.gl release note; verify in the current docs.
- MapLibre falls back to overlaid mode when WebGL2 is unavailable. [CONTEXT] from search summary; verify.
- MapLibre's own WebGL version requirement was not verified. Verify at https://maplibre.org/maplibre-gl-js/docs/.
- Design implication: keep a non-animated fallback (static lines, text status) for devices without WebGL2.

## Assumptions & Limitations
- Version numbers (MapLibre 6.x, deck.gl 9.x) reflect the docs read on 2026-12-12. Pin exact versions at install time.
- Performance on mobile was not researched. Verify in the test plan (docs/research/platform/testing-accessibility.md, Playwright section).
- No pricing or tile vendor review was performed.
- Routing to gis-engineer: the MapboxOverlay reference in the sprint brief should read MapLibreOverlay.
