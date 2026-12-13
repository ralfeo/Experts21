# Decision Log: Gas Operations Digital Twin

Dated records of the product owner's decisions, kept for Guide B, Step 7 (p.12–13: how the team coordinates its work). Source of the owner decisions below: `docs/digital-twin/sprint-2-brief.md` ("Product owner decisions (Dec 2026)"). Recorded by meta-agent (Max) on 2026-12-12.

| ID | Date | Decision | Decided by | Status | Consequences |
|---|---|---|---|---|---|
| D-001 | 2026-12 | Proceed with the architecture and phased plan (`03-architecture.md`, `08-phased-development-plan.md`). | Product owner | **Provisionally approved**, pending review of the working prototype | Sprint 2 builds on the approved architecture; material changes come back to the owner. |
| D-002 | 2026-12 | Keep the technical agents **separate** from the public energy experts, and build an admin-only **Technical Development Studio** (Agent Administration Console) where the owner chats with technical agents, reviews their contributions and approves proposed code changes. | Product owner | Approved | Public Expert Chat shows only the energy experts; the Studio requires admin authentication; see `studio-security-spec.md`. |
| D-003 | 2026-12 | Test on a secure Netlify **branch deploy** of `claude/youthful-darwin-omz4l6` rather than deploy previews. | Product owner | Approved | Production stays unchanged; devops-engineer configures the branch deploy (see `docs/research/platform/netlify-platform.md`). |
| D-004 | 2026-12 | **MapLibre GL JS + deck.gl** approved as the initial mapping stack; keep evaluating connected GIS and design plugins. | Product owner | Approved | gis-engineer and visualization-engineer build on it (see `docs/research/platform/maplibre-deckgl.md`). |
| D-005 | 2026-12 | **No merge to production** without the owner's personal review and approval. No paid services; no credentials exposed. | Product owner | Standing rule | Agents never merge or push to `main`; the orchestrator commits each wave on the development branch only. |
| D-006 | 2026-12 | **Studio commits go to the development branch**, never to `main`. | Product owner | Approved | Studio server functions must hard-code or validate the target branch; security-engineer reviews this control. |
| D-007 | 2026-12-13 | **Supabase email/password authentication** (free project "EnergyIQ") for assignment Step 11. Studio access requires role `super_admin` in `public.profiles`, verified with Supabase on every request; the former Studio password gate is retired. Public pages stay open without an account. Google OAuth deferred. | Product owner | Approved | `supabase-auth-engineer` (Imani) created; only the URL and publishable key are used (no secret key); see `docs/digital-twin/supabase-auth-setup.md`. |

## How the team works (summary)
- The orchestrator (Olivia) runs independent experts in **parallel waves** and dependent ones in sequence (`sprint-2-brief.md`).
- Every **hand-off goes through the orchestrator**: experts report to it, and it routes requests for changes outside an agent's owned files.
- Decisions taken during a wave are added to this table with an ID, date, owner and consequences.

## `supabase-auth-engineer` (created 2026-12-13)
Guide B, Step 11 (p.27–29) calls for a `supabase-auth-engineer` agent. Created after the owner chose Supabase (D-007): **Imani**, opus, read/write tools, skills `secure-delivery-and-change-control`, `product-requirements-traceability`, `web-app-engineering-standards` and the new `supabase-auth-and-rls`, knowledge folder `knowledge/supabase-auth-engineer/`.
