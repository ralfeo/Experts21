---
name: secure-delivery-and-change-control
description: "Security and change-control rules for EnergyIQ: server-side secrets only, authentication and role-based authorization, admin-only technical agent administration, development-branch workflow, code review and human approval before production, and no connections to real utility trading or operational systems. Use for any code, deployment, credential or access-control work."
---

# Secure Delivery and Change Control

## Secrets
- `ANTHROPIC_API_KEY`, `APP_PASSWORD` and any future keys live only in Netlify environment variables (server-side). Never in code, docs, logs, chat, screenshots or the browser bundle.
- Documentation names variables but never shows values.

## Access control (target design)
| Role | Can |
|---|---|
| Viewer (student, evaluator) | Use the simulator, desks, map and SME agents |
| Analyst | Save and share scenarios |
| Administrator | Use the Authorized Technical Agent Console, change agent configuration, approve releases |
Authorization is enforced **server-side** on every function. The browser only hides what the server already forbids. Passwords are compared as hashes with constant-time comparison (as `netlify/lib/http.ts` does today).

## Change workflow
1. Work on a development branch (never directly on `main`).
2. Build and test gates pass (`npm run build`, `npm test`, UI smoke test).
3. Code review by a second agent or person (security-engineer for auth, secrets or functions).
4. Deploy preview reviewed by the product owner.
5. **Only the product owner approves merging to `main`** (which deploys production).
6. Keep a rollback path (Netlify deploy history).

## Hard limits
- No connections to real utility trading, scheduling, SCADA, ETRM or other operational systems.
- No real trades, nominations or purchases.
- Technical agents may change code only when an authorized administrator asks, and only on a development branch.
- Public data is labeled as public; simulated data is labeled hypothetical.
