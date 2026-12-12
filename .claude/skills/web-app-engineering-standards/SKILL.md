---
name: web-app-engineering-standards
description: "Engineering standards for the EnergyIQ web app (React + TypeScript + Vite on Netlify Functions): structure, shared state, accessibility (WCAG 2.2 AA), reduced motion, mobile/PWA, performance budgets, and the build and test gates. Use when writing or reviewing application code."
---

# Web App Engineering Standards

## Structure
- `web/src/` React front end; `web/src/sim/` deterministic engine (no React, no DOM); `web/src/gasops/` gas operations UI; `netlify/functions/` server functions; `netlify/lib/` shared server code; `tests/` tests.
- TypeScript strict mode. Engine files import with `.ts` extensions so Node's test runner can load them directly.
- Large features are lazy-loaded so the Expert Chat bundle stays small.

## State
One simulation state, updated only through engine actions. Components derive views (`summarize`, `evaluateRoute`) from it; they never compute money or volumes themselves.

## Accessibility and motion
- WCAG 2.2 AA: keyboard access to every control and map segment, visible focus, labels on inputs, `aria-live` for the clock and event log, color never the only signal (icons and text accompany status colors).
- `prefers-reduced-motion`: start with flow paused and disable decorative animation.

## Mobile / PWA
- Layout collapses to one column below 820 px with no horizontal overflow (tested at 390 px).
- PWA (manifest, offline shell) is a later phase; never cache API responses that contain user data.

## Performance
- Target 60 fps for flow animation on a mid-range laptop; one `requestAnimationFrame` loop for all particles.
- Keep the initial chat bundle under ~150 KB gzip; lazy-load maps and 3D.

## Gates before pushing
`npm run build` (typecheck + build) and `npm test` (engine + functions, mock API, no cost), plus `tests/gasops-smoke.cjs` against a served build for UI changes. Never commit secrets, `.env` files or generated folders.
