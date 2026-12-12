# Keeping secrets server-side in Netlify Functions

- **Date:** 2026-12-12
- **Status:** PUBLIC-VERIFIED (facts below); applications marked [CONTEXT]
- **Sources (official):**
  - Vite, Env Variables and Modes: https://vite.dev/guide/env-and-mode (retrieved 2026-12-12)

## Facts [VERIFIED]
- Vite warns that `VITE_*` variables are embedded in client code and should not hold API keys; it recommends putting secrets behind a backend or serverless functions.
- Netlify Functions limits, environment variables and Blobs are filed in `docs/research/platform/netlify-platform.md`; Claude API usage in `claude-api.md`; GitHub branch writes in `github-contents-api.md`.

## How this applies to EnergyIQ [CONTEXT]
- `ANTHROPIC_API_KEY`, `APP_PASSWORD` and any GitHub token are read only inside `netlify/functions` and `netlify/lib`.
- Studio endpoints must check admin authorization server-side before any model or GitHub call.

## Related shared research (do not duplicate)
- `docs/research/platform/netlify-platform.md`
- `docs/research/platform/claude-api.md`
- `docs/research/platform/github-contents-api.md`
- `docs/research/platform/agent-console-security.md`
