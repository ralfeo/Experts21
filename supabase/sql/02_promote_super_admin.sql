-- EnergyIQ Step 11: promote ONE account to super_admin.
-- Run in Supabase SQL Editor only AFTER that account exists and its email is confirmed.
-- Replace the email between the quotes with your own (keep the quotes). Nothing else changes.

update public.profiles
set role = 'super_admin'
where id = (select id from auth.users where lower(email) = lower('YOUR-EMAIL@example.com'));

-- Check: your email should show role = super_admin and email_confirmed = true.
select p.email, p.role, (u.email_confirmed_at is not null) as email_confirmed
from public.profiles p join auth.users u on u.id = p.id
order by p.created_at;

-- To remove administrator access later:
--   update public.profiles set role = 'user' where id = (select id from auth.users where lower(email) = lower('...'));
