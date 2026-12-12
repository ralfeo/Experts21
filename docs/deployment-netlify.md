# Deploying the EnergyIQ Expert Chat to Netlify

The EnergyIQ Expert Chat is a minimal React web application. It puts the existing EnergyIQ expert team (the 37 Claude Code subagents in `.claude/agents/`, their 31 skills and their knowledge folders; the chat serves the 21 public energy experts, and the 16 technical agents stay server-side for the admin-only Technical Development Studio) behind a browser chat. With it you can talk to any one expert, or use **Ask the Whole Team** to have Olivia, the orchestrator, coordinate the experts. The Anthropic API is called **only** from server-side Netlify Functions. The API key never reaches the browser.

> Scope: this is the basic expert chat. The financial simulator, weather dashboard and advanced analytics are separate, later work.

---

## 1. What gets deployed

| Piece | Location | What it does |
|---|---|---|
| Team compiler | `scripts/build-team-data.mjs` | Runs on every build. It reads `.claude/agents/*.md` (frontmatter and body), `.claude/skills/*/SKILL.md`, `knowledge/<agent>/` and `docs/research/`, and bundles them into the functions. The repository files remain the single source of truth: edit an agent, skill or knowledge document, push, and the next deploy uses it. |
| React app | `web/` (built to `dist/`) | EnergyIQ branding. A sidebar of the 21 public energy experts with name, role and model, grouped by function and searchable. Chat with one expert. **Ask the Whole Team** shows the live progress of every expert, the auditor and the final answer. A profile drawer shows each agent's definition, preloaded skills and knowledge documents. |
| Functions | `netlify/functions/` | `config` (`/api/config`), `agent` (`/api/agent`), `step-background` (a Background Function), `step-status` (`/api/step-status`) and `step-stream` (`/api/step-stream`). |
| Shared server code | `netlify/lib/` | Prompt assembly, the Claude API calls (`engine.ts`), a safe `calculate` tool, password checks, request validation and job storage in Netlify Blobs. |
| Config | `netlify.toml` | Build command, publish directory, functions directory, Node 22 and security headers (CSP, HSTS, COOP and the basic set). **It contains no secrets.** `scripts/write-headers.mjs` runs at the end of the build and adds `X-Robots-Tag: noindex, nofollow` to `dist/_headers` for every non-production context. |

### How each agent is used (not a generic chatbot)
For every call, the server builds the agent's system prompt from:
- its own definition body from `.claude/agents/<agent>.md` (identity, responsibilities, response format, guardrails),
- the full text of every skill listed in its frontmatter `skills:`,
- every document in its `knowledge/<agent>/` folder and in `docs/research/` (the agent's "Step 0" knowledge review, done for it),
- a short runtime note. It explains that the agent is in the web app, has no file or web tools, must use the `calculate` tool for arithmetic, and keeps the guardrails (no trades, modeled savings only).

The call uses the model from the agent's frontmatter:

| Frontmatter | Model ID | Agents |
|---|---|---|
| `opus` | `claude-opus-5-5` | Olivia, Diane, Max, Raj, Fiona, Rebecca |
| `sonnet` | `claude-sonnet-5-5` | Marcus, Priya, Gabriel, Elena, Wes, Nora, Carlos, Sam, Derek, Bianca, Victor, Maya |
| `haiku` | `claude-haiku-5-5` | Quinn, Libby |

You can override these per tier with `MODEL_OPUS`, `MODEL_SONNET` and `MODEL_HAIKU`.

### How "Ask the Whole Team" works
This follows the collaboration protocol in `CLAUDE.md`:
1. **Triage.** Olivia, on Opus with her own definition and orchestration skills, reads the question and the team roster. She returns a structured plan: which experts to involve, a self-contained brief for each, a **stage** that follows the dependency order (weather → load → gas burn → procurement → risk → finance → compliance → executive), and any knowledge documents to attach from other folders.
2. **Experts.** Each chosen expert answers its brief with its own model, definition, skills and knowledge. Experts in the same stage run in parallel. Later stages receive the earlier experts' outputs.
3. **Verification.** Quinn, the calculation-auditor, recomputes every number with the `calculate` tool and returns a PASS/FAIL table.
4. **Consolidation.** Olivia writes one decision-ready answer, with a participation log, a conflict log (default precedence: compliance > reliability > risk limits > cost > flexibility), the verification table, next steps and limitations.

Each step is a separate server-side call, so no single function invocation has to run for the whole engagement. The browser shows each expert's status and its full answer.

### Two execution transports
| `EXECUTION_MODE` | How it works | When to use it |
|---|---|---|
| `background` (default) | The browser posts the step to the **Background Function** `step-background`. Netlify answers `202` at once and lets the function run for **up to 15 minutes**. The function streams the model's output into **Netlify Blobs**, and the browser polls `/api/step-status` about once a second, so text still appears live. | Recommended. Long expert and Opus answers cannot hit the synchronous time limit. |
| `stream` | The browser calls the synchronous function `/api/step-stream`, which streams NDJSON events directly. | Only if Background Functions are not available on your Netlify plan. Synchronous functions have a much shorter limit. The Netlify sources I could reach disagree on the figure (10 s, 30 s or 60 s), so check the [Netlify Functions docs](https://docs.netlify.com/build/functions/overview/) for your plan. Long answers can be cut off; the app says so when that happens. |

---

## 2. Deploy: exact steps

### Prerequisites
- A Netlify account (sign in with GitHub).
- An Anthropic API key from the [Claude Console](https://platform.claude.com/), under API keys. Keep it out of the repository and out of chat messages. You paste it only into Netlify's environment variable settings.
- The code on GitHub `main` in `ralfeo/Experts21` (already pushed).

### Step 1: Create the site from GitHub
1. In Netlify, choose **Add new project → Import an existing project → Deploy with GitHub**.
2. Authorize Netlify for GitHub if asked, then pick the repository **`ralfeo/Experts21`**.
3. **Branch to deploy:** `main`.

### Step 2: Build settings
`netlify.toml` fills these in. Confirm the screen shows:

| Setting | Value |
|---|---|
| Base directory | *(leave empty: the repository root)* |
| Build command | `npm run build` |
| Publish directory | `dist` |
| Functions directory | `netlify/functions` |
| Node version | 22 (set by `NODE_VERSION` in `netlify.toml`) |

### Step 3: Environment variables
Add these before the first deploy, or redeploy after adding them. The path is **Project configuration → Environment variables → Add a variable**; some Netlify accounts call it **Site configuration**.

| Key | Value | Required | Notes |
|---|---|---|---|
| `ANTHROPIC_API_KEY` | your Anthropic API key | **Yes** | Scopes: at least **Functions**. Mark it as a secret if Netlify offers the option. Only the server functions read it. |
| `APP_PASSWORD` | a password you choose | Strongly recommended | When set, the app shows a sign-in screen and every API endpoint requires the password. **Without it, anyone with the URL can spend your API credits.** The app shows a warning banner when it is unset. |
| `EXECUTION_MODE` | `background` or `stream` | No | Default `background`. See above. |
| `EFFORT_CHAT`, `EFFORT_TEAM`, `EFFORT_SYNTHESIS` | `low`, `medium`, `high`, `xhigh` or `max` | No | How hard the model thinks: direct chats, team experts and planning, and Olivia's final answer. All default to `medium`. Higher is slower and costs more. |
| `TEAM_MAX_EXPERTS` | e.g. `6` | No | Cap on the experts per team run. Default `8`. Lower it to cut cost and time. |
| `MODEL_OPUS`, `MODEL_SONNET`, `MODEL_HAIKU` | Claude model IDs | No | Override the model for a tier. |
| `DISABLE_MODEL_FALLBACKS` | `true` | No | The app turns on the Claude API's **server-side refusal fallback** for Opus and Sonnet 5.5 calls by default (`fallbacks: "default"`). If a request is declined, the API retries it on a fallback model. Set this to `true` to turn that off. |
| `STUDIO_ENABLED`, `STUDIO_COMMITS_ENABLED`, `STUDIO_ALLOWED_CONTEXTS`, `CONSOLE_PASSWORD_HASH`, `SESSION_SECRET`, `GITHUB_TOKEN`, `GITHUB_REPO`, `STUDIO_TARGET_BRANCH`, `STUDIO_DAILY_TOKEN_CAP`, `STUDIO_DAILY_CHAT_CAP`, `PUBLIC_DAILY_STEP_CAP` | see guide | Studio only | **Branch deploys only: never set for Production.** `STUDIO_ALLOW_MAIN` must stay unset. Values, generation commands and scoping steps: [`docs/digital-twin/netlify-branch-deploy-and-env.md`](digital-twin/netlify-branch-deploy-and-env.md) §4. Never name a variable `VITE_*`. |

> **Branch-deploy testing, Studio variables, Deploy Previews off, the GitHub token, kill switches and promotion to production:** follow the owner guide [`docs/digital-twin/netlify-branch-deploy-and-env.md`](digital-twin/netlify-branch-deploy-and-env.md). Production changes only with the product owner's approval.

### Step 4: Deploy
Click **Deploy**. The build log should show this line, followed by the Vite build and "Packaging Functions":
```
EnergyIQ team data built: 21 public agents (+16 technical, server-side only), 31 skills, 65 knowledge docs, 10 research docs.
```
In the Functions list you should see five functions: `agent`, `config`, `step-background`, `step-status` and `step-stream`.

### Step 5: Verify the deployment
1. Open `https://<your-site>.netlify.app/api/config`. Expect `"apiKeyConfigured": true`, `"transport": "background"`, the three model IDs, and `"passwordRequired": true` if you set `APP_PASSWORD`. The endpoint never returns the key or the password.
2. Open the site. Sign in if you set a password. Pick **Marcus** and click the first suggested prompt, which asks about the procurement report in his knowledge folder. He should introduce himself as Marcus and use `knowledge/natural-gas-trader/fictional-gas-procurement-test-report.md`. The answer should include a "Knowledge documents used" table, and the figures should match the answer key in `docs/testing/how-to-repeat-the-tests.md` (for example Hybrid A = $2,318,750).
3. Click **Ask the Whole Team** and run the first suggested prompt, the hypothetical heat wave. You should see Triage → Experts → Verification → Consolidation. Each expert's card fills in, Quinn posts a PASS/FAIL table, and Olivia gives one answer. Check the core numbers with the key: 3,385,000 MMBtu; $13,153,000; +$2,613,000 variance; $152,500 per $0.10. Expect a few minutes for a full team run.
4. If something fails, open **Logs → Functions → step-background** (or `step-stream`) in Netlify. The app also shows the error message under the reply.

### Changing env vars or agents later
- **Env vars:** functions read them when they start, so after changing a variable click **Deploys → Trigger deploy → Deploy site**.
- **Agents, skills, knowledge:** commit and push to `main`. Netlify rebuilds, and the compiler picks up the changes. To teach an agent something, drop a Markdown file into `knowledge/<agent>/`. Use public or clearly labeled fictional information only, never confidential data.

---

## 3. Run it locally (optional)
```bash
npm install
```
```bash
npm test
```
`npm test` runs the function tests against a local mock of the Anthropic API, so it needs no key and costs nothing.

To run the full app locally with the Netlify runtime, which serves the functions, Background Functions and Blobs on http://localhost:8888, put your key in a local `.env` file. `.env` is git-ignored.
```bash
echo "ANTHROPIC_API_KEY=your-key-here" > .env
```
```bash
npx netlify-cli dev
```

---

## 4. Security and cost notes
- The key lives only in Netlify's environment and is read only by the server functions. The browser never sees it. `/api/config` reports only whether a key is configured.
- `APP_PASSWORD` is compared with a constant-time check on every API request: config authorization, agent info, step execution and status polling. The browser keeps the password in `sessionStorage` for the tab session only.
- All step payloads are validated server-side: agent IDs must exist, roles and sizes are checked, and plan attachments must be real knowledge-document paths.
- The `calculate` tool is a whitelisted arithmetic parser (no `eval`). Agents cannot run code, read files or reach the web from the app.
- **Cost:** every message is a paid Claude API call. In the pre-build CLI tests, one expert answer cost about $0.50 and a full 12-expert team run about $3. The app uses prompt caching on each agent's system prompt to reduce repeat cost. Use `TEAM_MAX_EXPERTS` and the `EFFORT_*` settings to control spend, and set a spend limit in the Claude Console.
- Guardrails still apply. The agents support human decision-making: modeled savings are not guaranteed, and nothing in the app executes trades, nominations or purchases. Do not enter confidential or proprietary utility data.
- Background job records in Netlify Blobs (store `energyiq-jobs`) are deleted when the browser collects a finished result. Records from abandoned runs stay in the store and are harmless; clear them in **Blobs** in the Netlify UI if you want.

## 5. Security headers and CSP
- `netlify.toml` sets `Content-Security-Policy`, `Strict-Transport-Security`, `Cross-Origin-Opener-Policy`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy` and `Permissions-Policy` for `/*`.
- The CSP allows only `'self'` for scripts, connections, fonts and manifests. The map uses local GeoJSON and a same-origin MapLibre worker, so no tile, style or glyph host is listed. If a future change adds an external map or data host, add that host to `img-src` / `connect-src` and re-test; do not widen to `*`.
- `style-src-attr 'unsafe-inline'` is allowed only for inline `style=""` attributes (they cannot run script); `style-src` stays `'self'`. `blob:` is kept in `worker-src` and `child-src` as a safety net.
- Netlify header rules do **not** apply to Function responses. Function code sets its own headers (including `X-Robots-Tag` on `/api/*` for non-production).
- Non-production builds (`CONTEXT` other than `production`) get `X-Robots-Tag: noindex, nofollow` via `scripts/write-headers.mjs`. Production does not.
