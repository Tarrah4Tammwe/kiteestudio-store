# Store security runbook

What protects the store and its products, and what to check now and then.
The plain-language audit (December 2026) lives in the pull request that added this file.

## How paid files are protected
- Files are uploaded in **Admin › Products** to the private Supabase bucket `product-files`.
- A buyer's email link is `/api/download?t=…`: signed, tied to one order, valid for a year.
- Each click checks the order is paid and not refunded, counts the download (max **10** per order,
  counted atomically) and redirects to a **60-second** signed storage link. The real file location
  is never shown.
- Admin › Orders › "Give a fresh link" resets the count for a genuine customer.
- Products whose `file_url` is a plain web link (e.g. Google Drive) are flagged in Admin as
  "re-upload file (old link is not protected)".

## Admin login
- Password: `ADMIN_PASSWORD` in Vercel (recovery key) or the one set in Admin › Settings (scrypt-hashed).
- Session cookie: HMAC-signed, httpOnly, `SameSite=Strict`, 7 days. Signed with `ADMIN_SESSION_SECRET`
  if set, else `ADMIN_PASSWORD`; sessions are refused if neither is set.
- Lockout (shared by all servers): 5 wrong tries per IP and 30 in total per 15 minutes.
  "Forgot your password?" still works during a lockout.
- To sign out every device at once: change `ADMIN_SESSION_SECRET` (or `ADMIN_PASSWORD`) in Vercel and redeploy.

## Database
- The site only uses the service-role key on the server. The browser never talks to Supabase.
- Run `docs/security/supabase-check.sql` (read-only) to see table locks, bucket privacy and
  which products still use unprotected links. `supabase-lockdown.sql` applies the locks.

## Secrets in Vercel
- Keep: `ADMIN_PASSWORD`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`.
- Recommended: `DOWNLOAD_TOKEN_SECRET` and `ADMIN_SESSION_SECRET` (long random strings). Note: setting
  `DOWNLOAD_TOKEN_SECRET` for the first time invalidates download links already emailed (they are
  currently signed with `STRIPE_WEBHOOK_SECRET`); resend them from Admin if needed.
- Delete: `NEXT_PUBLIC_ADMIN_PASSWORD`. Anything starting `NEXT_PUBLIC_` can end up in the public website code.

## What can't be prevented
Once a buyer has a file, they can copy it. The goal is to make sharing awkward and traceable,
not impossible: private delivery, capped links, a licence file inside every ZIP
(`docs/security/LICENCE-TEMPLATE.txt`), and the licence terms at /terms.
