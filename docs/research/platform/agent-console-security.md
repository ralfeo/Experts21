# Agent Administration Console: OWASP-based security controls

- **Title:** Security guidance for an owner-only console where agents propose code changes
- **Date retrieved:** 2026-12-12
- **Status:** PUBLIC-VERIFIED
- **Sources (official, OWASP):**
  - Session Management Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html
  - Authentication Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html
  - Content Security Policy Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html
  - Authorization Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
  - Logging Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html
  - OWASP Top 10 for LLM Applications 2025: https://genai.owasp.org/llm-top-10/
  - LLM01:2025 Prompt Injection: https://genai.owasp.org/llmrisk/llm01-prompt-injection/

## Executive summary
The console can change code, so a single compromised session could alter the product. Controls must make three things hard: stealing a session, forging a request, and getting an agent's proposal applied without human approval. Every proposed change passes a human review and a separate approval step on a development branch. Nothing merges to production.

## Threat-to-control map

| Threat | OWASP area | Control |
|---|---|---|
| Session theft by script | Session cookies | `HttpOnly` cookie, mandatory [VERIFIED] |
| Session sent over HTTP | Session cookies | `Secure` attribute [VERIFIED] |
| Cross-site request forgery | Session cookies | `SameSite=Strict` (preferred) or `Lax`; use CSRF tokens too [VERIFIED] |
| Session guessing | Session IDs | At least 64 bits of entropy from a CSPRNG; 128 bits advised [VERIFIED] |
| Session fixation | Session management | Regenerate the ID on login and every privilege change [VERIFIED] |
| Password guessing | Authentication | MFA; failed-login caps per account; lockout with backoff; generic errors [VERIFIED] |
| Abuse of admin functions | Authorization | Deny by default; least privilege; server-side check on every request [VERIFIED] |
| XSS from agent output | CSP | Nonce or hash `script-src`; no `unsafe-inline`; `object-src 'none'` [VERIFIED] |
| Clickjacking | CSP | `frame-ancestors 'none'` [VERIFIED] |
| Prompt injection via repository files or web content | LLM01 | Segregate untrusted content; constrain behavior; human approval [VERIFIED] |
| Agent over-reach | LLM06 Excessive Agency | Least privilege; code-side tools with scoped tokens; approval gate [VERIFIED] |
| Output used unsafely | LLM05 Improper Output Handling | Validate output format with deterministic code before any write [VERIFIED] |
| Secret leakage | LLM02 (title only verified), Logging | No secrets in prompts, logs or responses [VERIFIED] Logging; LLM02 practice [CONTEXT] |

## Authentication and sessions
- Owner login over TLS only. Use MFA wherever practical; it is the strongest defense against password attacks. [VERIFIED]
- Login, reset and registration return the same generic message. Keep timing and status codes consistent. [VERIFIED]
- Cap failed attempts per account, not per IP. Let locked users still reach password recovery. CAPTCHA is only a supplementary layer. [VERIFIED]
- Passwords: minimum 15 characters without MFA or 8 with MFA (NIST, cited by OWASP); allow at least 64; screen breached passwords. [VERIFIED]
- Idle timeout: OWASP gives 2 to 5 minutes for high-value applications and 15 to 30 minutes for low-risk. Absolute timeout: NIST AAL2 maximum 24 hours overall, 1 hour inactivity. [VERIFIED]
- Re-authenticate before sensitive changes such as approving a code change; rotate the session afterwards. [VERIFIED]
- Logout must invalidate the server-side session, not only delete the cookie. [VERIFIED]

Example cookie (illustrative [HYPOTHETICAL] name and value):
`Set-Cookie: __Host-SessionID=<random>; Secure; HttpOnly; SameSite=Strict; Path=/`
The `__Host-` prefix requires `Secure`, no `Domain`, and `Path=/`. [VERIFIED]

## Content Security Policy
Illustrative policy [HYPOTHETICAL], to be tested in report-only mode first:
`default-src 'none'; script-src 'self' 'nonce-<per-response>' 'strict-dynamic'; style-src 'self'; connect-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'`
- Nonces need a server-side template; hashes break on any byte change. [VERIFIED]
- Use `Content-Security-Policy-Report-Only` first, then enforce. Pair with `report-to`. [VERIFIED]
- **Netlify caveat:** headers in `_headers` or `netlify.toml` do not apply to responses from functions. The console's function responses must set their own CSP, cookie and cache headers. [VERIFIED] Netlify headers page.

## Authorization
- Deny by default; grant the owner role only; check authorization on the server for every request, including internal calls. [VERIFIED]
- Hiding a button is not access control. [VERIFIED]
- Technical agents get read-only tools by default. Writes go through a server function that creates a branch and a pull request for human review. [CONTEXT]

## Prompt injection and agent control
- Treat repository files, issues and web pages as untrusted. Label them as data in prompts. [VERIFIED] LLM01.
- Give the model no direct write access. Run privileged actions in application code with the app's own scoped token. [VERIFIED] LLM01.
- Require a human decision before any proposed change is applied. [VERIFIED] LLM01 human approval.
- Validate the agent's output format with deterministic code before it reaches a file write. [VERIFIED] LLM01.
- Log proposals and approvals. Keep a record of which model and prompt produced each change. [CONTEXT]

## Logging and monitoring
- Log authentication successes and failures, authorization failures, session failures, and higher-risk admin actions. [VERIFIED]
- Never log passwords, session IDs (hash them if tracking is needed), tokens or keys. [VERIFIED]
- Prevent log injection: structured JSON, strip CR/LF, limit size. Protect integrity: tamper detection, restricted read access. [VERIFIED]
- Alert when logging stops. [VERIFIED]

## Rate limiting
- OWASP covers failed-login limits and lockout but does not give request-rate numbers. [VERIFIED] Authentication cheat sheet.
- Recommended starting point [CONTEXT]: a small cap on login attempts per account per window, and a per-session cap on agent requests. Choose numbers during testing; no figure is sourced here.

## Assumptions & Limitations
- Controls reflect OWASP pages read on 2026-12-12. Check for updates at the URLs above.
- The OWASP LLM Top 10 list was verified at the 2025 edition; the summary lines for LLM02, LLM05 and LLM06 use the list titles only.
- This is a research summary, not a threat model. The security-engineer's Studio threat model (docs/digital-twin/studio-security-spec.md) governs the design.
- No pen test or code review was performed.
