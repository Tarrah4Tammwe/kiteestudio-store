// The printable feelings wheel (public/freebies/feelings-wheel.pdf), from lib/feelings.ts.
// Run: npx -y tsx scripts/freebies/feelings-wheel.mts   (needs Playwright's Chromium)
import { createRequire } from 'node:module';
import { FAMILIES } from '../../lib/feelings';
const { chromium } = createRequire(import.meta.url)('playwright');

const C = 500, rad = (d: number) => (d - 90) * Math.PI / 180;
const at = (r: number, d: number) => `${(C + r * Math.cos(rad(d))).toFixed(1)} ${(C + r * Math.sin(rad(d))).toFixed(1)}`;
const ring = (r1: number, r2: number, a: number, b: number, fill: string, op = 1) => `<path d="M${at(r2, a)}A${r2} ${r2} 0 0 1 ${at(r2, b)}L${at(r1, b)}A${r1} ${r1} 0 0 0 ${at(r1, a)}Z" fill="${fill}" fill-opacity="${op}" stroke="#fff" stroke-width="4"/>`;
const n = FAMILIES.length, step = 360 / n;
const spoke = (word: string, r: number, d: number) => { // reads outwards on the right, inwards on the left
  const left = d > 180; return `<text transform="translate(${at(r, d)}) rotate(${left ? d + 90 : d - 90})" text-anchor="${left ? 'end' : 'start'}" dy="7" font-size="${word.length > 17 ? 17.5 : 21}" font-weight="600">${word}</text>`;
};
const svg = `<svg viewBox="0 0 1000 1000" width="194mm" xmlns="http://www.w3.org/2000/svg" fill="#2A0F2E" font-family="'DM Sans'">${FAMILIES.map((f, i) => {
  const a = i * step, sub = step / f.words.length;
  const [x, y] = at(196, a + step / 2).split(' ').map(Number);
  return ring(88, 285, a, a + step, f.colour)
    + f.short.map((t, k) => `<text x="${x}" y="${y + 9 + (k - (f.short.length - 1) / 2) * 27}" text-anchor="middle" font-size="26" font-weight="700">${t}</text>`).join('')
    + f.words.map((w, k) => ring(289, 496, a + k * sub, a + (k + 1) * sub, f.colour, k % 2 ? .42 : .62) + spoke(w.word, 304, a + (k + .5) * sub)).join('');
}).join('')}<circle cx="500" cy="500" r="82" fill="#4D1035"/><text x="500" y="494" text-anchor="middle" fill="#fff" font-size="29" font-weight="700">I feel</text><text x="500" y="526" text-anchor="middle" fill="#fff" font-size="29" font-weight="700">like…</text></svg>`;

const html = `<!doctype html><html lang="en"><title>Feels Like: a feelings wheel by KiTee Studio</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@700&family=DM+Sans:wght@400;600;700&display=block">
<style>@page{size:210mm 297mm;margin:0}*{margin:0;box-sizing:border-box}body{width:210mm;height:296.5mm;padding:11mm 8mm 9mm;display:flex;flex-direction:column;align-items:center;justify-content:space-between;text-align:center;font:400 12pt/1.45 'DM Sans';color:#2A0F2E}h1{font:700 38pt/1 'Cormorant Garamond'}p{max-width:165mm}footer{font-size:9.5pt}</style>
<header><h1>Which one’s closest?</h1><p style="margin-top:3mm">Start in the middle and work out. A rough guess is fine, and so is “I don’t know”.</p></header>${svg}
<p><b>Stuck?</b> Check the body slice first. Hungry, tired and too hot can all feel a lot like angry or sad.</p>
<footer>Feels Like, free from KiTee Studio. Start from your body instead at kiteestudio.com/shelf/feelings-wheel</footer></html>`;
const b = await chromium.launch(), p = await b.newPage();
await p.setContent(html, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
await p.pdf({ path: 'public/freebies/feelings-wheel.pdf', width: '210mm', height: '297mm', printBackground: true });
await b.close();
