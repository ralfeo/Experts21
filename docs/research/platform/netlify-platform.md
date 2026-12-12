# Netlify platform: Functions, limits, Blobs, environment variables, deploy types, headers, password protection

- **Title:** Netlify platform facts for the EnergyIQ branch deployment and server functions
- **Date retrieved:** 2026-12-12
- **Status:** PUBLIC-VERIFIED
- **Sources (official, docs.netlify.com):**
  - Functions overview: https://docs.netlify.com/build/functions/overview/
  - Functions configuration (default limits): https://docs.netlify.com/build/functions/configuration/
  - Functions API (streaming limits): https://docs.netlify.com/build/functions/api/
  - Background Functions: https://docs.netlify.com/build/functions/background-functions/
  - Netlify Blobs: https://docs.netlify.com/build/data-and-storage/netlify-blobs/
  - Environment variables: https://docs.netlify.com/build/environment-variables/overview/
  - Custom headers: https://docs.netlify.com/manage/routing/headers/
  - Deploy previews: https://docs.netlify.com/deploy/deploy-types/deploy-previews/
  - Branch deploys: https://docs.netlify.com/deploy/deploy-types/branch-deploys/
  - Password protection: https://docs.netlify.com/manage/security/secure-access-to-sites/password-protection/

## Executive summary
Netlify can host the branch test site and the server functions with no extra infrastructure. Three facts shape the design: a normal function must answer in 60 seconds, a background job can run 15 minutes but returns only a 202, and password protection requires a paid plan. Secrets belong in the Netlify UI, not in `netlify.toml`.

## Functions (v2 syntax)
- A function is a file in `netlify/functions/`. It exports a default async handler `(req: Request, context) => Response` and an optional named `config` object. [VERIFIED] Functions overview.
```ts
export default async (req: Request) => new Response("ok");
export const config: Config = { path: "/api/hello" };
```
- Alternative: a default export object with `fetch` and `config`, typed `satisfies NetlifyFunction`. [VERIFIED] Functions overview.

## Time limits

| Mode | Limit | Source |
|---|---|---|
| Synchronous function | 60 seconds (not configurable) | [VERIFIED] Functions configuration |
| Scheduled function | 30 seconds (not configurable) | [VERIFIED] Functions configuration |
| Background function | 15 minutes (not configurable) | [VERIFIED] Configuration and Background Functions |
| Streaming function | 60-second execution limit, 20 MB response size | [VERIFIED] Functions API |
| Streaming (older page) | 10-second execution limit | [VERIFIED] but conflicting; see Limitations |
| Streamed response payload | 20 MB | [VERIFIED] Functions configuration |

- Streaming: return `new Response(readableStream)`. Background functions cannot stream. [VERIFIED] Functions API, Background Functions.
- Memory is configurable in `netlify.toml` (1024 to 4096 MB) on Credit-based Pro and Enterprise. [VERIFIED]

## Background Functions
- Enable with `export const config: Config = { background: true }` (preferred) or `[functions.name] background = true` in `netlify.toml`. [VERIFIED]
- Legacy: a filename ending `-background` (for example `process-background.mts`). Still supported; new code should use `config.background`. [VERIFIED]
- The client receives an empty `202` immediately. Store results elsewhere (for example Blobs). [VERIFIED]
- Errors are retried 1 minute later, then 2 minutes after that. [VERIFIED]

## Netlify Blobs
- Key/value store. Each blob belongs to one site and sits in a named store. [VERIFIED]
- `getStore()` is site-wide and shared across deploys and contexts. `getDeployStore()` is per deploy and suits atomic deploy assets. [VERIFIED]
- The default region for `getStore` is `us-east-2` and does not follow the functions region; pass `region` on each call. Allowed regions: `ap-southeast-1`, `ap-southeast-2`, `eu-central-1`, `us-east-1`, `us-east-2`. [VERIFIED]
- Limits: store name up to 64 bytes; key up to 600 bytes; object up to 5 GB; metadata up to 2 KB. [VERIFIED]
- Consistency is eventual, with updates visible within 60 seconds by default. Strong consistency is optional. [VERIFIED]
- The page gives no Blobs pricing. Verify at https://docs.netlify.com/build/data-and-storage/netlify-blobs/ and the billing docs.

## Environment variables and deploy contexts
- Contexts: Production, Deploy Previews, Branch deploys (overridable per branch), Preview server, Local development. [VERIFIED]
- Branch values apply to deploy permalinks, Deploy Previews and branch deploys for that branch; trailing `*` is a prefix match. [VERIFIED]
- Scopes (Builds, Functions, Runtime, Post processing) restrict where a variable applies. Scopes require Pro or Enterprise. [VERIFIED]
- **Precedence:** a variable in `netlify.toml` overrides the same key set in the UI, CLI or API. [VERIFIED] Keep secrets out of `netlify.toml`.
- Mark sensitive values "Contains secret values". Local development variables cannot be secret. [VERIFIED]

## Deploy previews and branch deploys

| | Deploy Preview | Branch deploy |
|---|---|---|
| Trigger | Pull or merge request against a production or branch-deploy-enabled branch; or an agent run changing site files | Push to a branch that is enabled for branch deploys |
| URL | `deploy-preview-<n>--<site>.netlify.app` | `<branch>--<site>.netlify.app` |
| Production? | No [VERIFIED] | No [VERIFIED] |
| Enable | Default on connected repos [CONTEXT] | Off by default; Developer or Owner enables in Continuous deployment settings [VERIFIED] |
| Indexing | `X-Robots-Tag: noindex` added [VERIFIED] | `noindex` on older deploys, not on latest [VERIFIED] |

For the sprint's secure test site, a branch deploy (for example `claude/...` branch, or a named `studio-test` branch) keeps production untouched. Verify the exact branch setting in the Netlify UI.

## Custom headers
- `_headers` file in the publish directory: a path line, then indented `Name: value` lines. [VERIFIED]
- `netlify.toml`: `[[headers]]` with `for = "/*"` and `[headers.values]`. [VERIFIED]
- Headers are global. They cannot be scoped to branches or contexts; a workaround is to copy a per-context `_headers` file during build. [VERIFIED]
- **Headers do not apply to responses from functions.** Set CSP, cookie and cache headers inside the function response. [VERIFIED] Custom headers page.

## Password protection (paid)
- Legacy plans: basic site password on Pro and above; restricting only non-production deploys requires Enterprise. [VERIFIED]
- Credit-based plans: Pro sets it under Project visibility, with "Production and previews" or "Previews only". Not available on Credit-based Free or Personal. [VERIFIED]
- On Free and Personal credit-based plans, the alternative is a private project. [VERIFIED]
- **Impact:** the guardrail "No paid services authorized" applies. Netlify password protection requires a Pro-tier plan. Any change needs the product owner's approval.

## Assumptions & Limitations
- Netlify streaming limit conflicts across pages: 60 s (Functions API and Configuration) against 10 s on an older Lambda-compatibility page. Treat 60 s as current; confirm with Netlify support before relying on long streams.
- Prices and plan entitlements change. Verify at https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/credit-based-pricing-plans/ before any purchase decision.
- Not verified: exact Netlify CLI commands and the `netlify.toml` `[context.*]` syntax beyond the examples shown in the branch-deploy page.
