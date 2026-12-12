# Shared simulation state in React and PWA installability

- **Date:** 2026-12-12
- **Status:** PUBLIC-VERIFIED (facts below); applications marked [CONTEXT]
- **Sources (official):**
  - React, useSyncExternalStore: https://react.dev/reference/react/useSyncExternalStore (retrieved 2026-12-12)

## Facts [VERIFIED]
- `useSyncExternalStore` lets components subscribe to an external store; the `subscribe` function must return an unsubscribe function, and passing a new `subscribe` each render causes resubscription (define it outside the component or memoize it).
- PWA installability facts (HTTPS, manifest, icons, `start_url`, `display`) are filed in `docs/research/platform/pwa.md`.

## How this applies to EnergyIQ [CONTEXT]
- Wire desks, map and timeline to one simulation store; never compute numbers in components.
- Follow Wren's install-UX spec for the iPhone manual-install hint.

## Related shared research (do not duplicate)
- `docs/research/platform/pwa.md`
- `docs/research/platform/netlify-platform.md`
- `docs/research/platform/testing-accessibility.md`
