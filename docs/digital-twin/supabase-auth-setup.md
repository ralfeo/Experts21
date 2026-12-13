# Supabase authentication setup (assignment Step 11)

Owner: product owner. Built by `supabase-auth-engineer` (Imani). Decision D-007.

## What it does
- **Optional accounts** at `#/account`: create an account (email + password), confirm by email, sign in, sign out, reset a forgotten password.
- **Roles** in `public.profiles`: every account is `user`; only the owner can make an account `super_admin` (SQL editor).
- **Studio** (technical agent conversations, change proposals, approve/reject, audit log): `super_admin` only. Every request is verified with Supabase on the server. The former Studio password is retired and is not accepted anywhere.
- **Public, no account needed:** intro, Power Challenge, landing page, Operations Center, Expert Chat (existing usage limits), AI Workforce, How it works, Resources.
- **Keys:** only `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`. No Supabase secret key is used.
- **Not included:** Google sign-in (deferred).

## Owner steps (in order)
1. **Netlify → energyiq-gasops → Site configuration → Environment variables → `SUPABASE_URL`**. Set the Production value to the Project URL from Supabase (**Project Settings → Data API**, or the **Connect** button), for example `https://abcdefghijklmnop.supabase.co`, with no trailing path.
2. **Supabase → Authentication → URL Configuration.** Keep the Site URL `https://energyiq-gasops.netlify.app`. Under **Redirect URLs** add `https://energyiq-gasops.netlify.app/**`.
3. **Supabase → SQL Editor → New query.** Paste `supabase/sql/01_profiles_roles_rls.sql` and Run. The result row should read `rls_enabled = true`, `policy_count = 1`.
4. **Test account for automated checks (optional, recommended).** In **Authentication → Users → Add user → Create new user**, create the throwaway email and password the engineer gives you, and tick **Auto Confirm User**. It stays an ordinary `user`.
5. **Deploy** (the engineer does this once steps 1 to 3 are done and the pre-flight checks pass).
6. **Create your own account** on the live site at `#/account` → Create an account, then open the confirmation email.
7. **Promote your account.** In the SQL Editor run `supabase/sql/02_promote_super_admin.sql` with your email. The result should show `super_admin` and `email_confirmed = true`.
8. **Check:** sign in at `#/studio`, then test **Forgot password?** at `#/account`.

## Email delivery
- The built-in Supabase email service sends **at most 2 emails per hour** and only to **members of your Supabase organization**. Your own email works, but plan around the limit: a sign-up confirmation and one password reset use both emails for that hour.
- For classmates to register, set up custom SMTP (**Authentication → Emails → SMTP Settings**) with a free-tier email provider. This is optional: nobody needs an account to use EnergyIQ.
- The default email templates work as they are (they use `{{ .ConfirmationURL }}`).

## How the server decides
`netlify/lib/supabase-auth.ts`:
1. Bearer access token → `GET /auth/v1/user` (Supabase rejects forged, expired or signed-out tokens; the email must be confirmed).
2. `GET /rest/v1/profiles?select=role&id=eq.<uid>` with the same token (RLS: the caller's own row only).
3. The role must be `super_admin` (401 visitor, 403 ordinary user). Approve also re-checks the account password, with lockout.

## Rollback
Re-publish the previous Netlify deploy (commit fcf5d5e, the last password-gated version) from **Deploys**. No database change is needed to roll back.
