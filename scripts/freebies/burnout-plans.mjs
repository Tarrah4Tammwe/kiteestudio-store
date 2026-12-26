// Makes the free Burnout Blueprints (one per Burnout Stage Check result) and the cover image.
// Run from the repo root:  node scripts/freebies/burnout-plans.mjs
// Needs Playwright with Chromium. Copy comes from lib/burnoutCheck.ts.
import { execSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright'); // works with a global Playwright too

const tmp = mkdtempSync(path.join(tmpdir(), 'bsc-'));
const bundle = path.join(tmp, 'bc.mjs');
execSync(`npx esbuild lib/burnoutCheck.ts --bundle --platform=node --format=esm --outfile=${bundle}`, { stdio: 'inherit' });
const { STAGES, STAGE_ORDER, CAUSES, CRISIS_LINES } = await import(pathToFileURL(bundle).href);

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const FONTS = '<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,600&family=DM+Mono:wght@500&family=DM+Sans:wght@400;500;600&display=swap" rel="stylesheet">';
const PLANFONTS = '<link href="https://fonts.googleapis.com/css2?family=Architects+Daughter&family=Atkinson+Hyperlegible+Next:wght@400;500;600;700;800&family=Bowlby+One&display=swap" rel="stylesheet">';

/* The Burnout Blueprint. Page one is a floor plan of the week for that stage and
   works alone. Pages two and three: what to do about whatever's wearing them out.
   It has to be worth having for somebody who never buys anything. */
const CSS = `
*{box-sizing:border-box;margin:0;padding:0}
@page{size:A4;margin:0}
body{font:500 10.6pt/1.42 'Atkinson Hyperlegible Next',sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.page{width:210mm;height:297mm;overflow:hidden;padding:10mm 11mm 8mm;display:flex;flex-direction:column;position:relative;break-after:page}
.page:last-child{break-after:auto}
.blue{color:#fff;background-color:#12408f;background-image:linear-gradient(#ffffff17 .25mm,transparent .25mm),linear-gradient(90deg,#ffffff17 .25mm,transparent .25mm),linear-gradient(#ffffff0c .2mm,transparent .2mm),linear-gradient(90deg,#ffffff0c .2mm,transparent .2mm);background-size:25mm 25mm,25mm 25mm,5mm 5mm,5mm 5mm}
.white{color:#12285e;background:#fff}
h1{font:400 31pt/1 'Bowlby One',sans-serif;letter-spacing:-.01em}
h2{font:400 13.5pt/1.15 'Bowlby One',sans-serif;margin-bottom:2mm}
.hand{font-family:'Architects Daughter',cursive;font-weight:400}
.top{display:flex;justify-content:space-between;align-items:flex-end;margin-bottom:5mm;gap:8mm}
.top .hand{font-size:13pt;line-height:1.25}
.stage{border:.7mm solid #ffd93b;color:#ffd93b;border-radius:1mm;padding:2mm 4mm;font:400 14pt/1.1 'Bowlby One',sans-serif;transform:rotate(-2deg);white-space:nowrap}
.house{flex:1;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:auto auto 1fr;border:1.5mm solid #fff;outline:.35mm solid #fff;outline-offset:.9mm;position:relative}
.room{position:relative;padding:4.2mm 5mm 4.2mm}
.room.l{border-right:1.1mm solid #fff}.room.b{border-bottom:1.1mm solid #fff}.room.w{grid-column:1/-1}
.room li{list-style:none;padding-left:6.4mm;position:relative;margin-top:1.7mm}
.room li:before{content:'';position:absolute;left:0;top:.75mm;width:3.7mm;height:3.7mm;border:.45mm solid currentColor;border-radius:.6mm}
.room.looks li{padding-left:4.5mm}.room.looks li:before{width:1.6mm;height:1.6mm;border-radius:50%;background:currentColor;top:1.8mm}
.rule{font:400 17.5pt/1.14 'Bowlby One',sans-serif;color:#ffd93b;margin:1mm 0 2.5mm}
.gap{position:absolute;left:-1.3mm;bottom:5mm;width:1.5mm;height:13mm;background:#12408f}.gap svg{position:absolute;left:1.3mm;top:0;overflow:visible}
.art{position:absolute;right:4mm;bottom:3.5mm;opacity:.55}
.week table{width:100%;border-collapse:collapse}
.week th{font:400 11.5pt/1 'Architects Daughter',cursive;padding-bottom:1mm;width:10.5mm}.week th:first-child{text-align:left;width:auto}
.week td{border-top:.25mm solid #ffffff66;padding:1.15mm 0;text-align:center;vertical-align:middle}.week td:first-child{text-align:left}
.week td i{display:inline-block;width:5mm;height:5mm;border:.45mm solid #fff;border-radius:.7mm;vertical-align:middle}
.block{display:grid;grid-template-columns:1.5fr 1fr 1fr 1.2fr;border:.5mm solid #fff;margin-top:4mm;font-size:9.4pt;line-height:1.3}
.block div{padding:1.8mm 3mm;border-left:.35mm solid #ffffff99}.block div:first-child{border-left:0}.block .hand{display:block;font-size:12pt;min-height:5mm}
.white h1{font-size:23pt;color:#12408f}.white .top{margin-bottom:3.5mm;align-items:center}.white .top .hand{font-size:12pt;max-width:78mm}
.why{display:grid;grid-template-columns:1fr 1fr;gap:3mm;flex:1}
.why section{border:.6mm solid #12408f;border-radius:1.4mm;padding:4.5mm 5mm;font-size:11.6pt;line-height:1.42;display:flex;flex-direction:column}
.why h2{font-size:14pt;color:#12408f;margin-bottom:1.2mm}
.why ol{padding-left:5.4mm;margin-bottom:1.6mm}.why li{margin-bottom:1.8mm}.why li::marker{font-weight:800;color:#c22a62}
.say{background:#fff3c4;border-left:1mm solid #ffd93b;padding:1.7mm 2.6mm;margin-top:auto}
.say b{font-weight:800}
.know{margin-top:1.5mm;color:#3d4f80}
.foot{display:grid;grid-template-columns:1.25fr 1fr;gap:5mm;margin-top:4mm;font-size:9.8pt;line-height:1.38}
.why .help{background:#12408f;color:#fff;font-size:10.8pt}.why .help h2{color:#ffd93b}
.foot b{font-weight:800}.foot a{color:inherit}
.end{border-top:.35mm solid #12408f;margin-top:2.5mm;padding-top:1.8mm;font-size:8.8pt;display:flex;justify-content:space-between}
`;

// doorways: a gap in the wall and the arc the door swings through
const door = '<span class="gap"><svg width="13mm" height="13mm" viewBox="0 0 26 26" fill="none" stroke="#fff" stroke-width=".9"><path d="M0 26H26A26 26 0 0 0 0 0"/></svg></span>';
const ART = {
  bed: '<svg class="art" width="17mm" height="21mm" viewBox="0 0 34 42" fill="none" stroke="#fff" stroke-width="1"><rect x="1" y="1" width="32" height="40" rx="2"/><rect x="5" y="4" width="24" height="9" rx="2.5"/><path d="M1 18h32M1 23c10 4 20-4 32 0"/></svg>',
  boxes: '<svg class="art" width="18mm" height="15mm" viewBox="0 0 36 30" fill="none" stroke="#fff" stroke-width="1"><rect x="1" y="12" width="17" height="17"/><path d="M1 12l17 17M18 12L1 29"/><rect x="21" y="17" width="12" height="12"/><path d="M21 17l12 12M33 17L21 29"/><rect x="9" y="1" width="10" height="10"/></svg>',
  plant: '<svg class="art" width="15mm" height="15mm" viewBox="0 0 30 30" fill="none" stroke="#fff" stroke-width="1"><circle cx="15" cy="15" r="6"/><path d="M15 9c-3-4-1-7 0-8 1 1 3 4 0 8zM15 21c-3 4-1 7 0 8 1-1 3-4 0-8zM9 15c-4-3-7-1-8 0 1 1 4 3 8 0zM21 15c4-3 7-1 8 0-1 1-4 3-8 0zM11 11C7 10 6 7 5 5c2 0 5 1 6 6zM19 11c4-1 5-4 6-6-2 0-5 1-6 6zM11 19c-4 1-5 4-6 6 2 0 5-1 6-6zM19 19c4 1 5 4 6 6-2 0-5-1-6-6z"/></svg>',
};

const page = st => {
  const li = a => a.map(x => `<li>${esc(x)}</li>`).join('');
  const rooms = CAUSES.map(c => `<section><h2>${esc(c.label)}</h2><ol>${li(c.first)}</ol><p class="say"><b>You could say:</b> ${esc(c.say)}</p><p class="know">${esc(c.know)}</p></section>`);
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Burnout Blueprint: ${esc(st.name)}</title>${PLANFONTS}<style>${CSS}</style></head><body>
  <div class="page blue">
    <div class="top"><div><h1>Burnout<br>Blueprint</h1></div><div style="text-align:right"><span class="stage" style="display:inline-block">${esc(st.name)}</span><p class="hand" style="margin-top:3mm">A plan for one week.<br>Do any of it, in any order.</p></div></div>
    <div class="house">
      <div class="room l b looks" style="padding-bottom:7mm"><h2>You are here</h2><p>${esc(st.says)}</p><ul>${li(st.plan.looks)}</ul></div>
      <div class="room b" style="padding-bottom:24mm">${door}<h2>The one rule</h2><p class="rule">${esc(st.plan.rule)}</p><p>${esc(st.plan.ruleWhy)}</p>${ART.bed}</div>
      <div class="room l b" style="padding-bottom:17mm"><h2>Put down</h2><p class="hand" style="font-size:12pt">Leave these by the door.</p><ul>${li(st.plan.lower)}</ul>${ART.boxes}</div>
      <div class="room b" style="padding-bottom:17mm"><h2>Pick up</h2><p class="hand" style="font-size:12pt">One’s plenty. Start with the easiest.</p><ul>${li(st.plan.add)}</ul>${ART.plant}</div>
      <div class="room w week"><h2>Seven small wins</h2><table><tr><th class="hand">Tick them whenever. Blank days are allowed.</th>${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(d => `<th>${d}</th>`).join('')}</tr>${st.plan.week.map(w => `<tr><td>${esc(w)}</td>${'<td><i></i></td>'.repeat(7)}</tr>`).join('')}</table></div>
    </div>
    <div class="block"><div>Drawn for<span class="hand"></span></div><div>Week of<span class="hand"></span></div><div>Scale<span class="hand">Small. Smaller’s fine.</span></div><div>Drawn by<span class="hand">KiTee Studio</span></div></div>
  </div>
  <div class="page white">
    <div class="top"><h1>What’s wearing<br>you out?</h1><p class="hand">Find the box that sounds like yours. Do the first thing in it, and leave the rest for another day.</p></div>
    <div class="why">${rooms.slice(0, 4).join('')}</div>
    <div class="end"><span>kiteestudio.com</span><span>Burnout Blueprint, page 2 of 3</span></div>
  </div>
  <div class="page white">
    <div class="why">${rooms.slice(4).join('')}
      <section class="help"><h2>If it’s too much right now</h2><p>${CRISIS_LINES.map(c => `<b>${c.country}:</b> ${esc(c.line)}`).join('<br>')}<br><b>Anywhere else:</b> your local emergency number, or findahelpline.com</p>
      <h2 style="margin-top:4mm">See a doctor if</h2><p>it’s been weeks, it’s getting worse, or rest isn’t touching it. You could take page one with you and point.</p></section></div>
    <div class="foot"><p><b>If you’d like a hand with it:</b> ${st.next ? `${esc(st.next.name)}. ${esc(st.next.line)} kiteestudio.com/products/${st.next.slug}` : 'the Low Spoon Day Kit is free too. It’s a quick check for the harder days. kiteestudio.com/free/low-spoon-day-kit'}</p>
    <p>For reflection only. It isn’t medical advice or a diagnosis. The 2020 study is by Raymaker and others, in Autism in Adulthood.</p></div>
    <div class="end"><span>© KiTee Studio. For your own use.</span><span>Burnout Blueprint, page 3 of 3</span></div>
  </div></body></html>`;
};

const cover = `<!doctype html><html><head><meta charset="utf-8">${FONTS}<style>
*{margin:0;padding:0;box-sizing:border-box}
body{width:1200px;height:1600px;background:radial-gradient(circle at 30% 20%,#5C2350,#330B25 70%);font-family:'DM Sans',sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#FBF6EE;text-align:center;padding:90px}
.mono{font-family:'DM Mono',monospace;font-size:30px;letter-spacing:.2em;text-transform:uppercase;color:#F2CF86}
h1{font-family:'Cormorant Garamond',serif;font-weight:600;font-size:150px;line-height:.95;margin:40px 0 30px}
h1 em{color:#F2CF86}
p{font-size:38px;line-height:1.45;color:#EBDDE6;max-width:900px}
.st{display:flex;flex-wrap:wrap;gap:18px;justify-content:center;margin-top:70px;max-width:1000px}
.st span{border:2px solid #D9AE5F;border-radius:999px;padding:16px 30px;font-size:32px;color:#FBF6EE}
.st span.on{background:#D9AE5F;color:#330B25;font-weight:600}
.foot{position:absolute;bottom:70px;font-family:'DM Mono',monospace;font-size:26px;letter-spacing:.2em;color:#D9AE5F}
</style></head><body>
<div class="mono">Free · 2 minutes · private</div>
<h1>Burnout<br><em>Stage Check</em></h1>
<p>For autistic, ADHD and AuDHD adults. Find your stage, and get a free plan for it.</p>
<div class="st">${STAGE_ORDER.map((id, i) => `<span class="${i === 2 ? 'on' : ''}">${STAGES[id].name}</span>`).join('')}</div>
<div class="foot">KITEESTUDIO.COM</div>
</body></html>`;

const browser = await chromium.launch();
const p = await browser.newPage();
for (const id of STAGE_ORDER) {
  await p.setContent(page(STAGES[id]), { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  // nothing may spill off a sheet
  const over = await p.evaluate(() => [...document.querySelectorAll('.page,.house,.room,.why section')].filter(e => e.scrollHeight > e.clientHeight + 2 || e.scrollWidth > e.clientWidth + 2).map(e => e.className + ' ' + (e.scrollHeight - e.clientHeight)));
  if (over.length) console.error('TOO LONG', id, over);
  await p.pdf({ path: `public/freebies/burnout-plan-${id}.pdf`, format: 'A4', printBackground: true, preferCSSPageSize: true });
  console.log('pdf', id);
}
await p.setViewportSize({ width: 1200, height: 1600 });
await p.setContent(cover, { waitUntil: 'networkidle' });
await p.evaluate(() => document.fonts.ready);
await p.screenshot({ path: 'public/freebies/burnout-stage-check-cover.jpg', type: 'jpeg', quality: 86 });
await browser.close();
writeFileSync(path.join(tmp, 'done'), '');
