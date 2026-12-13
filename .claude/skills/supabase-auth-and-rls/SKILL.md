---
name: supabase-auth-and-rls
description: "EnergyIQ rules for Supabase email/password authentication, the profiles table, the user and super_admin roles, Row Level Security and server-side authorization of protected endpoints. Use when changing sign-up, sign-in, confirmation, password recovery, roles, RLS, SQL migrations or Studio access."
---

# Supabase Authentication and Row Level Security (EnergyIQ)

## What is public and what is protected
| Public, no account | Protected (role `super_admin` only) |
|---|---|
| Intro, Power Challenge, landing page, Operations Center, Expert Chat (with usage limits), AI Workforce, How it works, Resources, Account page | Technical Development Studio: technical agent conversations, change proposals, approve/reject, audit log, roster |

An ordinary account (`user`) has exactly the same access as a visitor. Accounts exist so the owner can be identified.

## Keys and configuration
- Netlify variables: `SUPABASE_URL` (https://<ref>.supabase.co, no path) and `SUPABASE_PUBLISHABLE_KEY` (`sb_publishable_...`). Both are public by design; the browser reads them from `GET /api/auth/config`.
- No Supabase secret (service-role) key is used. Verification uses the user's own token.
- Missing or malformed values: the Studio answers 503 and the Account page says accounts are unavailable (fail closed). A secret key placed in the publishable variable is refused.

## Server-side check on every protected request
1. Read `Authorization: Bearer <access token>`; nothing else (no cookie, no password, no header role) is accepted.
2. `GET {SUPABASE_URL}/auth/v1/user` with the token: Supabase rejects forged, expired and signed-out tokens. Require a confirmed email and a non-anonymous user.
3. `GET {SUPABASE_URL}/rest/v1/profiles?select=role&id=eq.<uid>` with the same token. RLS returns only the caller's own row.
4. Require `role = 'super_admin'`: 401 for no/invalid token, 403 for a signed-in non-admin.
5. Approve additionally re-checks the account password with Supabase (step-up) under the IP and global lockout counters.
Code: `netlify/lib/supabase-auth.ts`, `netlify/lib/studio/auth.ts`, `netlify/lib/studio/guard.ts`.

## Database rules (`supabase/sql/01_profiles_roles_rls.sql`)
- `public.profiles(id uuid PK → auth.users, email, role default 'user' check in ('user','super_admin'))`.
- RLS on. One policy: authenticated users may SELECT their own row. No INSERT/UPDATE/DELETE policy, no write grants for `anon`/`authenticated`.
- A `security definer` trigger on `auth.users` creates the profile (`set search_path = ''`).
- A trigger refuses role or id changes from the API roles (defense in depth).
- Promotion only in the SQL editor (`02_promote_super_admin.sql`).

## Email flows
- Flow: implicit. Links return to the site root with `#access_token=…&type=signup|recovery`; the app routes those to `#/account`.
- Supabase **Redirect URLs** must include `https://energyiq-gasops.netlify.app/**`.
- The built-in email service sends at most 2 emails per hour and only to members of the Supabase organization. For other people to register, configure custom SMTP (Authentication → Emails → SMTP).

## Tests
- `tests/studio.test.mts` case 2 and `tests/auth.test.mts`, with a fake Supabase: super_admin allowed; ordinary user 403 everywhere (including approve with the right password); visitor, forged, revoked, unconfirmed and profile-less tokens 401; Supabase down fails closed; retired password gate ignored; promotion and demotion take effect on the next request.
- Live check: sign in a throwaway confirmed test user and confirm that updating its own `role` through the REST API is refused.
