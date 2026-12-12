# Sprint 2 Brief: Technical team builds the control center and the Technical Development Studio

**Branch:** `claude/youthful-darwin-omz4l6` (development). **Never** merge or push to `main`. Production stays unchanged until the product owner personally approves.
**Coordinator:** orchestrator protocol (Olivia), run from the main Claude Code session; experts run as subagents in waves.

## Product owner decisions (Dec 2026)
1. Proceed with the architecture and phased plan (provisional, pending review of the working prototype).
2. Keep technical agents **separate** from the public energy agents. Build an authorized **Technical Development Studio** (Agent Administration Console) where the owner chats with technical employees, requests improvements, reviews their contributions and approves proposed code changes.
3. Secure Netlify **branch deployment** for testing without affecting production.
4. **MapLibre GL JS + deck.gl** approved as the initial mapping stack. Keep evaluating connected GIS/design plugins.
5. The professor's two course guides govern compliance (Guide B, "Build Any App With Your Own AI Agent Team", governs EnergyIQ). The PDFs are **not** to be committed: this repository is public.
6. No merge to production without personal review and approval. No paid services authorized. No credentials exposed.

## Experience vision
A sophisticated natural gas transportation **control center**: the interactive pipeline map is the signature feature and stays central; trading, scheduling, AI conversations, operational alerts and financial results live in surrounding **expandable panels**. Continuous directional flow, clickable pipelines and infrastructure, changing operational conditions, visible constraint alerts, animated alternative paths. Preserve animated AI employee avatars, the IQ companion and the plan for a continuously animated landing page. Dark navy, teal, glass. Accessible (WCAG 2.2 AA), reduced motion, mobile.

## Rules for every agent
- Work only in the files you own (table below). Need a change elsewhere? Say so in your report: the orchestrator routes it.
- Do **not** commit or push. The orchestrator commits each wave with attribution.
- Never print, store or commit secrets. No real utility systems. Deterministic numbers come only from `web/src/sim/`.
- Before finishing run what applies: `npx tsc --noEmit -p tsconfig.json`, `npm test`, and for UI `npm run build && (npx vite preview --port 4173 &) && node tests/gasops-smoke.cjs http://localhost:4173` (stop the preview afterwards). Parallel agents may race on `dist/` or `generated/`; rerun once if you hit ENOENT there.
- Final report ≤ 300 words: files created/changed, what you implemented, tests you ran with results, open issues, and what a peer should review.

## Waves and file ownership
| Wave | Agent | Owns |
|---|---|---|
| 1 | orchestrator | compliance review (read-only; report only) |
| 1 | security-engineer | Studio threat model and security spec → `docs/digital-twin/studio-security-spec.md` (via report; orchestrator writes it) |
| 1 | ux-ui-designer, creative-director | control-center UX and visual/motion spec (reports) |
| 1 | gis-engineer | `web/src/gasops/ControlMap.tsx`, `web/src/gasops/mapData.ts` (new) |
| 1 | network-simulation-engineer | `web/src/sim/*`, `tests/sim.test.mts` |
| 1 | research-librarian | `docs/research/platform/*` (new) |
| 2 | backend-engineer | `netlify/lib/studio/*`, `netlify/functions/studio-*.mts`, `tests/studio.test.mts` |
| 2 | ai-integration-engineer | `web/src/studio/*`, agent-isolation changes in `netlify/lib/team.ts`, `netlify/lib/engine.ts`, `netlify/lib/http.ts`, `scripts/build-team-data.mjs` |
| 2 | visualization-engineer | `web/src/gasops/Avatars.tsx`, `web/src/gasops/IQCompanion.tsx`, `web/src/gasops/motion.css` |
| 2 | meta-agent | `.claude/agents/*`, `.claude/skills/*`, `knowledge/*`, `docs/agent-brains.md`, `docs/expert-roster.md` |
| 3 | frontend-engineer | `web/src/gasops/GasOps.tsx`, `web/src/gasops/gasops.css`, `web/src/main.tsx`, `web/src/pages/*`, `web/public/*` (PWA) |
| 3 | devops-engineer | `netlify.toml`, `scripts/` (non-team-data), `docs/deployment-*.md` |
| 4 | qa-engineer | `tests/*` (except files above), `docs/testing/*` |
| 4 | security-engineer, pipeline-transportation-specialist, ux-ui-designer | peer reviews (reports) |
