import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { Resend } from 'resend';
import { EMAIL_FROM, SITE_URL, ownerEmail } from '@/lib/mail';
import { clientIp, consume } from '@/lib/rateLimit';
import { clean, esc } from '@/lib/support';
import { emailButton, emailWrap, getOrder, idFromReviewToken, saveOrder, type CustomOrder } from '@/lib/customOrders';
import { canPortfolio, canReview, type Answer } from '@/lib/showcase';

export const dynamic = 'force-dynamic';
const resend = new Resend(process.env.RESEND_API_KEY!);

// The client's private review page. Only their own details and choices go out.
const view = (o: CustomOrder) => {
  const s = o.showcase!;
  const a = s.answer;
  return {
    firstName: o.name.split(' ')[0], name: o.name,
    details: { title: s.title, summary: s.summary, url: s.url, anonTitle: s.anonTitle, anonSummary: s.anonSummary },
    images: s.images,
    answer: a ? { project: a.project, review: a.review, words: a.words, name: a.name, business: a.business, role: a.role } : null,
  };
};

async function load(token: string) {
  const id = idFromReviewToken(token);
  const o = id ? await getOrder(id) : null;
  return o?.showcase ? o : null;
}

export async function GET(req: NextRequest) {
  const o = await load(req.nextUrl.searchParams.get('t') || '');
  if (!o) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ review: view(o) });
}

export async function POST(req: NextRequest) {
  const limit = await consume('custom-review', clientIp(req), 20, 60 * 60 * 1000);
  if (limit.limited) return NextResponse.json({ error: 'You’ve saved a few times already. Please wait a little and try again.' }, { status: 429 });
  const body = await req.json().catch(() => ({}));
  const o = await load(String(body.t || ''));
  if (!o) return NextResponse.json({ error: 'This link isn’t valid.' }, { status: 400 });
  const s = o.showcase!;

  const project = ['named', 'anon', 'no'].includes(body.project) ? body.project as Answer['project'] : null;
  const review = ['name', 'role', 'no'].includes(body.review) ? body.review as Answer['review'] : null;
  if (!project || !review) return NextResponse.json({ error: 'Please answer both questions.' }, { status: 400 });
  if (project === 'anon' && review === 'name') return NextResponse.json({ error: 'With your project unnamed, your words are shown without your name too.' }, { status: 400 });
  const words = clean(body.words, 2000);
  const name = clean(body.name, 80);
  if (review !== 'no' && words.length < 2) return NextResponse.json({ error: 'Please write your review, or choose not to share one.' }, { status: 400 });
  if (review === 'name' && !name) return NextResponse.json({ error: 'Please add the name to show.' }, { status: 400 });
  // If the page changed while they had it open, they haven't seen what they'd be agreeing to.
  const shown = { title: s.title, summary: s.summary, url: s.url, anonTitle: s.anonTitle, anonSummary: s.anonSummary };
  if (JSON.stringify(body.details) !== JSON.stringify(shown) || JSON.stringify(body.images) !== JSON.stringify(s.images)) {
    return NextResponse.json({ error: 'The project details were just updated. Please reload the page and check them again.' }, { status: 409 });
  }

  const before = s.answer;
  const next: Answer = { project, review, words, name, business: clean(body.business, 100), role: clean(body.role, 100), at: new Date().toISOString(), seen: { ...shown, images: s.images } };
  s.answer = next;
  // Changed words or names wait for Tarrah to switch them on again. A "no" takes
  // things down straight away.
  if (before && (['words', 'name', 'business', 'role', 'review'] as const).some(k => before[k] !== next[k])) s.onReview = false;
  if (!canReview(s)) s.onReview = false;
  if (!canPortfolio(s)) s.onPortfolio = false;
  await saveOrder(o, true);
  revalidatePath('/custom');
  revalidatePath('/custom/estimate');
  revalidatePath('/custom/work/[slug]', 'page');
  revalidatePath('/sitemap.xml');

  const owner = await ownerEmail();
  if (owner) {
    await resend.emails.send({
      from: EMAIL_FROM, to: owner, subject: `${o.name} ${before ? 'changed their review choices' : 'answered your review request'} ✦`,
      html: emailWrap(`<p style="font-size:16px;line-height:1.6"><strong>${esc(o.name)}</strong> ${before ? 'updated their choices' : 'has answered'}. Have a look, then switch on what you’d like to show.</p>
        ${words ? `<blockquote style="border-left:3px solid #B8893B;margin:0;padding:8px 16px;white-space:pre-wrap;font-size:15px">${esc(words)}</blockquote>` : ''}
        ${emailButton(`${SITE_URL}/admin#/custom/${o.id}`, 'Open it in your back office')}`),
    }).catch(() => {});
  }
  return NextResponse.json({ review: view(o) });
}
