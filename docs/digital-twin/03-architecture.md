# 3. Revised Architecture

## Principles
1. **One centralized simulation state.** Map, flow animation, desks, timeline, finance, IQ and AI agents all read the same state.
2. **Deterministic engine, separate from UI and AI.** Numbers come from pure, unit-tested functions. AI agents explain them; they do not compute them.
3. **Secrets stay server-side.** The browser never holds an API key.
4. **Hypothetical vs public is visible everywhere** (badges, source lines, labels in agent context).
5. **No connection to real utility trading or operational systems.**
6. **Production is protected:** develop on a branch, approve in a preview, then merge.

## Current (prototype) architecture
```
Browser (React 19 + TypeScript, Vite)
├── #/            Expert Chat (existing, unchanged behavior)
└── #/gas-ops     Gas Operations prototype (lazy-loaded chunk)
     ├── useState<SimState>  ← single source of truth
     ├── web/src/sim/engine.ts   pure actions: purchase, nominate, confirmSchedules,
     │                           applyConstraint, closeGasDay; evaluateRoute; summarize
     ├── Map (SVG + d3-geo, us-atlas boundaries) ── reads state, renders flow particles
     ├── Trading desk / Scheduling desk / Segment / Results / Assumptions ── dispatch engine actions
     ├── Timeline + clock + guided autoplay ── runs constraintScenario() actions
     └── "Ask an expert" ── sends simContext(state) + question ──┐
                                                                 ▼
Netlify Functions (server)                                 /api/step-stream or step-background
├── netlify/lib/team.ts   builds the agent's system prompt from .claude/agents, skills, knowledge
├── netlify/lib/engine.ts calls the Claude API (key from env); calculate tool for arithmetic
└── netlify/lib/http.ts   APP_PASSWORD check (sha256 + timingSafeEqual)
```

## Target architecture (after approval)
| Layer | Choice | Notes |
|---|---|---|
| App shell | React + TypeScript + Vite, client routing (React Router or keep hash routes) | Pages: Landing, Gas Operations Map, Trading Desk, Scheduling Desk, Gas Day Simulator, AI Workforce, Daily Performance, About & Resources, Technical Agent Console (admin) |
| State | Engine `SimState` held in a small store (Zustand or `useReducer` + context), with an append-only **event log** for replay | Replay = re-run the event log from the initial state (deterministic) |
| Simulation | `web/src/sim/` pure TypeScript, also importable server-side | Same code validates actions on the server when scenarios are saved/shared |
| Map | MapLibre GL JS + deck.gl (PathLayer/TripsLayer) for GIS; SVG/React Flow for operational view | Base map from self-hosted PMTiles or a free-tier provider (see doc 10) |
| Motion / avatars | CSS + Motion for UI; Rive or SVG for avatars and IQ orb; Three.js/R3F only for an optional 3D landing scene | All respect reduced motion |
| AI | Existing Netlify Functions + Claude API; agents receive `simContext(state)`; future tool: `run_scenario` calling the engine server-side | No AI arithmetic in results |
| Auth | Netlify Identity or an OIDC provider; roles viewer / analyst / admin enforced in functions | Admin-only: Technical Agent Console, agent config, approvals |
| Persistence | Netlify Blobs for saved scenarios and audit log; a managed Postgres only if querying needs grow | No personal or utility data |
| Public data | Server-side proxies with caching for EIA API and NOAA/NWS | Labeled "live public data" with timestamp |
| Delivery | Branch deploys / deploy previews; `main` = production after approval | CI: build, unit tests, UI smoke tests |

## Key decisions (ADRs, short form)
| ADR | Decision | Why |
|---|---|---|
| 001 | Engine is framework-free TypeScript with `.ts` imports | Runs in browser, Node tests and Netlify Functions unchanged |
| 002 | Money in integer ten-thousandths of a dollar | Exact cents; no floating-point drift in published numbers |
| 003 | Prototype map uses d3-geo + SVG, no tile service | No API keys or costs; good enough for 7 segments; easy hit-testing and accessibility |
| 004 | Gas Ops page is lazy-loaded | Expert Chat bundle unchanged for existing users |
| 005 | Agents get state as text context now, tools later | Ships today with the existing functions; tool-calling to the engine is Phase 3 |
| 006 | Technical agents visible in the chat sidebar as an advisory group; administration is admin-only | Teaching value; admin console gated in Phase 4 (open question for approval) |
