// Checks the questions in Help me choose: `npm run check:finder`.
// Pass a file of slugs (one per line) to check against what's really on sale;
// without one it treats every product as on sale.
import { readFileSync } from 'fs';
import { AREAS } from '../lib/productFinder';
import { PRODUCTS } from '../lib/products';
import { LINES, QUESTIONS, TIPS, deal, liveQuestion, nextSpecific, type Answer } from '../lib/finderQuestions';
import { needById, recommend } from '../lib/suggest';

const only = process.argv[2] && new Set(readFileSync(process.argv[2], 'utf8').split('\n').filter(Boolean));
const products = PRODUCTS.filter(p => !only || only.has(p.slug)).map(p => ({ ...p, status: 'live' as const }));
const live = new Set(products.map(p => p.slug));
const known = new Set(PRODUCTS.map(p => p.slug));
const problems: string[] = [];
const needs = AREAS.flatMap(a => a.needs);

const all: Answer[] = [...Object.values(QUESTIONS).flatMap(q => q.answers), ...LINES];
const ids = all.map(a => a.id);
ids.filter((x, i) => ids.indexOf(x) !== i).forEach(x => problems.push(`${x}: used for two answers`));
for (const a of all) {
  for (const [slug] of a.lean) if (!known.has(slug)) problems.push(`${a.id}: "${slug}" is not a product`);
  if (a.then && !QUESTIONS[a.then]) problems.push(`${a.id}: no question called "${a.then}"`);
  if (/\bquiet(ly)?\b|—/i.test(a.label + a.lean.map(l => l[1]).join(' '))) problems.push(`${a.id}: wording`);
}
for (const l of LINES) for (const n of l.needs) if (!needById(n)) problems.push(`${l.id}: no need called "${n}"`);
for (const n of needs) {
  if (!n.custom && !QUESTIONS[n.id]) problems.push(`${n.id}: has no question of its own`);
  if (!n.custom && !TIPS[n.id]) problems.push(`${n.id}: has no tip`);
}

// Walk every route through the questions, as a shopper would.
const shown = new Set<string>();
let routes = 0;
function walk(need: string, answers: string[], asked: string[], set: Answer['set']) {
  const q = nextSpecific({ needs: [need], answers }, asked, live);
  if (!q) {
    routes++;
    const got = recommend({ needs: [need], answers, ...set }, products);
    got.forEach(p => shown.add(p.slug));
    const last = all.find(a => a.id === answers[answers.length - 1]);
    const want = last?.lean.find(([s]) => live.has(s))?.[0];
    if (want && got[0]?.slug !== want) problems.push(`${need} > ${answers.join(' > ')}: expected ${want} first, got ${got[0]?.slug}`);
    return;
  }
  for (const a of q.answers) walk(need, [...answers, a.id], [...asked, q.id], { ...set, ...a.set });
}
for (const n of needs) if (!n.custom) walk(n.id, [], [], undefined);
for (const l of LINES) {
  const got = recommend({ needs: l.needs, answers: [l.id] }, products);
  got.forEach(p => shown.add(p.slug));
  const want = l.lean.find(([s]) => live.has(s))?.[0];
  if (want && got[0]?.slug !== want) problems.push(`${l.id}: expected ${want} first, got ${got[0]?.slug}`);
}
if (deal(live, [], []).length < 8) problems.push('Fewer than 8 lines to open with');
products.filter(p => p.price > 0 && !shown.has(p.slug)).forEach(p => problems.push(`${p.slug}: no route through the questions leads to it`));

if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log(`${routes} routes and ${LINES.length} lines lead to all ${products.length} products. ${needs.filter(n => liveQuestion(n.id, live)).length} situations have their own question.`);
