# Apps that also open in the browser

iPhones and iPads won't run a downloaded `.html` app. Apps listed in `lib/webApps.ts` can
also be opened at `kiteestudio.com/open/<slug>`, on any device.

**How a buyer gets in**
- **Shop buyers:** the order email has an "Open it in your browser" link with the same signed
  token as the download. `/api/open` checks the order, then hands over a 60-second link to the
  ZIP in private storage. A refunded order can't fetch it. 30 fetches per order; Admin's
  "Send a fresh link" resets that.
- **Etsy buyers:** they open the page without a token and choose the ZIP they bought. It's read
  on their device, never uploaded, and only runs if its SHA-256 is in `files`.

**What happens then:** `public/open-app/open.js` takes the `.html` out of the ZIP and keeps it on
the device, and `public/open-sw.js` opens it from there, with or without the internet. Once a
day it checks for a newer ZIP and has it ready for next time. What people save stays on their
device, exactly as with the download.

iPads and iPhones are asked to add it to the Home Screen first, because Safari can clear a
website's storage after a week away.

`/open` has its own security rules in `next.config.js` (microphone, sounds made on the device,
music players). The rest of the shop still blocks those.

## When an app's .html changes
Add the new file's SHA-256 to the top of `files` and keep the old ones, or Etsy buyers will be
told their file isn't recognised: `sha256sum Do-Not-Disturb.html`. Merge that before the new ZIP
goes on Etsy.

## Adding another app
1. The ZIP must hold exactly one `.html`, uploaded in Admin (so its `file_url` starts `storage:`).
2. Add it to `lib/webApps.ts`.
3. Add `public/open-app/<slug>/`: `front.jpg`, `180.png`, `192.png`, `512.png`, `head.woff2`, `body.woff2`.
4. If it loads anything from another website, allow that address in `openCsp`.
