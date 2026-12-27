/*
# Fix demo auth user: fill NULL token columns with empty strings

1. Background
- The demo user row in `auth.users` (email: demo@fieldcore.example) was created by a
  seed migration using a direct SQL INSERT. The Supabase Auth server (GoTrue) requires
  several token columns to be a string or empty string (''), never NULL.
- The seed left `confirmation_token`, `recovery_token`, `email_change_token_new`,
  `email_change`, `phone` and `phone_confirmed_at` as NULL, so every sign-in attempt
  for this user failed with HTTP 500 "Database error querying schema".

2. Modified tables
- `auth.users`: only the existing demo user row (matched by email). NULL values in the
  token/phone columns below are replaced with empty strings ('') / NULL-safe defaults,
  exactly as the Auth server itself would have written them at signup.
  - confirmation_token = ''
  - recovery_token = ''
  - email_change_token_new = ''
  - email_change = ''
  - phone = ''
  - No other rows and no other columns are touched.

3. Security changes
- None. No RLS, policies or grants are affected. This is a data repair on the single
  seeded demo row only.

4. Important notes
- Per Supabase's own troubleshooting guidance, Auth accounts must be created through
  the Auth API (or Admin API), not direct SQL inserts. The related seed migration is
  retained for history, but future demo users must be created via the Auth API.
- `phone_confirmed_at` is a timestamp column; leaving it NULL is what the Auth server
  expects for a user without a confirmed phone, so it is intentionally not modified.
*/

UPDATE auth.users
SET confirmation_token = '',
    recovery_token = '',
    email_change_token_new = '',
    email_change = '',
    phone = ''
WHERE email = 'demo@fieldcore.example'
  AND (confirmation_token IS NULL
    OR recovery_token IS NULL
    OR email_change_token_new IS NULL
    OR email_change IS NULL
    OR phone IS NULL);