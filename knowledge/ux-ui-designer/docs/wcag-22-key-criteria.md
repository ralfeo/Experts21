# WCAG 2.2: key criteria for the control center

- **Date:** 2026-12-12
- **Status:** PUBLIC-VERIFIED (facts below); applications marked [CONTEXT]
- **Sources (official):**
  - W3C, WCAG 2.2 Recommendation: https://www.w3.org/TR/WCAG22/ (retrieved 2026-12-12)
  - W3C, Understanding SC 2.5.8 Target Size (Minimum): https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html (retrieved 2026-12-12)

## Facts [VERIFIED]
- WCAG 2.2 became a W3C Recommendation on 12 December 2024.
- New AA criteria in 2.2 include 2.4.11 Focus Not Obscured (Minimum), 2.5.7 Dragging Movements, 2.5.8 Target Size (Minimum) and 3.3.8 Accessible Authentication (Minimum).
- 1.4.3 requires at least 4.5:1 contrast for normal text (3:1 for large text); 1.4.11 requires 3:1 for non-text UI components.
- 2.5.8 requires pointer targets of at least 24 by 24 CSS pixels, with a spacing exception.

## How this applies to EnergyIQ [CONTEXT]
- Expandable panels over the map must not hide the focused element (2.4.11).
- Map pan by dragging needs a non-drag alternative such as buttons (2.5.7).

## Related shared research (do not duplicate)
- `docs/research/platform/testing-accessibility.md`
- `docs/research/platform/pwa.md`
