import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';
import Stripe from 'stripe';
import { sbAdmin } from '@/lib/adminData';
import { EMAIL_FROM, SITE_URL, ownerEmail } from '@/lib/mail';
import { clientIp, consume } from '@/lib/rateLimit';
import { clean, esc, isEmail } from '@/lib/support';
import { notifyCustomPayment } from '@/lib/customPaid';
import { TERMS_VERSION } from '@/lib/clientTerms';
import { launchOn } from '@/lib/estimate';
import { CLEAN_START } from '@/lib/kickstart';
import { referralFor } from '@/lib/referrals';
import { SERVICE_KIND } from '@/lib/services';
import {
  BUDGETS, KINDS, TIMELINES, asCurrency, balanceAmount, bookingFee, depositAmount, emailButton, emailWrap, getOrder, getSettings,
  idFromProjectToken, newId, projectToken, saveOrder, type CustomFile, type CustomOrder,
} from '@/lib/customOrders';

export const dynamic = 'force-dynamic';
const resend = new Resend(process.env.RESEND_API_KEY!);
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2024-06-20' });

// January offers a visitor can claim on the form.
const OFFERS = ['new-year-launch', CLEAN_START.id];
const MAX_FILES = 3;
const MAX_TOTAL = 4 * 1024 * 1024; // Vercel caps a request at about 4.5 MB
const OK_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'application/pdf': 'pdf',
};

const link = (id: string) => `${SITE_URL}/custom/project?t=${encodeURIComponent(projectToken(id))}`;

// What the client sees on their private project page (no private notes,
// no storage paths, no email address).
function publicView(o: CustomOrder) {
  return {
    name: o.name, kind: o.kind, stage: o.stage, createdAt: o.createdAt,
    messages: o.messages,
    quote: o.quote && { ...o.quote, currency: asCurrency(o.quote.currency), deposit: depositAmount(o.quote), balance: balanceAmount(o.quote), bookingFee: bookingFee(o.quote) },
    accepted: o.acceptance ? { at: o.acceptance.at, termsVersion: o.acceptance.termsVersion } : null,
    referredBy: o.referral ? o.referral.by.split(' ')[0] : null,
    deposit: o.deposit && { amount: o.deposit.amount, paid: !!o.deposit.paidAt },
    balance: o.balance && { amount: o.balance.amount, paid: !!o.balance.paidAt },
  };
}

async function tellOwner(subject: string, html: string) {
  const owner = await ownerEmail();
  if (!owner) return;
  await resend.emails.send({ from: EMAIL_FROM, to: owner, subject, html: emailWrap(html) }).catch(() => {});
}

// A new enquiry (multipart form, with optional files) or the client's reply
// on their project page (JSON with their private link token).
export async function POST(req: NextRequest) {
  const limit = await consume('custom-enquiry', clientIp(req), 8, 60 * 60 * 1000);
  if (limit.limited) return NextResponse.json({ error: 'You’ve sent a few messages already. Please wait a little and try again.' }, { status: 429 });

  if ((req.headers.get('content-type') || '').includes('application/json')) {
    const body = await req.json().catch(() => ({}));
    const id = idFromProjectToken(body.t);
    if (!id) return NextResponse.json({ error: 'This project link isn’t valid.' }, { status: 400 });
    const text = clean(body.message, 5000);
    if (text.length < 2) return NextResponse.json({ error: 'Please write a message.' }, { status: 400 });
    const o = await getOrder(id);
    if (!o) return NextResponse.json({ error: 'Project not found.' }, { status: 404 });
    o.messages.push({ from: 'client', text, at: new Date().toISOString() });
    await saveOrder(o, true);
    await tellOwner(`${o.name} replied about their custom ${o.kind.toLowerCase()}`,
      `<p style="font-size:16px;line-height:1.6"><strong>${esc(o.name)}</strong> wrote:</p>
       <blockquote style="border-left:3px solid #B8893B;margin:0;padding:8px 16px;white-space:pre-wrap;font-size:15px">${esc(text)}</blockquote>
       ${emailButton(`${SITE_URL}/admin#/custom/${o.id}`, 'Reply in your back office')}`);
    return NextResponse.json({ project: publicView(o) });
  }

  const form = await req.formData().catch(() => null);
  if (!form) return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 400 });
  if (clean(form.get('website'), 200)) return NextResponse.json({ ok: true }); // honeypot

  const settings = await getSettings();
  if (!settings.open) return NextResponse.json({ error: 'I’m not taking new projects right now. Please check back soon.' }, { status: 400 });

  const name = clean(form.get('name'), 120);
  const email = clean(form.get('email'), 200).toLowerCase();
  const description = clean(form.get('description'), 6000);
  const kind = KINDS.includes(String(form.get('kind'))) ? String(form.get('kind')) : 'Something else';
  const isService = kind === SERVICE_KIND;
  const budget = BUDGETS.includes(String(form.get('budget'))) ? String(form.get('budget')) : 'Not sure yet';
  const timeline = TIMELINES.includes(String(form.get('timeline'))) ? String(form.get('timeline')) : 'No rush';
  const linkText = clean(form.get('link'), 300);
  if (!name) return NextResponse.json({ error: 'Please add your name.' }, { status: 400 });
  if (!isEmail(email)) return NextResponse.json({ error: 'Please check your email address.' }, { status: 400 });
  if (description.length < 10) return NextResponse.json({ error: 'Please tell me a little about your idea.' }, { status: 400 });

  const uploads = form.getAll('files').filter((f): f is File => typeof f === 'object' && f !== null && 'arrayBuffer' in f && (f as File).size > 0);
  if (uploads.length > MAX_FILES) return NextResponse.json({ error: `Please add up to ${MAX_FILES} files.` }, { status: 400 });
  if (uploads.reduce((n, f) => n + f.size, 0) > MAX_TOTAL) return NextResponse.json({ error: 'Those files are too big together. Please keep them under 4 MB, or share a link instead.' }, { status: 400 });
  for (const f of uploads) if (!OK_TYPES[f.type]) return NextResponse.json({ error: `${f.name} isn’t a picture or PDF. Please share other files as a link.` }, { status: 400 });

  const id = newId();
  const files: CustomFile[] = [];
  for (const [i, f] of uploads.entries()) {
    // Private bucket: only Admin can open these, through short-lived links.
    const path = `custom/${id}/${i + 1}.${OK_TYPES[f.type]}`;
    const { error } = await sbAdmin.storage.from('product-files').upload(path, Buffer.from(await f.arrayBuffer()), { contentType: f.type, upsert: false });
    if (!error) files.push({ name: clean(f.name, 120) || `file ${i + 1}`, path, size: f.size });
  }

  const now = new Date().toISOString();
  const o: CustomOrder = {
    id, name, email, kind, budget, timeline, link: linkText, description, files,
    stage: 'new', createdAt: now, updatedAt: now,
    messages: [{ from: 'client', text: description, at: now }],
    quote: null, deposit: null, balance: null, note: '',
  };
  const offer = String(form.get('offer') || '');
  if (launchOn() && OFFERS.includes(offer)) o.offer = offer;
  const r = await referralFor(clean(form.get('ref'), 40), email, { offer: !!o.offer });
  if ('referral' in r) o.referral = r.referral;
  await saveOrder(o, true);

  await Promise.allSettled([
    tellOwner(`New custom ${kind.toLowerCase()} enquiry from ${name}`,
      `<p style="font-size:16px;line-height:1.6"><strong>${esc(name)}</strong> would like a <strong>${esc(kind.toLowerCase())}</strong>.<br>Budget: ${esc(budget)} · Timing: ${esc(timeline)}${o.referral ? ` · Referred by ${esc(o.referral.by)} (${o.referral.pct ? `${o.referral.pct}% off` : 'took the January offer instead of the 5%'})` : ''}${files.length ? ` · ${files.length} file${files.length > 1 ? 's' : ''}` : ''}</p>
       <blockquote style="border-left:3px solid #B8893B;margin:0;padding:8px 16px;white-space:pre-wrap;font-size:15px">${esc(description)}</blockquote>
       ${emailButton(`${SITE_URL}/admin#/custom/${id}`, 'Open it in your back office')}`),
    resend.emails.send({
      from: EMAIL_FROM, to: email, subject: isService ? 'I’ve got your request ✦' : 'I’ve got your project idea ✦',
      html: emailWrap(`<p style="font-size:16px;line-height:1.6">Hi ${esc(name.split(' ')[0])},<br><br>Thank you for ${isService ? 'asking for my help with your website' : `telling me about your ${esc(kind.toLowerCase())}`}. I read every enquiry myself and I’ll reply within 2 working days, usually with a couple of questions or a quote.<br><br>Everything about your project, including my replies and any quote, lives on your private project page:</p>
        ${emailButton(link(id), 'Open your project page')}
        <p style="font-size:15px;line-height:1.6">Tarrah, KiTee Studio</p>`),
    }),
  ]);

  return NextResponse.json({ ok: true, t: projectToken(id) });
}

// The client's project page. With session_id (back from Stripe), confirms the
// payment straight away in case the webhook is slow.
export async function GET(req: NextRequest) {
  const id = idFromProjectToken(req.nextUrl.searchParams.get('t') || '');
  if (!id) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  const sessionId = req.nextUrl.searchParams.get('session_id');
  if (sessionId && /^cs_[A-Za-z0-9_]+$/.test(sessionId)) {
    try {
      const s = await stripe.checkout.sessions.retrieve(sessionId);
      if (s.metadata?.source === 'kiteestudio-custom' && s.metadata?.custom_id === id) await notifyCustomPayment(s);
    } catch { /* the webhook will catch it */ }
  }
  const o = await getOrder(id);
  if (!o) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ project: publicView(o) });
}

// The client accepts the quote (deposit) or pays the balance: a Stripe
// Checkout page for the exact amount saved in Admin.
export async function PUT(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const id = idFromProjectToken(body.t);
  if (!id) return NextResponse.json({ error: 'This project link isn’t valid.' }, { status: 400 });
  const o = await getOrder(id);
  if (!o || !o.quote) return NextResponse.json({ error: 'There’s no quote to pay yet.' }, { status: 400 });
  const part: 'deposit' | 'balance' = body.part === 'balance' ? 'balance' : 'deposit';
  const p = o[part];
  if (!p) return NextResponse.json({ error: part === 'balance' ? 'The final payment hasn’t been requested yet.' : 'There’s no deposit to pay.' }, { status: 400 });
  if (p.paidAt) return NextResponse.json({ error: 'That’s already paid. Thank you!' }, { status: 400 });
  if (part === 'deposit' && body.consent !== true) return NextResponse.json({ error: 'Please tick the box to agree to the quote and terms.' }, { status: 400 });
  const buyer = body.buyer === 'individual' ? 'individual' : body.buyer === 'business' ? 'business' : null;
  if (part === 'deposit' && !buyer) return NextResponse.json({ error: 'Please say whether you’re buying for a business or for yourself.' }, { status: 400 });

  const back = link(id);
  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    customer_email: o.email,
    line_items: [{
      quantity: 1,
      price_data: {
        currency: asCurrency(o.quote.currency), unit_amount: p.amount,
        product_data: { name: `${part === 'deposit' ? (o.quote.depositPct >= 100 ? 'Payment' : `Deposit (${o.quote.depositPct}%)`) : 'Final payment'}: custom ${o.kind.toLowerCase()}`, description: o.quote.items.slice(0, 300) || undefined },
      },
    }],
    metadata: { source: 'kiteestudio-custom', custom_id: id, part },
    payment_intent_data: { metadata: { source: 'kiteestudio-custom', custom_id: id, part } },
    success_url: `${back}&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: back,
    // Clients abroad can pay in their own currency (see app/api/checkout).
    adaptive_pricing: { enabled: asCurrency(o.quote.currency) === 'gbp' },
  } as Stripe.Checkout.SessionCreateParams, { apiVersion: '2024-11-20.acacia' as any });
  const first = !p.sessionId;
  p.sessionId = session.id;
  if (part === 'deposit' && buyer) {
    // The record of what the client agreed to: who, when, which terms version
    // and the exact quote wording they saw. Updated if they accept again.
    const at = new Date().toISOString();
    o.acceptance = {
      name: o.name, email: o.email, buyer, at, termsVersion: TERMS_VERSION, ip: clientIp(req),
      quote: `${o.quote.items}\n\nTotal ${o.quote.total / 100} ${asCurrency(o.quote.currency).toUpperCase()}, deposit ${o.quote.depositPct}%${o.quote.kickoff ? `, kickoff ${o.quote.kickoff}` : ''}${o.quote.readyBy ? `, ready by ${o.quote.readyBy}` : ''}${o.quote.carePlan ? `, care plan ${o.quote.carePlan}` : ''}`,
    };
    if (first) o.messages.push({ from: 'client', text: `Accepted the quote and the Client Agreement (v${TERMS_VERSION}), buying as ${buyer === 'business' ? 'a business' : 'an individual'}, and went to pay the deposit.`, at });
  }
  await saveOrder(o);
  return NextResponse.json({ url: session.url });
}
