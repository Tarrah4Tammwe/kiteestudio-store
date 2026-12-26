import { NextResponse } from 'next/server';
import { webApp, webAppSlugs } from '@/lib/webApps';

// kiteestudio.com/open: for people who bought somewhere else, such as Etsy,
// and need the right front door for the file they have.
export async function GET() {
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const apps = webAppSlugs().map(s => webApp(s)!).filter(Boolean).sort((a, b) => a.name.replace(/^The /, '').localeCompare(b.name.replace(/^The /, '')));
  return new NextResponse(`<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#330B26"><meta name="robots" content="noindex,nofollow"><title>Open what you bought | KiTee Studio</title><link rel="icon" href="/favicon.ico">
<style>
@font-face{font-family:Head;src:url(/open-app/head.woff2);font-display:swap}
@font-face{font-family:Body;font-weight:100 900;src:url(/open-app/body.woff2);font-display:swap}
*{box-sizing:border-box}body{margin:0;min-height:100vh;background:#330B26;color:#FBF1E2;font:18px/1.55 Body,system-ui,sans-serif}
main{max-width:1180px;margin:0 auto;padding:40px 22px 60px}h1{font:600 clamp(36px,7vw,56px)/1.1 Head,serif;margin:0 0 12px}p{max-width:640px;margin:0 0 22px}a{color:#E3B84E}
input{width:100%;max-width:520px;min-height:54px;padding:12px 18px;border:2px solid #E3B84E;border-radius:14px;background:#1f0617;color:inherit;font:inherit}
ul{list-style:none;margin:26px 0 0;padding:0;display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(290px,1fr))}
li a{display:flex;gap:14px;align-items:center;min-height:76px;padding:10px 14px;border-radius:16px;background:linear-gradient(#5a1a45,#431032);box-shadow:inset 0 1px #ffffff2e,0 4px 0 #1f0617;color:inherit;text-decoration:none;font-weight:600;line-height:1.3}
li img{width:54px;height:54px;border-radius:13px;flex:none}:focus-visible{outline:3px solid #FBF1E2;outline-offset:3px}[hidden]{display:none!important}
</style></head><body><main><h1>Open what you bought</h1>
<p>Find it below, then choose the file you downloaded. It opens in your browser on an iPhone, iPad, Android device or computer, and your file stays on your device.</p>
<p>Bought it from kiteestudio.com? The button in your email is quicker.</p>
<input id="q" type="search" placeholder="Type its name" aria-label="Type its name">
<ul>${apps.map(a => `<li><a href="/open/${a.slug}"><img src="${a.icons.small}" alt="" loading="lazy" width="54" height="54">${esc(a.name)}</a></li>`).join('')}</ul>
<p id="n" hidden style="margin-top:26px">Nothing by that name. <a href="/contact">Message us</a> and we’ll help you open it.</p></main>
<script>const q=document.getElementById('q'),l=[...document.querySelectorAll('li')];q.oninput=()=>{const w=q.value.toLowerCase().trim();let n=0;l.forEach(x=>{const y=x.textContent.toLowerCase().includes(w);x.hidden=!y;n+=y});document.getElementById('n').hidden=n>0}</script></body></html>`, {
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'X-Robots-Tag': 'noindex, nofollow' },
  });
}
