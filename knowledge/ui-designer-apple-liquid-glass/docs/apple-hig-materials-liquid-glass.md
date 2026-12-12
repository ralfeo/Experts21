# Apple HIG: Materials and Liquid Glass

- **Date:** 2026-12-12
- **Status:** PUBLIC-VERIFIED (facts below); applications marked [CONTEXT]
- **Sources (official):**
  - Apple HIG, Materials: https://developer.apple.com/design/human-interface-guidelines/materials (retrieved 2026-12-12)
  - Apple Newsroom, new software design (9 June 2025): https://www.apple.com/newsroom/2025/06/apple-introduces-a-delightful-and-elegant-new-software-design/ (retrieved 2026-12-12)

## Facts [VERIFIED]
- The HIG describes Liquid Glass as a distinct functional layer for controls and navigation (such as tab bars and sidebars) that floats above the content layer.
- It advises not to use Liquid Glass in the content layer, to use it sparingly on the most important functional elements, and to use standard materials for content such as app backgrounds.
- The regular variant blurs and adjusts background luminosity for legibility; the clear variant is highly translucent and suits components over visually rich media, where the HIG suggests a dimming layer (about 35% opacity) over bright content.
- Apple announced the design on 9 June 2025 as a translucent material that reflects and refracts its surroundings.

## How this applies to EnergyIQ [CONTEXT]
- EnergyIQ translation: glass on the command bar, panel chrome and map controls; solid surfaces for tables, numbers and alert text.
- Provide a no-blur, higher-opacity fallback and check contrast with Uma's WCAG criteria.

## Related shared research (do not duplicate)
- `docs/research/platform/testing-accessibility.md`
- `docs/research/platform/maplibre-deckgl.md`
