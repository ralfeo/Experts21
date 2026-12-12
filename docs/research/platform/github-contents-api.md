# GitHub REST: Contents API, Git Data API and fine-grained tokens

- **Title:** Writing files to a single repository branch via the GitHub REST API, and token scoping
- **Date retrieved:** 2026-12-12
- **Status:** PUBLIC-VERIFIED
- **Sources (official, docs.github.com):**
  - Repository contents: https://docs.github.com/en/rest/repos/contents
  - Git trees: https://docs.github.com/en/rest/git/trees
  - Git blobs: https://docs.github.com/en/rest/git/blobs
  - Git commits: https://docs.github.com/en/rest/git/commits
  - Git refs: https://docs.github.com/en/rest/git/refs
  - Fine-grained personal access tokens: https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens

## Executive summary
The Contents API writes one file per commit and is simple. The Git Data API writes several files in one atomic commit, which suits an approved multi-file change set. Tokens should be fine-grained, limited to one repository, with Contents read/write and a short expiry. The sprint's rule stands: the agent writes to a development branch, never to `main`.

## Option A: Contents API (one file per commit)

`PUT /repos/{owner}/{repo}/contents/{path}` creates or replaces a file. [VERIFIED]

| Parameter | Required | Notes |
|---|---|---|
| `message` | Yes | Commit message |
| `content` | Yes | Base64-encoded file bytes |
| `sha` | Yes for update | Blob SHA of the file being replaced; omit to create |
| `branch` | No | Defaults to the repository default branch. Always set it explicitly to the dev branch. |
| `author`, `committer` | No | Each needs `name` and `email`; omitting either returns 422 |

- Responses: 201 created, 200 updated; 404, 409, 422 on errors. [VERIFIED]
- Deletion: `DELETE` on the same path with `message` and `sha`. [VERIFIED]
- Do not run PUT and DELETE in parallel; run them serially. [VERIFIED]
- Classic tokens need the `repo` scope, plus `workflow` to touch `.github/workflows`. [VERIFIED]

## Option B: Git Data API (atomic multi-file commit)

| Step | Endpoint | Key inputs | Result |
|---|---|---|---|
| 1. Blobs | `POST /repos/{o}/{r}/git/blobs` | `content`; `encoding` = `utf-8` (default) or `base64` | 201 with blob `sha` [VERIFIED] |
| 2. Tree | `POST /repos/{o}/{r}/git/trees` | `base_tree` (current tree SHA), `tree` entries with `path`, `mode`, `type`, `sha` (or `content`); `sha: null` deletes | 201 with new tree `sha` [VERIFIED] |
| 3. Commit | `POST /repos/{o}/{r}/git/commits` | `message`, `tree`, `parents` (array of parent commit SHAs) | 201 with commit `sha` [VERIFIED] |
| 4. Ref | `PATCH /repos/{o}/{r}/git/refs/heads/{branch}` | `sha` (new commit), `force` (default false) | 200; 409 or 422 on conflict [VERIFIED] |

- `base_tree`: without it, files not listed in `tree` are treated as deleted. [VERIFIED]
- `parents`: omitting it creates a root commit, which would break history. Always pass the current branch head. [VERIFIED]
- `force: false` (default) requires a fast-forward and protects against overwriting work. [VERIFIED]
- Tree entry `content` and `sha` cannot be used together. [VERIFIED]
- Modes: `100644` file, `100755` executable, `040000` subdirectory, `160000` submodule, `120000` symlink. [VERIFIED]

## Fine-grained personal access tokens
- Limit to specific repositories; choose the minimal repository access. [VERIFIED]
- Permission: Contents read or write; write includes read. [VERIFIED]
- Expiry: default 30 days, or `none`. Non-expiring tokens may be blocked by an organization's maximum-lifetime policy. [VERIFIED]
- Organization approval: a token stays `pending` until an organization administrator approves it; it reads only public resources while pending. Owners are auto-approved. [VERIFIED]
- Public repositories are always readable with these tokens. [VERIFIED]
- Workflow files need a separate Workflows permission on fine-grained tokens. [CONTEXT] verify at the token page above.

## Recommendation (decision support for the product owner)
1. Use a fine-grained token limited to this one repository, Contents read/write only, with a 30-day or shorter expiry. [CONTEXT]
2. Store it only as a server-side secret (Netlify environment variable marked secret). Never in code, logs or docs.
3. Use the Git Data API for multi-file changes so each wave is one reviewed commit on the dev branch.
4. Confirm that branch protection on `main` blocks direct pushes; this was not verified here. Verify in repository settings.

## Assumptions & Limitations
- Endpoint behavior verified from the REST reference pages read on 2026-12-12. GitHub changes these; re-check the URLs before implementation.
- Rate limits and secondary limits were not researched. Verify at https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api.
- Branch protection rules and required reviews were not researched. Verify at https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository.
- No credentials were used or stored in this research.
