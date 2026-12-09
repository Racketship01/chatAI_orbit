# Orbit accounts

`/sign-in` offers Google OAuth and password registration/login. Add `/auth/google`
as the exact callback path in Google Cloud. Use HTTPS in production. Set a
random `NUXT_APP_SECRET` (at least 32 characters) and the server-only Google
credentials listed in `.env.example`.

Google identity is keyed by Google's subject, not by email. Password accounts
are separate, even with the same email. There is no automatic account linking,
password reset, or email verification. Passwords use Nuxt Auth Utils' scrypt
helpers. The account ID stays in the secure part of the session.

Use a rotated PostgreSQL connection string for `DATABASE_URL` (native postgres
URL for the pg adapter); reserve `DIRECT_URL` for migration tooling. Generate
the client with `pnpm prisma generate`. Review the migration and test against
a disposable database before separately authorizing deployment.
