---
name: product-requirements-traceability
description: "Trace EnergyIQ requirements (user, business and academic assignment) to features, documents, tests and owners; maintain the phased plan and the assignment compliance checklist. Use when planning releases, accepting work or checking that required deliverables are preserved."
---

# Product Requirements Traceability

## Matrix columns
`ID | Requirement (source) | Phase | Feature / document | Owner agent | Test or evidence | Status`
Status: Not started / In progress / Prototype / Done / Blocked (with reason).

## Sources of requirements
1. The product owner's written requests (quote them; do not paraphrase away constraints).
2. The academic assignment instructions. If they are not in the repository, mark every assignment row **"Pending: instructions not provided"** rather than guessing.
3. Standing standards in `CLAUDE.md` (citations, no proprietary data, no guaranteed savings, no real trades, verified math, no secrets).

## Acceptance
A requirement is **Done** only with evidence: a passing test, a screenshot, a document section, or a recorded demo. Prototype status means it works for the reference scenario but is not production-ready.

## Approval packages
Before any merge to production, produce: what changed, evidence, open risks, cost impact, and an explicit approval question for the product owner.

Current checklist: `docs/digital-twin/09-assignment-compliance-checklist.md`. Current plan: `docs/digital-twin/08-phased-development-plan.md`.
