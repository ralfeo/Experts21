<!-- Written by security-engineer (Sasha), Sprint 2 wave 1; filed verbatim by the orchestrating session. -->

# Technical Development Studio: Security Spec (v1, 2026-12-12)

## Bottom line
- **The Studio can be built safely on the Free plan.** It needs:
  - a scrypt password gate and a signed HttpOnly session;
  - step-up re-authentication on every approve;
  - a deny-by-default path allow-list;
  - commits only to the development branch, through the Git Data API with a conflict check.
- **Five isolation fixes come first.** Today the 14 technical agents can be called through the public API, and they ship in the public `roster.json` (§3a). These fixes are a prerequisite for the Studio.

## Why it matters
- **Risks:** runaway API spend, a malicious commit, or a defaced branch deploy.
- **What limits the damage:**
  - Production stays unchanged: commits to `main` are refused, and the Studio is off in the production context.
  - A human approves every commit after seeing the diff.
  - The kill switches are an env-var change plus a redeploy. Revoking the GitHub token stops commits instantly.

## 1. Environment variables

**Fail-closed rules:**
- If `STUDIO_ENABLED` is not exactly `true`, every Studio endpoint returns 404.
- If any required variable is missing or malformed, or the deploy context is not allowed, Studio endpoints return 503 "Studio unavailable". The response never names the missing variable.

| Variable | Purpose | Secret | Contexts |
|---|---|---|---|
| `CONSOLE_PASSWORD_HASH` | `scrypt$N$r$p$saltB64$hashB64`. Accept N 2^15–2^20, r=8, p=1, salt ≥16 B, hash 32 B; anything else fails closed | Treat as secret | branch-deploy (dev) |
| `SESSION_SECRET` | ≥32 random bytes in base64url (≥43 chars). HKDF-derive separate keys for "session" and "iphash" | Yes | branch-deploy; a different value per context |
| `GITHUB_TOKEN` | Fine-grained PAT, this repository only, Contents read/write (Metadata read is automatic), expiry ≤90 days | Yes | branch-deploy only |
| `GITHUB_REPO` | `owner/name`, must match `^[\w.-]+/[\w.-]+$` | No | same |
| `STUDIO_TARGET_BRANCH` | Default `claude/youthful-darwin-omz4l6`, must match `^[A-Za-z0-9._/-]{1,100}$` with no `..`. Refuse `main` unless `STUDIO_ALLOW_MAIN=true` | No | same |
| `STUDIO_ALLOW_MAIN` | Default false. Recommendation: never set it | No | — |
| `STUDIO_ENABLED` | Master kill switch (`true` enables) | No | branch-deploy only |
| `STUDIO_COMMITS_ENABLED` | Second kill switch: chat stays on, approve is disabled | No | branch-deploy |
| `STUDIO_ALLOWED_CONTEXTS` | Default `branch-deploy,dev`. Checked against `context.deploy.context` | No | all |
| `STUDIO_DAILY_TOKEN_CAP`, `STUDIO_DAILY_CHAT_CAP`, `PUBLIC_DAILY_STEP_CAP` | Spending caps (§5) | No | all |

Additional rules:
- No variable may be named `VITE_*`, because Vite inlines those into the browser bundle.
- The owner generates the hash locally, in a private terminal. The password must be 16+ characters. I tested the command:
```
node -e 'const c=require("crypto"),rl=require("readline").createInterface({input:process.stdin,output:process.stderr});rl.question("Studio password (16+ chars): ",p=>{rl.close();p=p.normalize("NFKC");if(p.length<16){console.error("Too short");process.exit(1)}const s=c.randomBytes(16),N=32768,r=8,q=1;console.log(["scrypt",N,r,q,s.toString("base64"),c.scryptSync(p,s,32,{N,r,p:q,maxmem:64*1024*1024}).toString("base64")].join("$"))})'
```
- To generate `SESSION_SECRET`: `node -e 'console.log(require("crypto").randomBytes(32).toString("base64url"))'`.
- Verification must use the same `maxmem`, and compare the derived key with `timingSafeEqual`.

## 2. Session design
- **Login** (`POST /api/studio/login`, body `{password}`):
  1. Check lockout.
  2. Run scrypt and compare in constant time. Unknown or malformed config costs the same scrypt time.
  3. Create `sid` (16 random bytes) and write `sessions/<sid>` to Blobs as `{iat, exp, lastSeen}`.
- **Cookie:** `__Host-eiq_studio=<b64url(payload)>.<b64url(HMAC-SHA256)>`
  - Payload: `{v:1, sid, iat, exp: iat+8h, ctx: deploy context, site: site id}`.
  - Attributes: `HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=28800`.
- **Validation on every Studio call:**
  - Check the MAC with `timingSafeEqual`, then `exp`, `ctx` and `site`.
  - Check that the Blobs session record exists and that idle time is ≤30 min. Refresh `lastSeen` at most every 5 min.
- **Logout:** deletes the session record and clears the cookie.
- **Revoke everything:** rotate `SESSION_SECRET` and redeploy.
- **CSRF** (every POST must pass all three):
  - `Origin` equals the site origin;
  - `content-type: application/json`;
  - the header `x-energyiq-studio: 1`.
- **Step-up:** approve requires the password again.
- **Lockout** (Blobs counters with `onlyIfMatch` etag compare-and-swap):
  - Per IP: 5 failures in 15 min lock that IP for 15 min, then the lock doubles, up to 24 h. The IP is stored as an HMAC, never raw.
  - Global: 20 failures in 1 h lock all logins for 1 h.
  - Each failure adds a 1 s delay.

## 3. Authorization matrix

**3a. Required fixes in existing code (ai-integration-engineer):**
1. **Mark every agent's audience at build time.** `build-team-data.mjs` writes `audience: "public" | "technical"`. Use an explicit public allow-list. Any agent not on it is technical (fail closed). The build fails if an agent is unclassified.
2. **Keep technical agents out of the browser roster.** `roster.json` gets public agents only. Technical metadata stays only in server-side `team-data.ts`, under `technicalAgents`.
3. **Split agent lookup.** Replace `getAgent` with `getPublicAgent` and `getStudioAgent`. `http.ts` `agentId()` and `engine.ts` `sanitizePlan()` use the public lookup. Today `sanitizePlan` would accept a technical agent planned by the orchestrator.
4. **Remove technical knowledge from public attachments.** `allDocs()` used for attachments excludes technical agents' knowledge.
5. **Make rejections look like unknown agents.** A technical id without a session returns the same 404 "Unknown agent" as a nonexistent id, so the response reveals nothing.

**3b. Endpoint matrix:**

| Endpoint | Public (with `APP_PASSWORD` when set) | Studio session |
|---|---|---|
| `GET /api/config` | Yes. No Studio fields | — |
| `GET /api/agent` | Public ids only | Also technical ids |
| `POST /api/step-stream`, `step-background` | Public ids. Team modes always public-only | `chat` with a technical id allowed. Team stays public |
| `GET /api/step-status` | Yes (public jobs store) | — |
| `POST /api/studio/login` | Yes, rate-limited | — |
| `POST /api/studio/logout`, `GET /api/studio/session` | Session returns `{authenticated:false}` | Yes |
| `GET /api/studio/roster` | 404 | Yes |
| `POST /.netlify/functions/studio-chat-background`, `GET /api/studio/chat-status` | 404 / 401 | Yes. Job key `chat/<sid>/<uuid>`, written with `onlyIfNew` |
| `GET /api/studio/proposals[/:id]` | 401 | Yes |
| `POST /api/studio/proposals/:id/approve` | 401 | Session + password + `contentHash` |
| `POST .../reject`, `GET /api/studio/audit` | 401 | Yes |

Storage: Studio data goes in a separate Blobs store, `energyiq-studio`. Public jobs stay in `energyiq-jobs`.

## 4. Change-proposal pipeline
- **`read_repo_file(path)`** reads from the GitHub contents API at the target branch head.
  - Text only, ≤200 KB per file, ≤40 reads per turn.
  - Denied: `.env*`, `*.pem`, `*.key`, `.git/**`.
  - Returned content is wrapped as untrusted data, because it is a prompt-injection surface.
- **`propose_change({summary, files:[{path, op:create|update|delete, content}]})`** stores a proposal. Agents have no tool that can commit or approve.

**Path rules:**
- Format: ASCII `[A-Za-z0-9._/-]`, ≤200 chars. No leading `/`, no `.` or `..` segments, no `//`, no `\`, no NUL.
- Deny-list matching is case-insensitive.
- Commit file mode is always `100644`. Never use symlink, executable or submodule modes.

| Allowed (deny-list wins) | Denied |
|---|---|
| `docs/**/*.md`, `knowledge/**/*.{md,txt}` | `netlify.toml`, `netlify/**`, `package*.json`, `**/_headers`, `**/_redirects`, `.github/**`, `.env*`, `scripts/**` |
| `web/src/**/*.{ts,tsx,css,json,svg}` (except `web/src/generated/**`) | `CLAUDE.md`, `.claude/settings*`, `**/*.config.*`, `tsconfig*`, `index.html`, `.npmrc`, `.nvmrc`, `.gitignore` |
| `web/public/**/*.{svg,json,webmanifest}` | `tests/**` (runs in Node on the owner's machine; revisit later), `dist/**`, `node_modules/**` |
| **High-impact (second confirmation):** `.claude/agents/*.md`, `.claude/skills/*/SKILL.md`. These feed public agents' prompts and Claude Code tool grants | Anything that fails the content scan |

**Content scan (reject the proposal on any hit):**
- non-UTF-8 content or NUL bytes;
- secret patterns: `sk-ant-`, `ghp_`, `github_pat_`, `AKIA`, `-----BEGIN`;
- any substring of a current secret value of ≥8 characters (compared server-side, never logged);
- in `web/src`: `node:`, `child_process`, `process.env`, `eval`, `new Function`, `?raw`, or imports that resolve outside `web/src`.

**Limits:** ≤10 files per proposal, ≤200 KB per file, ≤500 KB in total, ≤3 deletions.

**Diff:**
- The server computes a unified diff against `baseSha` and stores `contentHash` (SHA-256 of the canonical proposal).
- The UI renders the diff as escaped plain text and shows each file's SHA-256.
- High-impact paths and frontmatter changes are highlighted.

**Approve (in order):**
1. Check the kill switches, session, step-up and CSRF guards, and that the target branch is not `main`.
2. Claim the proposal with an atomic Blobs update, `pending → approving` (`onlyIfMatch` etag). If the record has already changed, return 409 "already processed". This makes approval one-time.
3. Re-validate every path, limit and scan, and confirm that `contentHash` equals the client's value.
4. `GET ref heads/<branch>` to get the head commit, then read its tree. For each file, compare the current blob SHA with the one recorded at proposal time. If any differs, mark the proposal `stale` and return 409.
5. `POST blobs` → `POST trees` (with `base_tree` set to the head's tree) → `POST commits` (`parents:[head]`, with the trailer `Studio-Proposal: <id>`) → `PATCH ref` with `force:false`. A 409 or 422 means a conflict: mark the proposal stale and do not retry with force.
6. Set the status to `committed` with the commit SHA. If the process crashes while `approving`, the proposal expires after 10 min and must be proposed again.

Proposals expire after 7 days.

## 5. Rate limits, caps, audit, kill switches
All defaults below are proposed values, to be tuned.

**Limits:**

| Limit | Default |
|---|---|
| Public model steps | 30/IP/hour, 300/day (`PUBLIC_DAILY_STEP_CAP`) |
| Studio chat turns | 100/day; ≤12 tool rounds per turn |
| Studio tokens | 3,000,000/day (`STUDIO_DAILY_TOKEN_CAP`), counted from `usage` |
| Proposals / approvals | 20/day each |

Also set a monthly spend limit in the Anthropic Console. Check that the Console offers one; I have not confirmed it.

**Audit log** (append-only key `audit/<date>/<ts>-<rand>`, kept 90 days, no delete endpoint):
- **Logged:** timestamp, event, actor, IP HMAC, deploy context, requestId, agent id, proposal id, paths, sizes, SHA-256s, commit SHA, reason codes.
- **Events:** login ok/fail, lockout, logout, authorization denied, chat turn, file read, proposal created, approved, rejected, committed, stale, rate limit hit, kill-switch block, invalid config.
- **Never logged:** message or file bodies, passwords, cookies, tokens, raw IPs, GitHub response bodies.

**Kill switches (fastest first):**
1. Revoke the PAT at GitHub (instant).
2. `STUDIO_COMMITS_ENABLED=false`.
3. `STUDIO_ENABLED=false`.

Options 2 and 3 take effect after a redeploy.

**Backstop (owner decision):** add a GitHub ruleset on `main` that blocks force pushes and requires pull requests. It would also change the owner's own direct-push workflow, which `CLAUDE.md` currently prescribes.

## 6. Headers and CSP (devops-engineer)
Proposed `Content-Security-Policy`:
```
default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: blob: <TILE_HOST>; connect-src 'self' <TILE/STYLE/GLYPH_HOSTS>; worker-src 'self' blob:; child-src blob:; font-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'; manifest-src 'self'; upgrade-insecure-requests
```
- **Workers:** MapLibre v6 is ESM-only. A self-hosted worker needs only `worker-src 'self'`, while CDN-loaded or blob workers need `blob:`. QA should try removing `blob:` and keep it only if the map breaks.
- **deck.gl:** keep loaders.gl workers off, or local. Its default worker CDN would violate `connect-src`.
- **Styles:** fall back to `style-src 'unsafe-inline'` only if the smoke test shows violations.
- **Keep the existing headers** and add `Strict-Transport-Security: max-age=31536000` and `Cross-Origin-Opener-Policy: same-origin`.
- **noindex:** in non-production contexts, the build writes `dist/_headers` with `X-Robots-Tag: noindex, nofollow`, keyed on `$CONTEXT`. Every `/api/*` response also sends it.

## 7. STRIDE threats

| STRIDE | Threat and exploit | Severity | Mitigation |
|---|---|---|---|
| Spoofing | Password brute force against the public branch URL | High | scrypt, IP and global lockout, 16+ character password |
| Tampering | A prompt-injected agent proposes a backdoor in build or function code | Critical | Deny-list, content scan, human diff review, step-up approve |
| Tampering | XSS or CSRF in the owner's browser auto-approves a proposal | High | SameSite=Strict, Origin and custom header, password on approve, CSP, escaped diff |
| Repudiation | The owner cannot prove what was approved | Medium | `contentHash` plus audit log and commit trailer |
| Info disclosure | Technical agents or knowledge leak via `/api/agent`, roster or bundle | Medium | §3a fixes; build test that `dist/` contains no technical ids or names |
| Info disclosure | A proposal exfiltrates secrets via a build-time import | High | Block configs and scripts, scan for secret values, no `VITE_*` secrets |
| DoS / cost | Public users run up Opus spend | High | Per-IP and daily caps, Anthropic spend limit |
| Elevation | A commit lands on `main` and becomes production | Critical | Branch guard, Studio off in production, ruleset |

## 8. QA test cases (mocked GitHub and Anthropic APIs)
1. A missing or malformed variable gives 503. With `STUDIO_ENABLED` unset, every Studio endpoint gives 404.
2. Correct and wrong passwords both pass through the constant-time path. The 6th failure locks the IP, the global lock triggers at 20, and a locked-out correct password still fails.
3. A tampered cookie MAC, an expired cookie, the wrong `ctx`, an idle session older than 30 min, or a deleted session record each return 401.
4. A POST without `Origin`, with the wrong `Origin`, or without `x-energyiq-studio` returns 403.
5. `/api/agent`, step-stream and step-background reject all 14 technical ids without a session, with the same 404 as an unknown id. Team plans that contain technical ids are filtered out.
6. `roster.json` and `dist/**` contain no technical ids or names.
7. Each deny-list path and each traversal or encoding trick (`../`, `%2e`, `\`, `NETLIFY.TOML`, `.Env`) is rejected. Allowed paths pass.
8. Size and file-count limits; secret-pattern rejection; rejection of content that includes an env secret value.
9. Approve without the password, or with a mismatched `contentHash`, returns 401/409.
10. Two concurrent approvals produce exactly one commit; the second returns 409.
11. A per-file base mismatch marks the proposal stale. A `PATCH ref` 422 marks it stale, never retries with force, and creates no commit.
12. The happy path calls blobs → trees → commits → ref in order, with `force:false`, the right branch and mode `100644`.
13. A target of `main` is refused, and `STUDIO_ALLOW_MAIN` only changes that when it is `true`. The production context is refused.
14. With `STUDIO_COMMITS_ENABLED=false`, approve is refused.
15. Daily caps return 429.
16. Audit entries exist for every event and never contain the password, cookie, token, file content or messages.
17. The CSP header is present, and the smoke test shows no CSP console violations. Non-production responses carry noindex.

## Recommendation and next steps
1. **ai-integration-engineer** lands §3a.
2. **backend-engineer** builds `netlify/lib/studio/*` and the `studio-*` functions to §1–5.
3. **devops-engineer** handles §6 and the per-context variables.
4. **qa-engineer** automates §8.
5. I review before any deploy, and the owner approves.

Dependencies to flag:
- Adding a diff library such as jsdiff (license to verify) means a `package.json` change, which devops owns.
- Whether env var deploy contexts and scopes are available on the Free plan must be checked in the Netlify UI. If they are not, the code check on `STUDIO_ALLOWED_CONTEXTS` is the control.

## Assumptions & Limitations
- [HYPOTHETICAL] All caps and timeouts are proposed defaults.
- [VERIFIED] The Netlify Functions v2 context exposes `deploy.context`, `ip` and `requestId` (Netlify Functions API docs).
- [CONTEXT] `@netlify/blobs` v11 supports `onlyIfMatch` and `onlyIfNew`. I confirmed this in the type definitions in `node_modules`.
- [CONTEXT] GitHub returns 409 or 422 when a ref update is rejected; the docs do not say which applies to a non-fast-forward. Treat both as a conflict.
- [CONTEXT] The repository is public, so "hidden" protects against invocation and cost, not against anyone learning that the technical agents exist.
- The tile, style and glyph hosts are not chosen yet: `ControlMap.tsx` does not exist yet.

### Knowledge documents used
| Document | How it was used |
|---|---|
| knowledge/security-engineer/README.md | Only file in my folder; no other documents were relevant |
| docs/digital-twin/sprint-2-brief.md | Constraints, file ownership, branch rule |
| docs/digital-twin/README.md, 03-architecture.md, 08-phased-development-plan.md, 10-external-services-and-costs.md | Prior auth, console and audit-log plans; Free-plan constraint |
| docs/research/README.md | Checked; no security research present |
| netlify/lib/http.ts, engine.ts, team.ts, jobs.ts; netlify/functions/*.mts; scripts/build-team-data.mjs; netlify.toml; package.json | Source of the §3a findings, the existing headers and the dependency versions (maplibre-gl 6.22.0, deck.gl 9.4.2) |

Sources: [MapLibre v5→v6 migration guide (CSP)](https://maplibre.org/maplibre-gl-js/docs/guides/v5-to-v6-migration-guide/), [Netlify Functions API](https://docs.netlify.com/functions/api/), [Netlify deploy contexts](https://docs.netlify.com/deploy/deploy-overview), [GitHub: Update a reference](https://docs.github.com/en/rest/git/refs#update-a-reference), [react-map-gl CSP discussion](https://github.com/visgl/react-map-gl/discussions/2027).
