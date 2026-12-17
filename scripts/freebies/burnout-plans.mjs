// Makes the Burnout Stage Check plan PDFs (one per stage) and the cover image.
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
const { STAGES, STAGE_ORDER, SAFETY, CRISIS_LINES } = await import(pathToFileURL(bundle).href);

const PRODUCT_NAMES = { 'burnout-recovery-blueprint': 'Burnout Recovery Blueprint', 'post-diagnosis-rebuild-kit': 'Post-Diagnosis Rebuild Kit' };
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const FONTS = '<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,600&family=DM+Mono:wght@500&family=DM+Sans:wght@400;500;600&display=swap" rel="stylesheet">';
const CSS = `
*{box-sizing:border-box;margin:0;padding:0}
@page{size:A4;margin:0}
body{font-family:'DM Sans',sans-serif;color:#2B1F2A;background:#FBF6EE;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.page{width:210mm;height:297mm;overflow:hidden;padding:11mm 15mm 9mm;display:flex;flex-direction:column}
.mono{font-family:'DM Mono',monospace;font-size:8.5pt;letter-spacing:.16em;text-transform:uppercase;color:#9A7B3A}
h1{font-family:'Cormorant Garamond',serif;font-weight:600;font-size:36pt;line-height:1;color:#4A2545;margin:3.5mm 0 2mm}
h1 em{color:#B8893B}
.says{font-size:11pt;line-height:1.5;max-width:165mm}
h2{font-family:'Cormorant Garamond',serif;font-weight:600;font-size:17pt;color:#4A2545;margin:0 0 1.5mm}
.box{border:1.2px solid #D9B66F;border-radius:10px;padding:3mm 5mm;background:#fff}
.looks{margin:4mm 0 0}
.looks li{font-size:10.5pt;line-height:1.5;margin-left:4.5mm}
.cols{display:grid;grid-template-columns:1fr 1fr;gap:4mm;margin-top:4mm}
.item{display:flex;gap:3mm;align-items:flex-start;font-size:10.5pt;line-height:1.45;padding:1.5mm 0;border-bottom:1px solid #EFE3D0}
.item:last-child{border-bottom:0}
.circle{flex:0 0 4.2mm;height:4.2mm;border:1.4px solid #B8893B;border-radius:50%;margin-top:.6mm}
.week{margin-top:4mm}
table{width:100%;border-collapse:collapse;font-size:10pt}
th{font-family:'DM Mono',monospace;font-weight:500;font-size:8pt;letter-spacing:.1em;color:#9A7B3A;text-align:center;padding:1.5mm 0}
th:first-child{text-align:left}
td{border-top:1px solid #EFE3D0;padding:1.4mm 0}
td.d{width:9mm;text-align:center}
td.d span{display:inline-block;width:4.6mm;height:4.6mm;border:1.4px solid #B8893B;border-radius:3px}
.next{margin-top:4mm;background:#4A2545;color:#FBF6EE;border-radius:10px;padding:4.5mm 5.5mm}
.next b{font-family:'Cormorant Garamond',serif;font-size:15pt;font-weight:600;color:#F2CF86;display:block;margin-bottom:1mm}
.next p{font-size:10pt;line-height:1.5}
.safety{margin-top:auto;padding-top:3mm;font-size:8pt;line-height:1.5;color:#5A4A55}
.safety strong{color:#2B1F2A}
.foot{display:flex;justify-content:space-between;border-top:1px solid #D9B66F;margin-top:3mm;padding-top:2.5mm}
`;

const nextLine = st => st.products.length
  ? `Want the whole recovery plan in one place? The <strong>${st.products.map(s => PRODUCT_NAMES[s]).join('</strong> and <strong>')}</strong> ${st.products.length > 1 ? 'were' : 'was'} made for this stage. Use the welcome code in your email for money off: kiteestudio.com/products/${st.products[0]}`
  : 'Keep your energy steady with the free Low Spoon Day Kit: a quick spoon check for the harder days. kiteestudio.com/free/low-spoon-day-kit';

const page = st => {
  const [first, ...rest] = st.name.split(' ');
  const title = rest.length ? `${esc(first)} <em>${esc(rest.join(' '))}</em>` : `<em>${esc(first)}</em>`;
  return `<!doctype html><html><head><meta charset="utf-8">${FONTS}<style>${CSS}</style></head><body><div class="page">
  <div class="mono">Burnout Stage Check · your one-page plan</div>
  <h1>${title}</h1>
  <p class="says">${esc(st.says)}</p>
  <div class="box looks"><h2>What this stage usually looks like</h2><ul>${st.plan.looks.map(l => `<li>${esc(l)}</li>`).join('')}</ul></div>
  <div class="cols">
    <div class="box"><h2>Lower this week</h2>${st.plan.lower.map(x => `<div class="item"><span class="circle"></span><span>${esc(x)}</span></div>`).join('')}</div>
    <div class="box"><h2>Add back, gently</h2>${st.plan.add.map(x => `<div class="item"><span class="circle"></span><span>${esc(x)}</span></div>`).join('')}</div>
  </div>
  <div class="box week"><h2>My 7-day tick list</h2><table><tr><th>Small win</th>${['M','T','W','T','F','S','S'].map(d => `<th>${d}</th>`).join('')}</tr>
  ${st.plan.week.map(w => `<tr><td>${esc(w)}</td>${'<td class="d"><span></span></td>'.repeat(7)}</tr>`).join('')}</table></div>
  <div class="next"><b>Your next step</b><p>${nextLine(st)}</p></div>
  <div class="safety">${esc(SAFETY)} ${CRISIS_LINES.map(c => `<strong>${c.country}:</strong> ${esc(c.line)}`).join(' · ')}. Anywhere else, your local emergency number.</div>
  <div class="foot mono"><span>kiteestudio.com</span><span>Built by a neurodivergent brain, for every brain</span><span>© KiTee Studio</span></div>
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
  await p.pdf({ path: `public/freebies/burnout-plan-${id}.pdf`, format: 'A4', printBackground: true, preferCSSPageSize: true });
  console.log('pdf', id);
}
await p.setViewportSize({ width: 1200, height: 1600 });
await p.setContent(cover, { waitUntil: 'networkidle' });
await p.evaluate(() => document.fonts.ready);
await p.screenshot({ path: 'public/freebies/burnout-stage-check-cover.jpg', type: 'jpeg', quality: 86 });
await browser.close();
writeFileSync(path.join(tmp, 'done'), '');
