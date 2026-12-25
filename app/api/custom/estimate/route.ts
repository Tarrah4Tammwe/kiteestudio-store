import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';
import { EMAIL_FROM, SITE_URL, ownerEmail } from '@/lib/mail';
import { clientIp, consume } from '@/lib/rateLimit';
import { clean, esc, isEmail } from '@/lib/support';
import { upsertSignup } from '@/lib/subscribers';
import { sendConfirmEmail } from '@/lib/subscriberEmails';
import { emailButton, emailWrap, getSettings, newId, projectToken, saveOrder, type CustomOrder } from '@/lib/customOrders';
import { referralFor } from '@/lib/referrals';
import { TYPES, WHENS, estimate, fitsLaunch, isAnswers, launchOn, pounds, type Answers, type Estimate } from '@/lib/estimate';

export const dynamic = 'force-dynamic';
const resend = new Resend(process.env.RESEND_API_KEY!);

const KIND: Record<Answers['type'], string> = { site: 'Website', 'site-plus': 'Website', shop: 'Online shop', app: 'Business app', mini: 'Personal app' };
const budgetFor = (n: number) => n < 500 ? 'Under £500' : n < 1000 ? '£500–£1,000' : n < 2500 ? '£1,000–£2,500' : n < 5000 ? '£2,500–£5,000' : '£5,000+';

function estimateHtml(e: Estimate, launch: boolean) {
  return `<p style="font-size:28px;font-family:Georgia,serif;margin:8px 0">${pounds(e.low)} to ${pounds(e.high)}</p>
    <ul style="font-size:15px;line-height:1.7;padding-left:18px">${e.lines.map(l => `<li>${esc(l)}</li>`).join('')}</ul>
    ${launch ? `<p style="font-size:15px;line-height:1.6;background:#F6EEE3;border:1px dashed #B8893B;padding:10px 14px;border-radius:8px"><strong>New Year Launch:</strong> live in 10 working days, with your first month of Essentials care included. Book by 31 January.</p>` : ''}
    <p style="font-size:14px;line-height:1.6;color:#6B5A66">This is an estimate. Your fixed quote comes before any work starts, and nothing is added by surprise.</p>`;
}

// From /custom/estimate. action "quote" opens a custom order in Admin (like the
// /custom enquiry form) and emails the estimate; action "email" only emails it.
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  if (clean(body.website, 200)) return NextResponse.json({ ok: true }); // honeypot

  const limit = await consume('custom-estimate', clientIp(req), 6, 60 * 60 * 1000);
  if (limit.limited) return NextResponse.json({ error: 'You’ve sent a few already. Please wait a little and try again.' }, { status: 429 });

  const a = body.answers;
  if (!isAnswers(a)) return NextResponse.json({ error: 'Please answer the questions first.' }, { status: 400 });
  const answers: Answers = { type: a.type, size: a.size, content: a.content, when: a.when, ...(a.when === 'date' ? { date: a.date } : {}), extras: Array.from(new Set(a.extras)) };
  const name = clean(body.name, 120);
  const email = clean(body.email, 200).toLowerCase();
  if (!name) return NextResponse.json({ error: 'Please add your name.' }, { status: 400 });
  if (!isEmail(email)) return NextResponse.json({ error: 'Please check your email address.' }, { status: 400 });
  const byEmail = await consume('custom-estimate-email', email, 4, 24 * 3600_000);
  if (byEmail.limited) return NextResponse.json({ error: 'We’ve already sent a few estimates to this address today. Please check your inbox.' }, { status: 429 });

  const settings = await getSettings();
  const e = estimate(answers, settings.tiers, settings.depositPct);
  if (!e.timing.ok) return NextResponse.json({ error: 'That date is too soon for this project. Please pick a later date.' }, { status: 400 });
  // One offer per project: a referred client gets their 5%, not the launch extras too.
  const launch = !body.ref && launchOn() && fitsLaunch(answers, e);
  const first = esc(name.split(' ')[0]);
  const action = body.action === 'quote' && settings.open ? 'quote' : 'email';

  // Monthly email only with the tick, and still double opt-in.
  if (body.tips === true) {
    const s = await upsertSignup({ email, firstName: name.split(' ')[0], source: 'estimate', interests: ['business'] }).catch(() => null);
    if (s && s.status === 'pending') await sendConfirmEmail(s).catch(() => {});
  }

  if (action === 'email') {
    const sent = await resend.emails.send({
      from: EMAIL_FROM, to: email, subject: `Your website estimate: ${pounds(e.low)} to ${pounds(e.high)}`,
      html: emailWrap(`<p style="font-size:16px;line-height:1.6">Hi ${first},<br><br>Here’s the estimate you asked for:</p>${estimateHtml(e, launch)}
        <p style="font-size:16px;line-height:1.6">When you’re ready for an exact quote, tell me a little about your project and I’ll reply within 2 working days.</p>
        ${emailButton(`${SITE_URL}/custom#enquire`, 'Get my exact quote')}
        <p style="font-size:15px;line-height:1.6">Tarrah, KiTee Studio</p>`),
    }).catch(() => ({ error: true }));
    if ((sent as any)?.error) return NextResponse.json({ error: 'We couldn’t send the email just now. Please try again in a minute.' }, { status: 502 });
    return NextResponse.json({ ok: true });
  }

  const note = clean(body.note, 4000);
  const type = TYPES.find(t => t.id === answers.type)!;
  const description = [
    `From the cost estimator: ${pounds(e.low)} to ${pounds(e.high)}${launch ? ' (New Year Launch)' : ''}`,
    ...e.lines.map(l => `• ${l}`),
    answers.when === 'date' ? `• Fixed date: ${answers.date}` : `• Timing: ${WHENS.find(w => w.id === answers.when)!.label}`,
    note ? `\n${note}` : '',
  ].filter(Boolean).join('\n');
  const id = newId();
  const now = new Date().toISOString();
  const o: CustomOrder = {
    id, name, email, kind: KIND[answers.type], budget: budgetFor(e.low), timeline: answers.when === 'flexible' ? 'No rush' : answers.when === 'month' ? 'Within a month' : answers.when === 'months' ? 'Within 2–3 months' : 'I have a fixed date', link: '', description, files: [],
    stage: 'new', createdAt: now, updatedAt: now,
    messages: [{ from: 'client', text: description, at: now }],
    quote: null, deposit: null, balance: null, note: '',
  };
  const r = await referralFor(body.ref, email, { offer: launch });
  if ('referral' in r) o.referral = r.referral;
  await saveOrder(o, true);

  const owner = await ownerEmail();
  await Promise.allSettled([
    owner && resend.emails.send({
      from: EMAIL_FROM, to: owner, subject: `New estimate request from ${name}: ${type.label.toLowerCase()}`,
      html: emailWrap(`<p style="font-size:16px;line-height:1.6"><strong>${esc(name)}</strong> used the cost estimator and asked for an exact quote.${o.referral ? ` Referred by <strong>${esc(o.referral.by)}</strong> (${o.referral.pct ? `${o.referral.pct}% off, taken off your quote automatically` : 'they get the January offer instead of the 5%'}).` : ''}</p>
        <blockquote style="border-left:3px solid #B8893B;margin:0;padding:8px 16px;white-space:pre-wrap;font-size:15px">${esc(description)}</blockquote>
        ${emailButton(`${SITE_URL}/admin#/custom/${id}`, 'Open it in your back office')}`),
    }),
    resend.emails.send({
      from: EMAIL_FROM, to: email, subject: 'Your estimate, and your exact quote is on its way ✦',
      html: emailWrap(`<p style="font-size:16px;line-height:1.6">Hi ${first},<br><br>Thank you! Here’s your estimate:</p>${estimateHtml(e, launch)}
        ${o.referral?.pct ? `<p style="font-size:16px;line-height:1.6">Because ${esc(o.referral.by.split(' ')[0])} sent you, ${o.referral.pct}% comes off your quote.</p>` : ''}<p style="font-size:16px;line-height:1.6">I read every request myself and I’ll reply within 2 working days with any questions and your exact quote. It all lives on your private project page:</p>
        ${emailButton(`${SITE_URL}/custom/project?t=${encodeURIComponent(projectToken(id))}`, 'Open your project page')}
        <p style="font-size:15px;line-height:1.6">Tarrah, KiTee Studio</p>`),
    }),
  ]);
  return NextResponse.json({ ok: true, t: projectToken(id) });
}
