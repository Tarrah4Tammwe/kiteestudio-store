# Apps that also open in the browser

iPhones and iPads won't run a downloaded `.html` app. Everything we sell as `.html` can also be
opened at `kiteestudio.com/open/<slug>`, on any device: apps, invitations and website templates.
The exceptions are the stream overlays and the CodeBlock template, which need a computer.

**How a buyer gets in**
- **Shop buyers:** the order email and the thank-you page have an "Open on iPhone or iPad" button
  with the same signed token as the download. Download links, old ones included, go there by
  themselves on an iPhone or iPad (`app/api/download`); `&file=1` gives the file anyway. `/api/open` checks the order, then hands over a 60-second link to the
  ZIP in private storage. A refunded order can't fetch it. 30 fetches per order; Admin's
  "Send a fresh link" resets that.
- **Etsy buyers:** they find their product at `/open`, without a token, and choose the ZIP they bought. It's read
  on their device, never uploaded, and only runs if its SHA-256 is in `files`.

**What happens then:** `public/open-app/open.js` takes the `.html` out of the ZIP and keeps it on
the device, and `public/open-sw.js` opens it from there, with or without the internet. Once a
day it checks for a newer ZIP and has it ready for next time. What people save stays on their
device, exactly as with the download. From a Home Screen there's no Downloads list, so backups and
finished pages go through the share sheet, where "Save to Files" is.

A ZIP with several `.html` files (`pages`) gets a "Which one would you like?" screen, and each opens
at `/open/<slug>/<page>`. Every app shares one website's storage here, so two products mustn't use
the same database name: `rename` gives one of them its own (ClientFlow Tandem).

iPads and iPhones are asked to add it to the Home Screen first, because Safari can clear a
website's storage after a week away.

`/open` has its own security rules in `next.config.js` (microphone, sounds made on the device,
music players). The rest of the shop still blocks those.

## When a product's .html changes
Add the new file's SHA-256 to the front of `files` in `lib/webAppFiles.json` (Do Not Disturb: in
`lib/webApps.ts`) and keep the old ones, or Etsy buyers will be told their file isn't recognised:
`sha256sum Penny-Post.html`. Merge that before the new ZIP goes on Etsy.

## Adding a product
1. Upload the ZIP in Admin (so its `file_url` starts `storage:`).
2. Add its slug and file hash to `lib/webAppFiles.json`. The name and picture come from `PRODUCTS`.
3. Add its icons: `public/open-app/icons/<slug>-180.png` and `-512.png`.
4. Check no other product uses its database or storage names: `grep -o "indexedDB.open([^)]*"`.
5. If it loads anything from another website, allow that address in `openCsp`.
