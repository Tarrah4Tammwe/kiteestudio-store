import { NextRequest, NextResponse } from 'next/server';
import { cleanToken, webApp } from '@/lib/webApps';

// The front door of an app that opens in the browser. It has none of the
// shop's header, tracking or styles: public/open-app/open.js fetches the app,
// keeps it on the device, and from then on public/open-sw.js opens it here.
export async function GET(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const app = webApp((await params).slug);
  if (!app) return NextResponse.redirect(new URL('/shop', req.url), 302);
  const t = cleanToken(req.nextUrl.searchParams.get('t'));
  const { back, text, accent, onAccent } = app.colours;
  const { icons, fonts } = app;
  const data = JSON.stringify({ slug: app.slug, name: app.name, line: app.line, files: app.files, pages: app.pages, rename: app.rename, editor: app.editor, icon: icons.small }).replace(/</g, '\\u003c');

  return new NextResponse(`<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="${back}"><meta name="robots" content="noindex,nofollow">
<title>${app.name}</title>
<link rel="manifest" href="/open/${app.slug}/manifest${t ? `?t=${t}` : ''}">
<link rel="icon" href="${icons.small}"><link rel="apple-touch-icon" href="${icons.small}">
<meta name="apple-mobile-web-app-title" content="${app.name}">
<style>
@font-face{font-family:Head;src:url(${fonts.head});font-display:swap}
@font-face{font-family:Body;font-weight:100 900;src:url(${fonts.body});font-display:swap}
*{box-sizing:border-box}[hidden]{display:none!important}
body{margin:0;min-height:100vh;min-height:100dvh;background:${back};color:${text};font:18px/1.55 Body,system-ui,sans-serif;display:grid;grid-template-rows:minmax(200px,42vh) 1fr}
.pic{background:url(${app.picture}) center ${app.slug === 'do-not-disturb' ? '62%' : '30%'}/cover}
main{width:min(100%,560px);margin:0 auto;padding:28px 24px calc(36px + env(safe-area-inset-bottom))}
h1{font:${app.slug === 'do-not-disturb' ? 400 : 600} clamp(34px,8vw,48px)/1.1 Head,serif;margin:0 0 12px}h1:focus{outline:0}
p{margin:0 0 16px}ol{margin:0 0 22px;padding:0;list-style:none;counter-reset:n}
li{counter-increment:n;position:relative;padding:3px 0 11px 46px}li:before{content:counter(n);position:absolute;left:0;top:1px;width:32px;height:32px;border-radius:50%;background:${accent};color:${onAccent};font-weight:700;text-align:center;line-height:32px}
.share{width:21px;height:21px;vertical-align:-3px;fill:none;stroke:${accent};stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.btn{display:block;width:100%;min-height:58px;padding:12px 22px;border:0;border-radius:14px;background:${accent};color:${onAccent};font:700 19px/1.3 Body,system-ui,sans-serif;text-align:center;cursor:pointer}
.link{display:block;width:100%;min-height:48px;margin-top:10px;border:0;background:none;color:inherit;font:inherit;text-decoration:underline;text-underline-offset:5px;cursor:pointer}
a{color:${accent}}:focus-visible{outline:3px solid ${text};outline-offset:3px}
progress{appearance:none;-webkit-appearance:none;display:block;width:100%;height:12px;border:0;border-radius:9px;overflow:hidden;background:#fff2}
progress::-webkit-progress-bar{background:#fff2}progress::-webkit-progress-value{background:${accent}}progress::-moz-progress-bar{background:${accent}}
.small{font-size:16px;opacity:.88}.stack{display:grid;gap:12px;margin:0 0 20px}a.btn{text-decoration:none;display:grid;place-items:center}
@media(min-width:900px),(orientation:landscape) and (min-width:700px){body{grid-template:none;grid-template-columns:1fr 1fr}main{align-self:center;padding:40px 48px}}
</style></head>
<body><div class="pic" role="img" aria-label="${app.name}"></div>
<main id="m" aria-live="polite"><h1>${app.name}</h1><p>${app.line}…</p><noscript>This app needs JavaScript. Please turn it on in your browser’s settings.</noscript></main>
<script>window.OPEN=${data}</script>
<script src="/open-app/fflate.js"></script><script src="/open-app/open.js"></script></body></html>`, {
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow' },
  });
}
