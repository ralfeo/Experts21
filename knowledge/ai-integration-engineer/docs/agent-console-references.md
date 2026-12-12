# References for the Studio and agent console

- **Date:** 2026-12-12
- **Status:** PUBLIC-VERIFIED (facts below); applications marked [CONTEXT]
- **Sources (official):**
  - Vite, Env Variables and Modes: https://vite.dev/guide/env-and-mode (retrieved 2026-12-12)

## Facts [VERIFIED]
- Secrets must not live in `VITE_*` variables because they are embedded in client code.
- Model IDs, streaming, tool use and prompt caching are filed in `docs/research/platform/claude-api.md`; Studio threats and controls in `agent-console-security.md`; branch writes in `github-contents-api.md`.

## How this applies to EnergyIQ [CONTEXT]
- Technical agents stay separate from the public expert chat; the Studio is admin-only (owner decision, `docs/digital-twin/decisions.md`).
- Agents read simulation results through tools; they never invent numbers.

## Related shared research (do not duplicate)
- `docs/research/platform/claude-api.md`
- `docs/research/platform/agent-console-security.md`
- `docs/research/platform/github-contents-api.md`
