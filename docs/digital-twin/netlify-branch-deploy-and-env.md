# Netlify branch deploy and environment variables: owner guide

- **Title:** Secure branch-deploy testing for EnergyIQ (site `energyiq1`), step by step
- **Date:** 2026-12-12 | **Author:** Devin (devops-engineer) | **Audience:** the product owner
- **Status:** guide for the Sprint 2 development branch. Nothing here changes production until you do it yourself in the Netlify UI.
- **Sources:** `docs/research/platform/netlify-platform.md` (Netlify docs, retrieved 2026-12-12), `docs/digital-twin/studio-security-spec.md` §1, §5, §6, `docs/digital-twin/sprint-2-brief.md`, `netlify.toml`.
- **Labels:** [VERIFIED] from the research file or the orchestrator's API check. [CONTEXT] general practice. **[UNVERIFIED]** I could not confirm it: check the exact screen wording in the Netlify UI.

**Rules for this whole guide:** paste secret values only into the Netlify UI or your own private terminal. Never paste them into chat, into a file in the repository, or into a screenshot. Nothing below needs a paid plan.

## 0. Current state (checked by the orchestrator through the Netlify API, 2026-12-12)
| Item | State |
|---|---|
| Site | `energyiq1`, production branch `main`, published production deploy unchanged |
| Branch deploys | Allowed for `main` and `claude/youthful-darwin-omz4l6` |
| Branch URL | `https://claude-youthful-darwin-omz4l6--energyiq1.netlify.app` |
| Deploy Previews | **Still on** (to be turned off in section 5) |
| API key variable | Misnamed `energyiq1`; must be `ANTHROPIC_API_KEY` (section 2) |
| `APP_PASSWORD` | Not set (section 3) |

## 1. Find and test the branch deploy
1. Netlify > your site `energyiq1` > **Deploys**. Under the deploy list, pick the filter or tab for branch deploys, and open the entry named `claude/youthful-darwin-omz4l6`. **[UNVERIFIED]** exact tab wording. The entry shows a status (Building, Published, Failed) and a link.
2. The URL pattern is `<branch>--<site>.netlify.app`, with `/` in the branch name turned into `-` [VERIFIED, branch-deploy docs]:
   `https://claude-youthful-darwin-omz4l6--energyiq1.netlify.app`
3. Every push to that branch rebuilds it. The branch deploy is **not** production: the production URL keeps serving the last deploy of `main`.
4. Quick checks (any terminal; these send no secrets):
```bash
BRANCH=https://claude-youthful-darwin-omz4l6--energyiq1.netlify.app
curl -s $BRANCH/api/config
curl -sI $BRANCH/ | grep -i -E "content-security-policy|strict-transport|cross-origin-opener|x-robots-tag"
```
   - `/api/config` should report `apiKeyConfigured` (true once section 2 is done) and `passwordRequired` (true once section 3 is done). It never returns a key or password.
   - The headers check should show a CSP, HSTS and COOP on every deploy, and `X-Robots-Tag: noindex, nofollow` on the **branch** deploy only. Run the same `curl -sI` against the production URL: it must **not** show `X-Robots-Tag` (production stays indexable, as before).
5. Open the branch URL in a browser, then the routes `/#/gas-ops` and `/#/studio`. In the browser console there must be no "Content Security Policy" errors. If you see one, tell the orchestrator the route and the message.

## 2. Rename `energyiq1` to `ANTHROPIC_API_KEY`
Netlify cannot rename a variable in place, so you delete it and add it again. You need your Anthropic key at hand (from the Claude Console > API keys). If you no longer have the key text, create a new key in the Console and delete the old one there.
1. Netlify > site > **Project configuration** (some accounts show **Site configuration**) > **Environment variables**.
2. Find the variable with the key `energyiq1`. Open it (or use its menu) and **Delete** it.
3. **Add a variable** > **Add a single variable**. Key: `ANTHROPIC_API_KEY` (exactly, upper case). Value: paste the key **in this UI only**.
4. Tick **Contains secret values** if the option is shown [VERIFIED: sensitive values can be marked secret]. Scopes (Builds, Functions, Runtime): select at least **Functions**. **[UNVERIFIED on Free]** scopes need Pro or Enterprise [VERIFIED], so on Free the option may be missing; that is fine.
5. Deploy contexts: the same value for all contexts is fine (Production, Deploy Previews, Branch deploys). Note: setting it makes the **production** chat start working once production is redeployed, so this is a production-affecting step that is yours to take.
6. Variables are read when functions start: after saving, go to **Deploys** > **Trigger deploy** > **Deploy site** for the branch (and for production only if you want production to pick it up now).
7. Verify: `curl -s $BRANCH/api/config` shows `"apiKeyConfigured": true`.
8. If the old key was ever pasted in chat, a file or a screenshot, revoke it in the Claude Console and use a new one.

## 3. `APP_PASSWORD`
Without it, anyone with the URL can spend your API credits [VERIFIED, `docs/deployment-netlify.md` §2 Step 3]. The branch URL is public even though nobody knows it.
1. Choose a password of 16+ characters, ideally from a password manager.
2. **Environment variables > Add a variable**: key `APP_PASSWORD`, value pasted in the UI, tick **Contains secret values** if offered.
3. Contexts: set it for **Branch deploys** at least. Setting it for Production too is recommended once production has a working key, but it changes the production sign-in behavior, so that choice is yours.
4. Redeploy (Deploys > Trigger deploy), then `curl -s $BRANCH/api/config` shows `"passwordRequired": true`.

## 4. Studio variables (security spec §1): branch deploys only
These must **never** apply to Production. Production must have none of them; with `STUDIO_ENABLED` unset every Studio endpoint returns 404 [VERIFIED, spec §1 fail-closed rule].

| Variable | Value | Secret | Set for |
|---|---|---|---|
| `STUDIO_ENABLED` | `true` | No | Branch deploys only |
| `STUDIO_COMMITS_ENABLED` | `true` (set `false` to keep chat but disable approve) | No | Branch deploys only |
| `STUDIO_ALLOWED_CONTEXTS` | `branch-deploy,dev` | No | Branch deploys only |
| `CONSOLE_PASSWORD_HASH` | output of command A below | Treat as secret | Branch deploys only |
| `SESSION_SECRET` | output of command B below; **a different value per context** | Yes | Branch deploys only |
| `GITHUB_TOKEN` | fine-grained token from section 6 | Yes | Branch deploys only |
| `GITHUB_REPO` | `ralfeo/Experts21` (confirm the exact `owner/name` in GitHub) | No | Branch deploys only |
| `STUDIO_TARGET_BRANCH` | `claude/youthful-darwin-omz4l6` (also the spec default) | No | Branch deploys only |
| `STUDIO_ALLOW_MAIN` | **do not set** (default false; never set it) | No | nowhere |
| `STUDIO_DAILY_TOKEN_CAP`, `STUDIO_DAILY_CHAT_CAP`, `PUBLIC_DAILY_STEP_CAP` | optional caps; spec defaults 3,000,000 / 100 / 300 | No | Branch deploys (public cap: all) |

No variable may start with `VITE_`: Vite copies those into the browser bundle [VERIFIED, spec §1].

**Command A: password hash** (run in your own private terminal; it asks for the password on screen and prints only the hash. Password must be 16+ characters. This is the command Sasha tested):
```bash
node -e 'const c=require("crypto"),rl=require("readline").createInterface({input:process.stdin,output:process.stderr});rl.question("Studio password (16+ chars): ",p=>{rl.close();p=p.normalize("NFKC");if(p.length<16){console.error("Too short");process.exit(1)}const s=c.randomBytes(16),N=32768,r=8,q=1;console.log(["scrypt",N,r,q,s.toString("base64"),c.scryptSync(p,s,32,{N,r,p:q,maxmem:64*1024*1024}).toString("base64")].join("$"))})'
```
**Command B: session secret:**
```bash
node -e 'console.log(require("crypto").randomBytes(32).toString("base64url"))'
```
The Studio password must differ from `APP_PASSWORD`. Keep the plain password in your password manager; the hash is the only thing that goes into Netlify.

**How to scope to Branch deploys only (Netlify UI):**
1. **Environment variables > Add a variable > Add a single variable**.
2. Under the values section choose **Different value for each deploy context** (instead of "Same value for all deploy contexts"). **[UNVERIFIED]** exact labels.
3. Fill in only the **Branch deploys** row. Leave **Production**, **Deploy Previews**, **Preview Server** and **Local development** empty.
4. For the tightest scope, use the branch-specific override for `claude/youthful-darwin-omz4l6` instead of all branch deploys [VERIFIED: branch deploy values can be overridden per branch].
5. Afterwards open each variable and check the Production row is empty. Repeat for every row of the table.
6. **If your plan does not offer per-context values** **[UNVERIFIED on Free]**: do not add the Studio variables at all and tell the orchestrator. The code check on `STUDIO_ALLOWED_CONTEXTS` is a second control, but it is not a reason to put secrets into Production.
- Per-variable **scopes** (Builds/Functions/Runtime) need Pro [VERIFIED]; contexts are separate from scopes and are what matter here.
- Never put any of these values in `netlify.toml`: a value there overrides the UI and would be committed publicly [VERIFIED, precedence rule].

## 5. Turn off Deploy Previews (Guide B, Step 13, p33)
Why: the repository is public, so a pull request from anyone could create a preview deploy that runs your functions and variables. Turning previews off removes that path. It does **not** affect branch deploys: these are separate settings in Netlify [VERIFIED: both are listed as distinct deploy types, each with its own trigger]. Branch deploys trigger on a push to an enabled branch; previews trigger on pull or merge requests.
1. Netlify > site > **Project configuration** > **Build & deploy** > **Continuous deployment**. **[UNVERIFIED]** menu path.
2. Find **Branches and deploy contexts**. Under **Deploy Previews** choose **None** (or the equivalent "do not build deploy previews" option).
3. Leave **Branch deploys** as it is: individual branches `main` and `claude/youthful-darwin-omz4l6`.
4. Save. Test: push to the branch and confirm the branch deploy still builds. Open a draft pull request and confirm no `deploy-preview-<n>` build appears.
5. Until you do this, the build still adds noindex to previews (they are non-production), but they would still run with your variables.

## 6. GitHub fine-grained token for the Studio
The Studio commits only to the development branch through the GitHub API using this token [spec §4].
1. GitHub > your profile picture > **Settings** > **Developer settings** > **Personal access tokens** > **Fine-grained tokens** > **Generate new token**.
2. Token name: `energyiq-studio-branch`. Expiration: **90 days or less** (pick 30 if you prefer).
3. Resource owner: your account. **Repository access: Only select repositories** > choose `Experts21` only.
4. **Repository permissions:** **Contents: Read and write**. Metadata (Read) is added automatically. Leave every other permission at "No access". No account permissions.
5. **Generate token**, copy it once, and paste it straight into the Netlify variable `GITHUB_TOKEN` (Branch deploys only). Do not paste it anywhere else.
6. Put the expiry date in your calendar. When it expires the Studio stops committing (safe failure); make a new token and update the variable.
7. Optional backstop (spec §5): a GitHub ruleset on `main` that blocks force pushes and requires pull requests. It would also change your own direct-push workflow, so it is your decision.

## 7. Anthropic spend limit
1. Claude Console > the workspace or organization used for this key > **Limits** / **Billing**, and set a monthly spend limit that you can afford to lose. **[UNVERIFIED]** whether the Console offers a hard monthly limit on your account and the exact menu name; the security spec flags this too. If it does not, use a prepaid credit balance that you top up manually, so spend is capped by the balance.
2. Use a separate API key for this site, named for it, so you can revoke it alone.
3. Cost levers in the app (no code change): `TEAM_MAX_EXPERTS`, `EFFORT_CHAT`, `EFFORT_TEAM`, `EFFORT_SYNTHESIS`, and the Studio and public caps in section 4. Reference points from `docs/deployment-netlify.md`: about $0.50 per expert answer and about $3 per 12-expert team run in the pre-build CLI tests [HYPOTHETICAL for the web app; check the Console usage page].
4. Check **Usage** in the Console weekly during testing.

## 8. Kill switches (fastest first)
| # | Action | Effect | Speed |
|---|---|---|---|
| 1 | GitHub > Settings > Developer settings > revoke the fine-grained token | Studio can no longer commit | Instant |
| 2 | Set `STUDIO_COMMITS_ENABLED=false`, redeploy the branch | Chat stays on, approve disabled | After redeploy (about 1 to 3 minutes) |
| 3 | Set `STUDIO_ENABLED=false` (or delete it), redeploy | All Studio endpoints return 404 | After redeploy |
| 4 | Rotate `SESSION_SECRET`, redeploy | Every Studio session is invalid | After redeploy |
| 5 | Delete or rotate the Anthropic key in the Console | All AI calls stop, including public chat | Instant |
| 6 | Netlify > Deploys > **Stop auto publishing** / **Lock publishing** on production | Production stays on its current deploy even if `main` changes | Instant. **[UNVERIFIED]** exact button name |
| 7 | Netlify > Continuous deployment: remove the branch from **Branch deploys** | The test site stops rebuilding | Instant |

## 9. Promote to production later (only with your explicit approval)
Nothing in this sprint merges to `main`. When you are ready:
1. Ask the orchestrator for an **approval package**: what changed, evidence (build, `npm test`, smoke test, CSP check), open risks, cost impact, and one explicit approval question.
2. Review the branch deploy yourself, including `/#/gas-ops` and `/#/studio`, with a clean browser profile.
3. Confirm the **Production** column of every Studio variable is empty (section 4), and that `ANTHROPIC_API_KEY` (and ideally `APP_PASSWORD`) exist for Production.
4. You, not an agent, merge `claude/youthful-darwin-omz4l6` into `main` (a pull request on GitHub is recommended so the diff is recorded). Production deploys automatically from `main`.
5. Check production: `curl -sI <production-url>/ | grep -i -E "content-security-policy|x-robots-tag"` shows the CSP and **no** `X-Robots-Tag`, and `curl -s -o /dev/null -w "%{http_code}" <production-url>/api/studio/session` returns 404 (Studio off in Production).
6. **Rollback:** Netlify > **Deploys** > open the previous good production deploy > **Publish deploy**. This swaps production back without a rebuild **[UNVERIFIED]** exact button wording. Then revert the merge in GitHub.
7. Note: `CLAUDE.md` still says to push completed work to `main`. The Sprint 2 brief (branch only, owner approval) overrides it for this work; consider updating `CLAUDE.md` when you approve.

## 10. Free-plan notes
- **Netlify password protection is a paid feature** (Pro or above, or Enterprise for non-production only) and is not available on Free [VERIFIED, platform research]. The "No paid services authorized" rule applies: **do not use it**. Protection comes from `APP_PASSWORD` plus the Studio login, both enforced by the functions.
- **Private project** is the Free-tier alternative that Netlify documents for credit-based plans [VERIFIED], but it would also block you and your evaluators from the URL. Not recommended here.
- **Variable scopes** need Pro; per-context values may differ by plan: see section 4 step 6.
- **Headers:** `netlify.toml` headers apply to all deploys. The extra `noindex` header is added at build time only when `CONTEXT` is not `production`, through `scripts/write-headers.mjs` writing `dist/_headers` [VERIFIED: Netlify merges `_headers` and `netlify.toml`; headers cannot be scoped to a branch in the file itself]. Header rules do **not** apply to Function responses [VERIFIED], so `/api/*` must set its own `X-Robots-Tag`; that is a backend task.
- Branch deploys count toward normal build minutes. Check **Billing** for the usage on your plan **[UNVERIFIED]**: avoid unnecessary pushes.
