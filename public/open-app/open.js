// Runs in two places: the front door (app/open/[slug]/route.ts), where it
// fetches the app and keeps it, and inside a kept app, where once a day it
// checks for a newer version to have ready for next time.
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
  // The .html inside the ZIP, or the .html itself.
  function pageIn(bytes) {
    if (bytes[0] !== 0x50 || bytes[1] !== 0x4b) return bytes;
    const found = fflate.unzipSync(bytes, { filter: f => /\.html?$/i.test(f.name) && !/(^|\/)(\._|__MACOSX)/.test(f.name) });
    const names = Object.keys(found);
    return names.length === 1 ? found[names[0]] : null;
  }
  async function keep(bytes, version) {
    const html = new TextDecoder().decode(bytes);
    const at = html.search(/<head[^>]*>/i);
    if (at < 0) throw new Error('not a page');
    const cut = at + html.slice(at).indexOf('>') + 1;
    // Written into the page itself so it works offline: tidies the buyer's own
    // link out of the address, where it might be copied by accident.
    const icon = `/open-app/${app.slug}/`;
    const extra = `<link rel="manifest" href="${path}/manifest${token ? '?t=' + attr(token) : ''}"><link rel="icon" href="${icon}192.png"><link rel="apple-touch-icon" href="${icon}180.png"><meta name="apple-mobile-web-app-title" content="${attr(app.name)}">`
      + `<script>window.OPEN=${JSON.stringify({ slug: app.slug, name: app.name, files: app.files, inside: true }).replace(/</g, '\\u003c')};(()=>{const t=new URLSearchParams(location.search).get('t');if(!t)return;try{localStorage.setItem('${K}-t',t)}catch(e){}history.replaceState(null,'','${path}')})()</script><script defer src="/open-app/fflate.js"></script><script defer src="/open-app/open.js"></script>`;
    // The app gets the same safety rules as this page (next.config.js).
    const door = await fetch(path + '?again=1'), headers = new Headers({ 'Content-Type': 'text/html; charset=utf-8' });
    for (const h of ['content-security-policy', 'permissions-policy', 'referrer-policy', 'x-content-type-options', 'x-frame-options']) {
      const v = door.headers.get(h); if (v) headers.set(h, v);
    }
    const store = await caches.open(STORE);
    await store.put(path, new Response(html.slice(0, cut) + extra + html.slice(cut), { headers }));
    set('-v', version); if (token) set('-t', token);
  }

  if (inside) {
    if (!token || Date.now() - +get('-seen') < 864e5) return;
    setTimeout(async () => {
      if (!navigator.onLine) return;
      try {
        const { version } = await ask(true);
        if (version !== get('-v')) { const got = await ask(); const page = pageIn(await bring(got.url)); if (page) await keep(page, got.version); }
        set('-seen', String(Date.now()));
      } catch { /* try again another day */ }
    }, 30000);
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

  async function finish(bytes, version) {
    const reg = await navigator.serviceWorker.register('/open-sw.js', { scope: '/open/' });
    await keep(bytes, version);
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
      const page = pageIn(await bring(got.url, bar));
      if (!page) throw new Error('no page in the file');
      await finish(page, got.version);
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
        const page = pageIn(new Uint8Array(await f.arrayBuffer()));
        const sum = page && [...new Uint8Array(await crypto.subtle.digest('SHA-256', page))].map(b => b.toString(16).padStart(2, '0')).join('');
        // Only our own files may run on our address.
        if (!sum || !app.files.includes(sum)) return pick(`That isn’t a ${app.name} file we recognise. It’s usually called ${app.name.replace(/ /g, '-')}-Delivery.zip. If yours is an older copy, download it again from where you bought it.`);
        await finish(page, sum);
      } catch { pick('We couldn’t read that file. Download it again from where you bought it, then try once more.'); }
    };
  }

  const start = () => (token ? fromLink() : pick());

  // Safari clears what a website has saved after a week away. An app on the
  // Home Screen keeps its things, but starts with its own empty storage, so
  // this has to come before they settle in.
  if (apple && !home) {
    show(`<h1>Put it on your Home Screen first</h1><p>Safari can clear a website’s things if you stay away for a week. From the Home Screen, ${app.name} keeps yours.</p><ol><li>Tap Share <svg class="share" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 10H5v11h14V10h-3M12 15V3M8 7l4-4 4 4"/></svg> in Safari. If you can’t see it, tap the three dots first.</li><li>Choose <b>Add to Home Screen</b>, then <b>Add</b>.</li><li>Open ${app.name} from your Home Screen.</li></ol><button class="link" id="g">Just open it here for now</button>`);
    on('g', start);
  } else start();
})();
