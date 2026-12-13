# 9. Academic Assignment Compliance Checklist

**Owner:** Paige (`product-manager`) | **Updated:** 2026-12-13 | **Branch:** `claude/youthful-darwin-omz4l6` at `fc28d5e` | **Status:** Development branch only. Nothing merged to `main`; production is unchanged (decision D-005).

**Source of the rows.** The orchestrator's Sprint 2 wave 1 compliance review (43 rows, mapped to course Guide A and Guide B with step and page numbers). The course guides are not stored in this public repository, so every requirement below is a **short paraphrase**, not a quotation. Page numbers refer to the owner's copies of the guides.

**Status rules.** Complete = evidence exists in the repo (file, passing test or document). Partial = some of the requirement is met; the gap is stated. Missing = no evidence. Needs owner = only the human product owner can do it. Needs testing = built and unit-tested, not yet exercised end to end on a live deploy. Statuses were checked against the repository at `fc28d5e` [VERIFIED against the repo]. I did not rerun the build or tests for this update; test counts are quoted from the commit messages.

## Deployment status (read this first)
- [VERIFIED, owner's Netlify account as reported by the orchestrator] The Netlify Free plan's **300 build credits are used up until 2026-12-27**. Builds of the new `energyiq-gasops` Netlify project are skipped until then.
- The **`energyiq1` production site is untouched** (it still serves the Expert Chat from `main`).
- The **last successful prototype branch deploy** is https://claude-youthful-darwin-omz4l6--energyiq1.netlify.app, built from commit `5ae0c76`. It does **not** include the later commits: the Studio server (`f948d3d`), the Studio UI (`23e01cb`), the landing page (`b996ffb`) or the control center, How it works and Resources pages and PWA (`fc28d5e`).
- Consequence: every row that needs a live URL (B12c, B13a, B14, B15, B16a, B16c) waits until credits reset on 2026-12-27, or until the owner chooses another option (see "Owner-only actions").

## Requirement matrix
| Guide | Step | Page | Requirement (paraphrase) | Status | Evidence (file paths) | Owner |
|---|---|---|---|---|---|---|
| A | 1 | 2–3 | Create a GitHub repository with a README | Complete | `README.md` | owner |
| A | 2 | 4–5 | Connect Claude Code to the repo and pick the model setting | Complete | Commit history (`git log`) | owner |
| A | 3 | 5–7 | Research files in `docs/`, one per topic, with an index README | Partial | `docs/research/README.md`; platform research is one file per topic in `docs/research/platform/`. Gap: the industry research is still one combined file, `docs/research/florida-energy-market-research.md` | research-librarian |
| A | 4 | 7–8 | Expert roster and shared skills | Complete | `docs/expert-roster.md` (§8 adds the technical team) | meta-agent |
| A | 5 | 8–10 | Agents, skills, orchestrator, meta agent and `CLAUDE.md` | Complete | `.claude/agents/` (37 files), `.claude/skills/` (31), `CLAUDE.md` | meta-agent |
| A | 6 | 10–11 | Document how to prompt the team to collaborate | Complete | `docs/how-to-talk-to-your-experts.md` | orchestrator |
| A | 7 | 11–13 | Knowledge-folder READMEs, model choices and personalities | Complete | `knowledge/*/README.md` (37), `docs/agent-brains.md` | meta-agent |
| A | 8 | 13–16 | Test an agent against your own document | Complete | `knowledge/natural-gas-trader/fictional-gas-procurement-test-report.md`, `docs/testing/agent-test-results.md` | qa-engineer |
| A | 9 | 16–18 | (Optional) Export an agent as a skill package | Missing (optional) | No `exports/` folder | meta-agent |
| A | 10 | 18–19 | (Optional) Agent SDK script with a README | Missing (optional) | No `sdk/` folder | ai-integration-engineer |
| A | 11 | 20–24 | React web app, server function, `netlify.toml`, deploy | Complete | `web/`, `netlify/functions/`, `netlify.toml`, `docs/deployment-netlify.md` | devops-engineer |
| A | 12a | 25–26 | Software team including orchestrator and meta agent | Complete | 16 technical agents in `.claude/agents/`; `docs/digital-twin/01-technical-agent-roster.md`; `docs/expert-roster.md` §8 | meta-agent |
| A | 12b | 26–27 | The team builds and deploys version 1 | Partial | Built and tested on the branch (`fc28d5e`). Deployed only up to `5ae0c76`; newer builds skipped (build credits exhausted) | orchestrator, devops-engineer |
| A | 12c | 26–27 | Resources page linked from the header or footer | Complete | `web/src/pages/Resources.tsx`, `web/src/pages/SiteNav.tsx`; checked in `tests/gasops-smoke.cjs` | frontend-engineer |
| B | 1 | 1–4 | Prerequisites and the five-part build technique | Complete | GitHub repo, Netlify site, agents, skills, knowledge folders, models, orchestrator | owner |
| B | 2 | 4–5 | One-sentence app idea using a free public API plus the Claude API | Partial | Plan in `docs/digital-twin/03-architecture.md`; Claude API wired in `netlify/functions/`. Gap: no live public data source (EIA or NOAA) connected yet | data-engineer, backend-engineer |
| B | 3 | 5–7 | GitHub repository for the app | Complete | Repository Experts21 (public) | owner |
| B | 4 | 7–8 | Open the repo in Claude Code | Complete | Session history and commits | owner |
| B | 5 | 8–10 | Platform research from official docs (PWA, Netlify limits, Claude API, GitHub contents API and tokens, console security, testing and accessibility) | Complete | `docs/research/platform/` (README plus 7 files), commit `f8fdbab` | research-librarian |
| B | 6 | 10–12 | Required technical roles, including the two Apple-style designers | Complete | `.claude/agents/ui-designer-apple-liquid-glass.md` (Sable), `.claude/agents/ux-designer-apple-hig.md` (Wren), `docs/expert-roster.md` §8; commit `88b44be` | meta-agent |
| B | 7 | 12–13 | Wire agents and skills; document parallel work and hand-offs; record decisions | Complete | `CLAUDE.md` (team tables, "How the team works"), `docs/digital-twin/decisions.md` (D-001 to D-006) | meta-agent, product-manager |
| B | 8a | 14–17 | Each knowledge folder has `docs/` and `examples/` with sourced content | Complete | 37 of 37 `knowledge/*/docs/` and `knowledge/*/examples/`; commit `88b44be` | meta-agent, all agents |
| B | 8b | 14 | A "Before you answer" section in every agent | Complete | 37 of 37 `.claude/agents/*.md` contain `## Before you answer` | meta-agent |
| B | 9a | 17–19 | Model and personality in each agent file | Complete | `model:` frontmatter in all 37 agents | meta-agent |
| B | 9b | 17–19 | Agent-brains table (including knowledge folder) and API model ID map | Complete | `docs/agent-brains.md` (Knowledge folder column; model ID map table) | meta-agent |
| B | 10 | 19–26 | Interview the architect, API, security and mobile experts in a new session and take screenshots | Needs owner | None yet. Only the owner can run and capture this | owner; software-architect, data-engineer, security-engineer, frontend-engineer |
| B | 11 | 27–29 | User login with an admin role checked by every server function | Partial | Substitute in place: `netlify/lib/studio/auth.ts` (scrypt password gate, signed HttpOnly session cookie, CSRF, lockout) and `netlify/lib/studio/guard.ts`, used by every `netlify/functions/studio-*.mts`; `tests/studio.test.mts` (45 studio tests per commit `f948d3d`). Gap: **no Supabase, email or Google login and no `super_admin` role table**; this is a single-owner password gate, not the guide's identity provider. See `docs/digital-twin/decisions.md` ("Planned, not yet created: supabase-auth-engineer") | security-engineer, backend-engineer, owner |
| B | 12a | 30 | Domain screens for the app idea | Complete (prototype) | `web/src/gasops/` (control center, `ControlMap.tsx`, desks, alerts, timeline); `web/src/sim/` | frontend-engineer, gis-engineer |
| B | 12b | 30 | Agents page: list agents and chat, each with its own model and knowledge | Complete (prototype) | `web/src/studio/Studio.tsx`, `StudioChat.tsx`; `netlify/functions/studio-roster.mts`, `studio-chat-background.mts`; `netlify/lib/studio/agents.ts` | ai-integration-engineer, backend-engineer |
| B | 12c | 30 | Proposed change shown as a diff, Approve commits to GitHub, site redeploys | Needs testing | `web/src/studio/Proposals.tsx`; `netlify/lib/studio/{diff,proposals,github,paths}.ts` (Git Data API, `force:false`, `main` refused, path allow-list); approve cases 9–14 in `tests/studio.test.mts` with mocked GitHub. Gap: never run against the real repo; redeploy blocked by build credits. Commits target the development branch, not `main` (D-006) | backend-engineer, ai-integration-engineer, owner |
| B | 12d | 30 | Installable PWA with an offline fallback | Complete | `web/public/manifest.webmanifest`, `web/public/sw.js`, `web/public/offline.html`, `web/public/icons/`; manifest, service worker and offline checks in `tests/gasops-smoke.cjs` | frontend-engineer |
| B | 12e | 30 | How it works and Resources pages linked from the header or footer | Complete | `web/src/pages/HowItWorks.tsx`, `Resources.tsx`, `SiteNav.tsx`; nav checks in `tests/gasops-smoke.cjs` | frontend-engineer, ux-designer-apple-hig |
| B | 12f | 30, 32 | Real-browser QA of the phone layout and of Approve with a mocked GitHub | Partial | Phone layout: 390 x 844 overflow checks and reduced-motion context in `tests/gasops-smoke.cjs` (60 checks per commit `fc28d5e`). Approve: tested at function level with mocked GitHub (`tests/studio.test.mts`), not yet in a real browser | qa-engineer |
| B | 12g | 30 | `netlify.toml` and a local run | Complete | `netlify.toml`, `docs/digital-twin/07-prototype-and-test-results.md` | devops-engineer |
| B | 12h | 30, 32 | README with deploy steps and every environment variable | Partial | Full list in `docs/deployment-netlify.md` and `docs/digital-twin/netlify-branch-deploy-and-env.md` §4. Gap: top-level `README.md` names only `ANTHROPIC_API_KEY` and `APP_PASSWORD`; it should link to the Studio variables | devops-engineer |
| B | 12i | 30, 32 | Report of which agents did what, in parallel, and their hand-offs | Complete | `docs/digital-twin/12-sprint-2-contributions.md` (Sprint 2), `docs/digital-twin/11-team-contributions-and-decisions.md` (Phase 0) | product-manager, orchestrator |
| B | 13a | 32–34 | Secrets set as Netlify environment variables | Needs owner | Steps in `docs/digital-twin/netlify-branch-deploy-and-env.md` §2–4, §6. The API key variable is misnamed (`energyiq1`) per §0 | owner, devops-engineer |
| B | 13b | 33 | Turn off Deploy Previews | Needs owner | Still on as of 2026-12-12 (`netlify-branch-deploy-and-env.md` §0); steps in §5. Branch deploys stay on (D-003) | owner |
| B | 14 | 34–35 | Install on a phone and test in airplane mode | Needs owner | PWA built (B12d) but not yet deployed; waits for a build | owner, qa-engineer |
| B | 15 | 35 | Make one live change from the Agents page | Needs owner | Depends on B11 variables, B12c and a deploy | owner, ai-integration-engineer |
| B | 16a | 36 | Live Netlify URL of the app | Needs owner | Branch URL exists but serves `5ae0c76` only; production unchanged | owner, devops-engineer |
| B | 16b | 36 | Repository with docs, agents, skills, knowledge and agent-brains | Complete | `docs/`, `.claude/agents/`, `.claude/skills/`, `knowledge/`, `docs/agent-brains.md` | product-manager |
| B | 16c | 36 | Screenshots from Step 10 and Step 15 | Needs owner | `docs/digital-twin/screenshots/` holds only the Phase 0 prototype images | owner |

## Counts per status
| Status | Guide A | Guide B | Total |
|---|---|---|---|
| Complete | 10 | 17 | 27 |
| Partial | 2 | 4 | 6 |
| Missing | 2 (both optional) | 0 | 2 |
| Needs testing | 0 | 1 | 1 |
| Needs owner | 0 | 7 | 7 |
| **Rows** | **14** | **29** | **43** |

Change since the wave 1 baseline (15 Complete, 14 Partial, 13 Missing, 1 Needs testing): 12 rows moved to Complete, and all 10 required-but-missing Guide B rows are now built or waiting on the owner.

## Owner-only actions before submission
1. **Step 10 interviews and screenshots (B10, B16c).** Start a new Claude Code session, interview the architect, API (data), security and mobile (frontend) experts, and save screenshots to `docs/digital-twin/screenshots/`.
2. **Login (B11).** The guide asks for a Supabase login (email or Google) with a `super_admin` role. **EnergyIQ currently substitutes the Studio's scrypt password gate** (one owner password, signed session cookie, CSRF and lockout, checked server-side by every Studio function). This protects the admin Studio but is not the guide's identity provider. Decide whether to (a) accept and explain the substitute in the submission, or (b) create a Supabase project and Google OAuth client so the team can build the guide's version. Option (b) needs a new `supabase-auth-engineer` agent and owner-held credentials.
3. **Netlify environment variables (B13a, B13b).** Rename the misnamed key to `ANTHROPIC_API_KEY`, set `APP_PASSWORD`, add the Studio variables for branch deploys only (`CONSOLE_PASSWORD_HASH`, `SESSION_SECRET`, `GITHUB_TOKEN` and the others in `netlify-branch-deploy-and-env.md` §4), create the fine-grained GitHub token (§6), and turn off Deploy Previews (§5). Never put values in the repo or in chat.
4. **Get a current build deployed.** Build credits reset on 2026-12-27. Until then the branch URL shows `5ae0c76`. Options: wait for the reset; build locally and upload a manual deploy (if the plan allows it without credits; verify first); or buy credits (needs your approval, since D-005 says no paid services).
5. **Phone install (B14).** Once deployed, install from Safari (iPhone) or Chrome (Android) and run the airplane-mode test; screenshot both.
6. **Step 15 change (B15).** Log in to the Studio, ask an agent for one small change, review the diff, Approve it (commits to the development branch), confirm the redeploy and screenshot it.
7. **Approve or decline any merge to `main`** (D-005). Agents will not merge.
8. **Submit** the live URL, the repository link and the screenshots.

## Assumptions & Limitations
- Statuses come from the repository at `fc28d5e` and the commit messages. I did not run `npm run build`, `npm test` or the smoke test for this update; "60 checks" and "45 studio tests" are quoted from commits `fc28d5e` and `f948d3d`.
- The build-credit and deploy facts were supplied by the orchestrator from the owner's Netlify account. I could not check them from the repo.
- "Complete (prototype)" means the feature works for the reference scenario and is not production-ready.
- Paraphrases may lose nuance from the guides. The owner should check each row against the original pages before submitting.
