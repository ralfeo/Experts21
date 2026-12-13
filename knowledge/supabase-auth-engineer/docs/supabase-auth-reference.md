# Supabase Auth and RLS reference notes (public sources)

- [VERIFIED] Row Level Security must be enabled on every table exposed through the Data API; policies use `auth.uid()` to match the signed-in user. Source: https://supabase.com/docs/guides/database/postgres/row-level-security
- [VERIFIED] The recommended pattern for user profiles is a `public.profiles` table referencing `auth.users` with a `security definer` trigger that inserts a row on sign-up. Source: https://supabase.com/docs/guides/auth/managing-user-data
- [VERIFIED] With the built-in email provider, Supabase sends at most 2 auth emails per hour; custom SMTP raises the default to 30 per hour (adjustable). Source: https://supabase.com/docs/guides/auth/rate-limits and https://supabase.com/docs/guides/auth/auth-smtp
- [VERIFIED] The built-in email service is for testing and only delivers to addresses of members of the project's organization; production use needs custom SMTP. Source: https://supabase.com/docs/guides/auth/auth-smtp
- [VERIFIED] Redirect targets for email links must match the Site URL or an entry in Authentication → URL Configuration → Redirect URLs; `**` wildcards are supported. Source: https://supabase.com/docs/guides/auth/redirect-urls
- [VERIFIED] Publishable keys (`sb_publishable_...`) are safe to expose in a browser; secret keys (`sb_secret_...`) bypass RLS and must stay server-side. Source: https://supabase.com/docs/guides/api/api-keys
- [CONTEXT] `GET /auth/v1/user` with the user's access token is the server-side way to confirm a token is valid and not signed out, without holding any secret.
