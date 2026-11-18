#!/usr/bin/env node
// Uploads paid product files to a PRIVATE Supabase Storage bucket and attaches
// each to its product (products.file_url = "storage:<slug>/<filename>").
// Buyers then get a signed, expiring link via /api/download — the file itself
// is never publicly reachable.
//
// Usage (dry run by default — prints what it would do):
//   NEXT_PUBLIC_SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... \
//     node scripts/upload-product-files.mjs scripts/product-files.json [--apply]
//
// Manifest: { "<product slug>": "<path to the zip/html/pdf to deliver>" }
// Bundle multiple files (app + guides) into ONE .zip per product first.
import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

const BUCKET = 'product-files';
const [manifestPath, ...flags] = process.argv.slice(2);
const apply = flags.includes('--apply');
if (!manifestPath) { console.error('Usage: node scripts/upload-product-files.mjs <manifest.json> [--apply]'); process.exit(1); }
const { NEXT_PUBLIC_SUPABASE_URL: url, SUPABASE_SERVICE_ROLE_KEY: key } = process.env;
if (!url || !key) { console.error('Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY'); process.exit(1); }

const sb = createClient(url, key);
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const base = path.dirname(path.resolve(manifestPath));

if (apply) {
  const { error } = await sb.storage.createBucket(BUCKET, { public: false });
  if (error && !/already exists/i.test(error.message)) { console.error('Bucket error:', error.message); process.exit(1); }
}

let ok = 0, failed = 0;
for (const [slug, rel] of Object.entries(manifest)) {
  if (slug.startsWith('_')) continue; // allow _comment keys
  const file = path.resolve(base, rel);
  if (!fs.existsSync(file)) { console.log(`✗ ${slug}: file not found (${rel})`); failed++; continue; }
  const { data: row } = await sb.from('products').select('id, name').eq('slug', slug).maybeSingle();
  if (!row) { console.log(`✗ ${slug}: no products row with this slug (create/sync it in Admin → Products first)`); failed++; continue; }
  const objectPath = `${slug}/${path.basename(file)}`;
  if (!apply) { console.log(`• ${slug} (${row.name}) ← ${rel}  →  storage:${objectPath}`); ok++; continue; }
  const { error: upErr } = await sb.storage.from(BUCKET).upload(objectPath, fs.readFileSync(file), { upsert: true, contentType: undefined });
  if (upErr) { console.log(`✗ ${slug}: upload failed — ${upErr.message}`); failed++; continue; }
  const { error: dbErr } = await sb.from('products').update({ file_url: `storage:${objectPath}` }).eq('id', row.id);
  if (dbErr) { console.log(`✗ ${slug}: db update failed — ${dbErr.message}`); failed++; continue; }
  console.log(`✓ ${slug} → storage:${objectPath}`); ok++;
}
console.log(`\n${apply ? 'Done' : 'Dry run'}: ${ok} ok, ${failed} problems.${apply ? '' : ' Re-run with --apply to upload.'}`);
process.exit(failed ? 1 : 0);
