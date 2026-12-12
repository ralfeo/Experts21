# Reduced motion and Apple's Liquid Glass direction

- **Date:** 2026-12-12
- **Status:** PUBLIC-VERIFIED (facts below); applications marked [CONTEXT]
- **Sources (official):**
  - MDN, prefers-reduced-motion: https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion (retrieved 2026-12-12)
  - Apple Newsroom, new software design (9 June 2025): https://www.apple.com/newsroom/2025/06/apple-introduces-a-delightful-and-elegant-new-software-design/ (retrieved 2026-12-12)

## Facts [VERIFIED]
- `prefers-reduced-motion` has the values `no-preference` and `reduce`; sites should remove, reduce or replace non-essential motion when it is `reduce`. MDN notes scaling or panning large objects can trouble people with vestibular disorders.
- Apple describes Liquid Glass as a translucent material that reflects and refracts its surroundings, spanning its 2025 "26" platform releases.

## How this applies to EnergyIQ [CONTEXT]
- Every motion in the spec needs a reduced-motion alternative (e.g., replace flow particles with static direction arrows).
- Glass is a brand cue; Sable (`ui-designer-apple-liquid-glass`) owns its exact tokens.

## Related shared research (do not duplicate)
- `docs/research/platform/testing-accessibility.md`
- `docs/research/platform/maplibre-deckgl.md`
