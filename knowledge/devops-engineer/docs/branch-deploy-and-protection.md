# Branch deploys and branch protection

- **Date:** 2026-12-12
- **Status:** PUBLIC-VERIFIED (facts below); applications marked [CONTEXT]
- **Sources (official):**
  - GitHub Docs, About protected branches: https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches (retrieved 2026-12-12)

## Facts [VERIFIED]
- Protected branches can require pull request approvals and passing status checks before merging, and block force pushes by default.
- Netlify branch deploys, deploy previews, environment variables and password protection are filed in `docs/research/platform/netlify-platform.md`.

## How this applies to EnergyIQ [CONTEXT]
- Owner decision: Netlify branch deploy for `claude/youthful-darwin-omz4l6` rather than deploy previews; no production release without owner approval (`docs/digital-twin/decisions.md`).
- Secrets only in Netlify environment variables.

## Related shared research (do not duplicate)
- `docs/research/platform/netlify-platform.md`
- `docs/research/platform/github-contents-api.md`
