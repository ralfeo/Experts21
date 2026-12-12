# Client-exposed env vars (Vite) and shared state (React)

- **Date:** 2026-12-12
- **Status:** PUBLIC-VERIFIED (facts below); applications marked [CONTEXT]
- **Sources (official):**
  - Vite, Env Variables and Modes: https://vite.dev/guide/env-and-mode (retrieved 2026-12-12)
  - React, useSyncExternalStore: https://react.dev/reference/react/useSyncExternalStore (retrieved 2026-12-12)

## Facts [VERIFIED]
- Vite exposes variables prefixed `VITE_` in client-side source after bundling and warns they should not contain sensitive information such as API keys; secrets belong behind a backend or serverless functions.
- `useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot?)` subscribes a component to a store held outside React; `getSnapshot` must return the same value while the store is unchanged (compared with `Object.is`).

## How this applies to EnergyIQ [CONTEXT]
- Architecture rule: no `VITE_` variable may hold a secret; `ANTHROPIC_API_KEY` stays in Netlify Functions.
- The simulation store (`web/src/sim/`) can feed every desk through one external store so all views share one state.

## Related shared research (do not duplicate)
- `docs/research/platform/netlify-platform.md`
- `docs/research/platform/claude-api.md`
- `docs/research/platform/agent-console-security.md`
