# Node's built-in test runner

- **Date:** 2026-12-12
- **Status:** PUBLIC-VERIFIED (facts below); applications marked [CONTEXT]
- **Sources (official):**
  - Node.js, Test runner (node:test): https://nodejs.org/api/test.html (retrieved 2026-12-12)
  - W3C, Understanding SC 2.5.8: https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html (retrieved 2026-12-12)

## Facts [VERIFIED]
- `node:test` is Node's built-in test module; the docs record it as stable since v20.0.0 and run it with `node --test` plus optional quoted glob patterns.
- WCAG 2.2 SC 2.5.8 (AA) requires pointer targets of at least 24 by 24 CSS pixels, with a spacing exception.

## How this applies to EnergyIQ [CONTEXT]
- `npm test` uses a mock Anthropic API: no key, no cost.
- Accessibility checks follow `docs/research/platform/testing-accessibility.md`.

## Related shared research (do not duplicate)
- `docs/research/platform/testing-accessibility.md`
- `docs/research/platform/pwa.md`
