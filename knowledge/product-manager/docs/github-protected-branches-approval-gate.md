# Protected branches as the owner-approval gate

- **Date:** 2026-12-12
- **Status:** PUBLIC-VERIFIED (facts below); applications marked [CONTEXT]
- **Sources (official):**
  - GitHub Docs, About protected branches: https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches (retrieved 2026-12-12)

## Facts [VERIFIED]
- A protected branch can require pull request reviews before merging, including a set number of approvals and code-owner approval.
- It can require status checks to pass, conversations to be resolved, signed commits, linear history and successful deployments before merging.
- Force pushes and deletions are blocked by default on protected branches.

## How this applies to EnergyIQ [CONTEXT]
- Traceability: the owner decision "no merge to production without approval" (see `docs/digital-twin/decisions.md`) maps to a required review on `main`; `npm test` maps to a required status check.
- Proposing branch protection is a recommendation to the owner; configuring it needs owner approval.

## Related shared research (do not duplicate)
- `docs/research/platform/github-contents-api.md`
- `docs/research/platform/netlify-platform.md`
