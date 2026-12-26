// Runs in two places: the front door (app/open/[slug]/route.ts), where it
// fetches the app and keeps it, and inside a kept app, which loads it once a
// day to check for a newer version to have ready for next time.
(() => {
  const STORE = 'kitee-open', app = window.OPEN, inside = !!(app && app.inside);
  if (!app) return;
  const path = '/open/' + app.slug, K = 'kitee-open-' + app.slug;
  const get = k => { try { return localStorage.getItem(K + k) || ''; } catch { return ''; } };
  const set = (k, v) => { try { localStorage.setItem(K + k, v); } catch { /* private window */ } };
  const params = new URLSearchParams(location.search);
  const token = /^[\w-]+\.[\w-]+$/.test(params.get('t') || '') ? params.get('t') : get('-t');
  const attr = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  async function ask(check) {
    const r = await fetch(`/api/open?slug=${app.slug}&t=${encodeURIComponent(token)}${check ? '&check=1' : ''}`);
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(j.error || ''), { said: j.error, status: r.status });
    return j;
  }
  async function bring(url, progress) {
    const r = await fetch(url);
    if (!r.ok) throw new Error('file ' + r.status);
    const total = +r.headers.get('content-length') || 0;
    if (!r.body || !progress) return new Uint8Array(await r.arrayBuffer());
    const parts = [], reader = r.body.getReader(); let n = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      parts.push(value); n += value.length;
      if (total) progress(n / total);
    }
    const all = new Uint8Array(n); let at = 0;
    for (const p of parts) { all.set(p, at); at += p.length; }
    return all;
  }
  // The .html files inside the ZIP, or the .html itself: [{ file, bytes }].
  function pagesIn(bytes, name) {
    if (bytes[0] !== 0x50 || bytes[1] !== 0x4b) return [{ file: name || '', bytes }];
    const found = fflate.unzipSync(bytes, { filter: f => /\.html?$/i.test(f.name) && !/(^|\/)(\._|__MACOSX)/.test(f.name) });
    return Object.keys(found).map(n => ({ file: n.split('/').pop(), bytes: found[n] }));
  }

  // Goes into every kept page and runs before anything else in it, so it has
  // to stand alone: it's written out as text. It takes itself out of the page,
  // because some products save a copy of the page as the finished website.
  function atHome(o) {
    const here = document.currentScript; if (here) here.remove();
    // The buyer's own link would otherwise sit in the address, easy to copy by accident.
    const t = new URLSearchParams(location.search).get('t');
    if (t) { try { localStorage.setItem(o.key + '-t', t); } catch (e) { /* private window */ } history.replaceState(null, '', location.pathname); }
    if (o.app.rename) { const open = indexedDB.open; IDBFactory.prototype.open = function (n, ...v) { return open.call(this, o.app.rename[n] || n, ...v); }; }
    // On an iPhone or iPad Home Screen there's no Downloads list, so a backup or
    // a finished page goes through the share sheet, where "Save to Files" is.
    if (navigator.standalone && navigator.canShare) {
      const made = new Map(), make = URL.createObjectURL;
      URL.createObjectURL = function (b) { const u = make.call(URL, b); if (b instanceof Blob) { made.set(u, b); if (made.size > 30) made.delete(made.keys().next().value); } return u; };
      const blobOf = u => {
        if (made.has(u)) return made.get(u);
        const m = /^data:([^;,]*)([^,]*),([\s\S]*)$/.exec(u); if (!m) return null;
        const s = /base64/.test(m[2]) ? atob(m[3]) : unescape(m[3]), a = new Uint8Array(s.length);
        for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i);
        return new Blob([a], { type: m[1] || 'text/plain' });
      };
      const press = HTMLAnchorElement.prototype.click;
      const share = a => {
        if (!a.hasAttribute('download')) return false;
        const b = blobOf(a.href); if (!b) return false;
        const f = new File([b], a.download || 'file', { type: b.type || 'application/octet-stream' });
        if (!navigator.canShare({ files: [f] })) return false;
        navigator.share({ files: [f] }).catch(e => { if (e.name !== 'AbortError') press.call(a); });
        return true;
      };
      HTMLAnchorElement.prototype.click = function () { if (!share(this)) press.call(this); };
      addEventListener('click', e => { const a = e.isTrusted && e.target.closest && e.target.closest('a[download]'); if (a && share(a)) e.preventDefault(); }, true);
    }
    // Once a day, see whether there's a newer version to have ready for next time.
    setTimeout(() => {
      let seen = 0; try { if (!localStorage.getItem(o.key + '-t')) return; seen = +localStorage.getItem(o.key + '-seen'); } catch (e) { return; }
      if (!navigator.onLine || Date.now() - seen < 864e5) return;
      window.OPEN = o.app;
      const add = (src, next) => { const s = document.createElement('script'); s.src = src; s.onload = () => { s.remove(); if (next) next(); }; s.onerror = () => s.remove(); document.head.appendChild(s); };
      add('/open-app/fflate.js', () => add('/open-app/open.js'));
    }, 30000);
  }
  const slugOf = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  async function keep(pages, version) {
    // The app gets the same safety rules as this page (next.config.js).
    const door = await fetch(path + '?again=1'), headers = new Headers({ 'Content-Type': 'text/html; charset=utf-8' });
    for (const h of ['content-security-policy', 'permissions-policy', 'referrer-policy', 'x-content-type-options', 'x-frame-options']) {
      const v = door.headers.get(h); if (v) headers.set(h, v);
    }
    const run = `<script>(${atHome})(${JSON.stringify({ key: K, app: { slug: app.slug, name: app.name, files: app.files, pages: app.pages, rename: app.rename, editor: app.editor, icon: app.icon, inside: true } }).replace(/</g, '\\u003c')})</script>`;
    const links = `<link rel="manifest" href="${path}/manifest${token ? '?t=' + attr(token) : ''}"><link rel="icon" href="${app.icon}"><link rel="apple-touch-icon" href="${app.icon}"><meta name="apple-mobile-web-app-title" content="${attr(app.name)}">`;
    const ready = pages.map(p => {
      const html = new TextDecoder().decode(p.bytes), at = html.search(/<head(\s[^>]*)?>/i);
      if (at < 0) throw new Error('not a page');
      const cut = at + html.slice(at).indexOf('>') + 1, name = (app.pages || {})[p.file] || p.file.replace(/\.html?$/i, '').replace(/[-_]+/g, ' ');
      return { name, html: html.slice(0, cut) + (app.editor ? '' : links) + run + html.slice(cut) };
    });
    const order = Object.values(app.pages || {}), rank = p => { const i = order.indexOf(p.name); return i < 0 ? 99 : i; };
    ready.sort((a, b) => rank(a) - rank(b));
    const store = await caches.open(STORE), put = (at, html) => store.put(at, new Response(html, { headers }));
    if (ready.length === 1) await put(path, ready[0].html);
    else {
      for (const p of ready) await put(path + '/' + slugOf(p.name), p.html);
      const door = new DOMParser().parseFromString(await (await fetch(path + '?again=1')).text(), 'text/html');
      const style = door.querySelector('style').outerHTML, pic = door.querySelector('.pic').outerHTML;
      await put(path, `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>${attr(app.name)}</title>${links}${run}${style}</head><body>${pic}<main><h1>${attr(app.name)}</h1><p>Which one would you like?</p><div class="stack">${ready.map(p => `<a class="btn" href="${path}/${slugOf(p.name)}">${attr(p.name)}</a>`).join('')}</div><p class="small">To come back here, swipe from the left edge of the screen or press back.</p></main></body></html>`);
    }
    set('-v', version); if (token) set('-t', token);
  }

  if (inside) {
    (async () => {
      try {
        const { version } = await ask(true);
        if (version !== get('-v')) { const got = await ask(); const pages = pagesIn(await bring(got.url)); if (pages.length) await keep(pages, got.version); }
        set('-seen', String(Date.now()));
      } catch { /* try again another day */ }
      delete window.OPEN;
    })();
    return;
  }

  const m = document.getElementById('m');
  const show = html => { m.innerHTML = html; const h = m.querySelector('h1'); h.tabIndex = -1; h.focus({ preventScroll: true }); };
  const on = (id, f) => { const b = document.getElementById(id); if (b) b.onclick = f; };
  const apple = /iPad|iPhone|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1);
  const home = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  const HELP = '<p class="small">Still stuck? <a href="/contact">Message us</a> and we’ll sort it out.</p>';

  const working = () => show(`<h1>${app.name}</h1><p id="s">${app.line}…</p><progress id="b" max="1" aria-label="Loading"></progress><p class="small" style="margin-top:16px">It only needs to do this once. After that it opens without the internet.</p>`);
  const bar = x => { const b = document.getElementById('b'); if (b) b.value = x; };

  async function finish(pages, version) {
    const reg = await navigator.serviceWorker.register('/open-sw.js', { scope: '/open/' });
    await keep(pages, version);
    const w = reg.active || reg.installing || reg.waiting;
    if (w && w.state !== 'activated') await new Promise(r => { w.addEventListener('statechange', () => w.state === 'activated' && r()); setTimeout(r, 4000); });
    try { if (navigator.storage && navigator.storage.persist) await Promise.race([navigator.storage.persist(), new Promise(r => setTimeout(r, 1500))]); } catch { /* optional */ }
    location.replace(path);
  }
  const canKeep = () => 'serviceWorker' in navigator && 'caches' in window;
  const cannot = () => show(`<h1>Try another window</h1><p>This browser window won’t let us keep the app on your device. If it’s a private window, or it opened inside another app, open this link in ${apple ? 'Safari' : 'Chrome'} instead.</p>${HELP}`);

  async function fromLink() {
    if (!canKeep()) return cannot();
    working();
    try {
      const got = await ask();
      const pages = pagesIn(await bring(got.url, bar));
      if (!pages.length) throw new Error('no page in the file');
      await finish(pages, got.version);
    } catch (e) {
      const off = !navigator.onLine;
      show(`<h1>${off ? 'You’re offline' : 'That didn’t open'}</h1><p>${off ? 'The first time needs the internet. After that, it doesn’t.' : e.said ? attr(e.said) : 'Something got in the way while we were fetching it.'}</p>${e.status >= 400 && e.status < 500 ? '' : '<button class="btn" id="r">Try again</button>'}${off ? '' : `<button class="${e.status >= 400 && e.status < 500 ? 'btn' : 'link'}" id="f">Use the file you downloaded instead</button><div style="height:18px"></div>${HELP}`}`);
      on('r', fromLink); on('f', () => pick());
    }
  }

  function pick(note) {
    if (!canKeep()) return cannot();
    show(`<h1>${app.name}</h1><p>${note || 'Choose the file you bought, and it’ll open here. The ZIP is fine as it is.'}</p><button class="btn" id="c">Choose the file</button><input type="file" id="i" accept=".zip,.html,.htm,application/zip,text/html" hidden><p class="small" style="margin-top:18px">Your file stays on your device. Nothing is uploaded.</p><p class="small">Bought it from kiteestudio.com? The link in your email opens it without the file.</p><p class="small">Not got it yet? <a href="/products/${app.slug}">Have a look round</a>.</p>`);
    const i = document.getElementById('i');
    on('c', () => i.click());
    i.onchange = async () => {
      const f = i.files[0]; if (!f) return;
      working();
      try {
        // Only our own files may run on our address.
        const pages = [], sums = [];
        for (const p of pagesIn(new Uint8Array(await f.arrayBuffer()), f.name)) {
          const sum = [...new Uint8Array(await crypto.subtle.digest('SHA-256', p.bytes))].map(b => b.toString(16).padStart(2, '0')).join('');
          if (app.files.includes(sum)) { pages.push(p); sums.push(sum); }
        }
        if (!pages.length) return pick(`That isn’t a ${app.name} file we recognise. Choose the ZIP you downloaded when you bought it. If yours is an older copy, download it again from where you bought it.`);
        await finish(pages, sums.join(' '));
      } catch { pick('We couldn’t read that file. Download it again from where you bought it, then try once more.'); }
    };
  }

  const start = () => (token ? fromLink() : pick());

  // Safari clears what a website has saved after a week away. An app on the
  // Home Screen keeps its things, but starts with its own empty storage, so
  // this has to come before they settle in.
  if (apple && !home) {
    show(`<h1>Put it on your Home Screen first</h1><p>Safari can clear a website’s things if you stay away for a week. From the Home Screen, ${app.name} keeps yours.</p><ol><li>Tap Share <svg class="share" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 10H5v11h14V10h-3M12 15V3M8 7l4-4 4 4"/></svg> in Safari. If you can’t see it, tap the three dots first.</li><li>Choose <b>Add to Home Screen</b>, then <b>Add</b>.</li><li>Open ${app.name} from your Home Screen.</li></ol><button class="link" id="g">Just open it here for now</button><p class="small" style="margin-top:14px">What you save here doesn’t follow you to the Home Screen by itself. If you add it later, download a backup first and restore it there.</p>${token ? `<p class="small">Want the original files, with the guide? <a href="/api/download?t=${encodeURIComponent(token)}&file=1">Download them</a>.</p>` : ''}`);
    on('g', start);
  } else start();
})();
