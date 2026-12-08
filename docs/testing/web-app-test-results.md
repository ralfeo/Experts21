# Web App Test Results: EnergyIQ Expert Chat (Netlify)

| Field | Value |
|---|---|
| Test date | 2026-12-08 |
| Scope | Minimal React expert chat and Netlify Functions (see [`docs/deployment-netlify.md`](../deployment-netlify.md)) |
| Environment | Node 22.23, Netlify CLI 27.23.1 (`netlify serve --offline`: production build plus the local Netlify Functions, Background Functions and Blobs runtime), Chromium via Playwright |
| Claude API | **A local mock of the Anthropic Messages API** ([`tests/mock-anthropic.mjs`](../../tests/mock-anthropic.mjs)). No Anthropic API key was available in the build environment, so no live model was called. The mock speaks the real streaming protocol, and it records every request so the tests can check what the app actually sends. |

## Results

| # | Test | Result |
|---|---|---|
| 1 | Production build (`npm run build`: team compiler, TypeScript typecheck, Vite build) | **PASS**. 20 agents, 26 skills, 21 knowledge docs and 2 research docs compiled. |
| 2 | Same build run by the Netlify CLI from `netlify.toml`, and functions bundled with esbuild | **PASS**. Five functions loaded: `agent`, `config`, `step-background`, `step-status`, `step-stream`. |
| 3 | Function test suite (`npm test`, 11 tests against the mock API) | **PASS, 11/11** |
| 4 | UI smoke test through the Netlify runtime ([`tests/ui-smoke.cjs`](../../tests/ui-smoke.cjs)), background transport, open access | **PASS**, no browser console errors |
| 5 | UI with `APP_PASSWORD` set and the `stream` transport | **PASS**. A wrong password is rejected; chat and team runs work after sign-in. Unauthenticated `/api/step-stream` and `/api/agent` return 401. |
| 6 | Background Function and Blobs round trip with curl: `202` start, polling, calculate-tool result, ack deletes the record (404 after) | **PASS** |

### What the tests prove: the app uses the existing agents, not a generic chatbot
These were checked on the actual requests the functions sent to the (mock) API:
- **Right model per agent.** Marcus (Sonnet) → `claude-sonnet-5-5`; Fiona and Olivia (Opus) → `claude-opus-5-5`; Libby and Quinn (Haiku) → `claude-haiku-5-5`.
- **Agent definition in the system prompt.** The full body of `.claude/agents/<agent>.md` is included. The test asserts this for **all 20 agents**.
- **Preloaded skills.** Every skill in each agent's `skills:` frontmatter is included as a `<skill>` block, for all 20 agents (for example, 13 for Marcus and 9 for Olivia).
- **Knowledge.** Every file in `knowledge/<agent>/` and `docs/research/` is included. Marcus's prompt contains `fictional-gas-procurement-test-report.md`. His profile drawer lists his 2 knowledge documents and shows his `.md` definition.
- **Team coordination.**
  - Olivia's plan is requested with a JSON schema and sanitized: an unknown agent the mock returned was dropped, and an attachment path was validated.
  - Stage-2 experts received the stage-1 expert's output.
  - Marcus received the attached test report.
  - Quinn ran a real `calculate` tool loop, with 2 API calls, and got `3,385,000` and `13,153,000`.
  - Olivia's consolidation received every expert's input and Quinn's verification.
- **Prompt caching** (`cache_control` on the system prompt), the **calculate** tool with `eager_input_streaming`, and **server-side refusal fallbacks** (`fallbacks: "default"` plus the beta header) on Opus and Sonnet 5.5 are all sent. Fallbacks are not sent for Haiku.
- **Errors.** A bad API key produces a clear message. Invalid payloads, such as an unknown agent, an unknown step kind or a wrong turn order, are rejected with 400.

### Screenshots (mock responses)
- [`results/web-app/02-marcus-chat.png`](results/web-app/02-marcus-chat.png): individual chat with a follow-up
- [`results/web-app/03-profile.png`](results/web-app/03-profile.png): profile drawer showing the agent definition, skills and knowledge
- [`results/web-app/04-team.png`](results/web-app/04-team.png): Ask the Whole Team run (Triage → Experts → Verification → Consolidation)

The answer text in the screenshots is the mock's. It echoes the agent name, the skills and knowledge it found in the system prompt, and the turn count, which is how the tests confirm what was sent.

## Not yet tested, and open items
1. **No live Claude API run from the deployed app.** No API key was available in this environment. After deployment, run the two checks in [`docs/deployment-netlify.md` §2 step 5](../deployment-netlify.md#step-5-verify-the-deployment): Marcus with NG-TEST-001, and the heat-wave team prompt. Then compare against the answer keys. Live runs also show real latency and cost.
2. **Netlify plan limits not confirmed.** The Netlify documentation site was not reachable from the build environment. The design assumes:
   - Background Functions are available, with a 15-minute limit.
   - Netlify Blobs is enabled automatically.

   If your plan has no Background Functions, set `EXECUTION_MODE=stream` and expect long answers to be cut off at the synchronous limit.
3. **Live team runs take minutes.** The CLI tests took about 7 minutes for 12 experts. The app shows per-expert progress, but there is no persistence: reloading the page loses the conversation.
4. Conversations are kept in browser memory only. Saved history, accounts and multi-user features are out of scope for this basic app.
