# Example task: "Can a signed-in student approve a Studio change?"

**Bottom line:** No. Approve requires role `super_admin`, read from the student's own profile row through RLS on every request; students cannot change that row.

**Evidence:** `guard()` returns 403 for `not_super_admin` before any proposal code runs; test "an ordinary signed-in user is refused on every protected endpoint" (tests/studio.test.mts) approves with the correct password and gets 403, with zero GitHub writes.

**Owner action:** none. To grant access, run `supabase/sql/02_promote_super_admin.sql` for that email.

**Knowledge documents used:** supabase-auth-reference.md (RLS pattern), the `supabase-auth-and-rls` skill.
