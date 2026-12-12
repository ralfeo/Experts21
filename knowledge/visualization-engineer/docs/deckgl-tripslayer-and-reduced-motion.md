# Flow animation with deck.gl TripsLayer

- **Date:** 2026-12-12
- **Status:** PUBLIC-VERIFIED (facts below); applications marked [CONTEXT]
- **Sources (official):**
  - deck.gl, TripsLayer: https://deck.gl/docs/api-reference/geo-layers/trips-layer (retrieved 2026-12-12)
  - MDN, prefers-reduced-motion: https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion (retrieved 2026-12-12)

## Facts [VERIFIED]
- TripsLayer (module `@deck.gl/geo-layers`) renders animated paths; key props are `getPath`, `getTimestamps` (stored as 32-bit floats, so use relative times), `currentTime` and `trailLength`.
- `prefers-reduced-motion: reduce` signals that non-essential motion should be removed or replaced.

## How this applies to EnergyIQ [CONTEXT]
- Particles represent scheduled flow, never tracked molecules.
- With reduced motion, freeze `currentTime` and show static direction arrows.

## Related shared research (do not duplicate)
- `docs/research/platform/maplibre-deckgl.md`
- `docs/research/platform/testing-accessibility.md`
