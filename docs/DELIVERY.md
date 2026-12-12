# Product delivery runbook

**How it works now:** purchase → Stripe webhook creates the order → email contains a
signed link `/api/download?t=…` (valid 1 year, max 25 downloads) → the route looks up the
product's `file_url` and redirects to a 2-minute signed URL from a **private** Supabase
Storage bucket (`product-files`). The real file location is never exposed.

`products.file_url` accepts `storage:<slug>/<file>` (preferred) or a plain `https://` URL (legacy).
If a product has no file yet, the buyer still gets an "order confirmed, file on its way" email
and a `ORDER … has no file_url` line is logged in Vercel.

## One-time setup
1. Vercel env vars: `DOWNLOAD_TOKEN_SECRET` (any long random string; falls back to `STRIPE_WEBHOOK_SECRET`).
2. Download the files listed in `scripts/product-files.json` from the Drive folder into `scripts/files/`.
3. Dry run, then upload:
   ```bash
   export NEXT_PUBLIC_SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=...
   node scripts/upload-product-files.mjs scripts/product-files.json
   node scripts/upload-product-files.mjs scripts/product-files.json --apply
   ```
4. Make a £0.50-test purchase (or a 100% discount code) and confirm the email link downloads the file.

## Not yet deliverable (no matching file in Drive)
- Website templates (life-coach, freelancer, author, author-premium, podcast, shop, personal-trainer ×2, speaker bundle): template folders in Drive are empty.
- gym-tracker: folder has no deliverable.
- Needs bundling into one zip first: `clientflow-tracker` (Clientflow.html + Setup-Guide.pdf), `heat-wave-survival-trilogy` (the three Heat kits).
- Ambiguous: `audhd-week-reset-system` has v1.0, v2.0 zips and a loose .html — confirm which is current.
- Everything else in `lib/products.ts` (coming-soon) has no file in Drive.
