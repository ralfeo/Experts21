# OWASP Top 10:2025 categories

- **Date:** 2026-12-12
- **Status:** PUBLIC-VERIFIED (facts below); applications marked [CONTEXT]
- **Sources (official):**
  - OWASP Top 10:2025: https://top10.owasp.org/2025/ (retrieved 2026-12-12)

## Facts [VERIFIED]
- OWASP Top 10:2025 lists A01 Broken Access Control, A02 Security Misconfiguration, A03 Software Supply Chain Failures, A04 Cryptographic Failures, A05 Injection, A06 Insecure Design, A07 Authentication Failures, A08 Software or Data Integrity Failures, A09 Security Logging and Alerting Failures, A10 Mishandling of Exceptional Conditions.

## How this applies to EnergyIQ [CONTEXT]
- Studio review checklist: A01 (admin-only routes), A03 (dependency review), A07 (password/identity), A09 (audit log of agent proposals).
- Studio threat model and controls: `docs/research/platform/agent-console-security.md` and `docs/digital-twin/studio-security-spec.md`.

## Related shared research (do not duplicate)
- `docs/research/platform/agent-console-security.md`
- `docs/research/platform/github-contents-api.md`
- `docs/research/platform/netlify-platform.md`
