# EnergyIQ: Synthetic Expert Team

EnergyIQ is an AI-powered energy procurement and risk management platform for electric utilities' Energy Marketing & Trading departments. This repository holds:

- **The expert team:** 35 Claude Code subagents in `.claude/agents/` (21 energy experts plus a 14-member technical development team), 31 skills in `.claude/skills/`, per-agent knowledge folders in `knowledge/`, and shared research in `docs/research/`. See [`CLAUDE.md`](CLAUDE.md) and [`docs/how-to-talk-to-your-experts.md`](docs/how-to-talk-to-your-experts.md).
- **The EnergyIQ Expert Chat:** a minimal React web app for Netlify. You can chat with any expert, or **Ask the Whole Team**, where the orchestrator coordinates the experts. It uses the agent definitions, skills and knowledge above through server-side Netlify Functions that call the Anthropic API.

## Quick start (web app)
```bash
npm install
```
```bash
npm run build
```
```bash
npm test
```
Deploy to Netlify by following **[`docs/deployment-netlify.md`](docs/deployment-netlify.md)**. You need `ANTHROPIC_API_KEY`, and optionally `APP_PASSWORD`, set as Netlify environment variables. Never put either in the repository.

Test results: [`docs/testing/web-app-test-results.md`](docs/testing/web-app-test-results.md) (web app) and [`docs/testing/`](docs/testing/) (agent tests).

> All scenario data is hypothetical. The agents support human decision-making. They do not execute trades, nominations or purchases, and modeled savings are not guaranteed.

## Gas Operations Digital Twin (prototype, awaiting approval)
A deterministic gas network simulation with an animated pipeline map, trading and scheduling desks and a 13-step gas-day timeline, at `/#/gas-ops`. Start with [`docs/digital-twin/README.md`](docs/digital-twin/README.md).
