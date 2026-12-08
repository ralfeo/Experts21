---
name: agent-and-skill-authoring
description: How to create and modify EnergyIQ Claude Code subagents (.claude/agents/*.md) and skills (.claude/skills/<name>/SKILL.md), including frontmatter, model selection, knowledge folders and documentation updates. Use when adding or improving agents or skills.
---

# Agent & Skill Authoring (EnergyIQ conventions)

## New subagent checklist
1. Check `docs/expert-roster.md` for overlap. Extend an existing agent before creating a new one.
2. Create `.claude/agents/<kebab-name>.md`:
```markdown
---
name: <kebab-name>
description: <When the orchestrator should delegate to this agent. Specific triggers.>
tools: Read, Grep, Glob, Bash, WebSearch, WebFetch
model: sonnet            # opus | sonnet | haiku | inherit
color: blue
skills:
  - knowledge-base-review
  - facts-vs-assumptions-citation
  - executive-communication
  - <role skills>
---
<System prompt: identity (first name, title, personality, communication & working style), expertise,
responsibilities, deliverables, collaboration, MANDATORY knowledge review of knowledge/<name>/, guardrails.>
```
3. Create `knowledge/<kebab-name>/README.md` describing what belongs in the folder.
4. Update `docs/expert-roster.md`, `docs/agent-brains.md`, `CLAUDE.md` (team table) and the orchestrator's expert table in `multi-agent-orchestration`.
5. The EnergyIQ Expert Chat web app compiles agents at build time (`scripts/build-team-data.mjs`). Keep the identity line `You are **Name**, Title on the EnergyIQ expert team`, a valid `model:` (opus/sonnet/haiku), skills that exist, and a `CLAUDE.md` team-table row. Then run `npm run build && npm test` before pushing.

## New skill checklist
1. `.claude/skills/<kebab-name>/SKILL.md` with frontmatter `name` and `description` (what it does and when to use it).
2. Keep SKILL.md under 500 lines. Put long references in sibling files and link them.
3. Add the skill to the `skills:` list of every agent that should preload it. Update the skill matrix in the roster.

## Model selection
- **opus**: complex strategy, sophisticated finance, regulatory interpretation, risk assessment, orchestration
- **sonnet**: most specialist analysis
- **haiku**: routine retrieval, recomputation, filing

## Validation
- The frontmatter starts on line 1 with `---`. `name` is lowercase with hyphens. `description` is present.
- Run a smoke test: `claude -p "Use the <name> subagent to ..."`.
- Never put API keys or credentials in agent or skill files.
