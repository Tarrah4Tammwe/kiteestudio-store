import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';
import { requireAdmin } from '@/lib/adminAuth';
import { sbAdmin } from '@/lib/adminData';
import { EMAIL_FROM, SITE_URL } from '@/lib/mail';
import { clean, esc } from '@/lib/support';
import {
  STAGES, asCurrency, balanceAmount, money, depositAmount, emailButton, emailWrap, getOrder, getSettings, listOrders,
  projectToken, saveOrder, saveSettings, type CustomOrder, type Stage,
} from '@/lib/customOrders';

export const dynamic = 'force-dynamic';
const resend = new Resend(process.env.RESEND_API_KEY!);
const projectLink = (id: string) => `${SITE_URL}/custom/project?t=${encodeURIComponent(projectToken(id))}`;

async function emailClient(o: CustomOrder, subject: string, bodyHtml: string, button: string) {
  const { error } = await resend.emails.send({
    from: EMAIL_FROM, to: o.email, subject,
    html: emailWrap(`<p style="font-size:16px;line-height:1.6">Hi ${esc(o.name.split(' ')[0])},</p>${bodyHtml}
      ${emailButton(projectLink(o.id), button)}
      <p style="font-size:16px;line-height:1.6">Tarrah, KiTee Studio</p>`),
  });
  return error ? `Saved, but the email didn’t send: ${error.message}` : undefined;
}
const para = (t: string) => `<div style="font-size:16px;line-height:1.7;white-space:pre-wrap">${esc(t)}</div>`;

export async function GET(req: NextRequest) {
  const unauthorized = requireAdmin(req);
  if (unauthorized) return unauthorized;
  if (req.nextUrl.searchParams.get('settings')) return NextResponse.json({ settings: await getSettings() });
  const id = req.nextUrl.searchParams.get('id');
  if (id) {
    const o = await getOrder(id);
    if (!o) return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    // Short-lived links to the client's uploaded files (private bucket).
    const files = await Promise.all(o.files.map(async f => {
      const { data } = await sbAdmin.storage.from('product-files').createSignedUrl(f.path, 60 * 30);
      return { ...f, url: data?.signedUrl || null };
    }));
    return NextResponse.json({ order: { ...o, files }, link: projectLink(o.id) });
  }
  return NextResponse.json({ orders: await listOrders() });
}

// Everything Tarrah does to a project, by action.
export async function POST(req: NextRequest) {
  const unauthorized = requireAdmin(req);
  if (unauthorized) return unauthorized;
  const body = await req.json().catch(() => ({}));
  const o = await getOrder(String(body.id || ''));
  if (!o) return NextResponse.json({ error: 'Project not found' }, { status: 404 });
  const now = new Date().toISOString();
  let warning: string | undefined;

  switch (body.action) {
    case 'reply': {
      const text = clean(body.text, 8000);
      if (!text) return NextResponse.json({ error: 'Write a reply first.' }, { status: 400 });
      o.messages.push({ from: 'shop', text, at: now });
      await saveOrder(o, false);
      warning = await emailClient(o, `About your custom ${o.kind.toLowerCase()}`, para(text), 'Reply on your project page');
      break;
    }
    case 'quote': {
      const items = clean(body.items, 4000);
      const total = Math.round(Number(String(body.total).replace(/[£$,\s]/g, '')) * 100);
      const depositPct = Math.round(Number(body.depositPct));
      if (!items) return NextResponse.json({ error: 'Say what’s included first.' }, { status: 400 });
      if (!Number.isFinite(total) || total < 100) return NextResponse.json({ error: 'Add the total price.' }, { status: 400 });
      if (!Number.isFinite(depositPct) || depositPct < 10 || depositPct > 100) return NextResponse.json({ error: 'The deposit needs to be between 10% and 100%.' }, { status: 400 });
      if (o.deposit?.paidAt) return NextResponse.json({ error: 'The deposit is already paid, so the quote can’t change here. Send a message about any extra work instead.' }, { status: 400 });
      const currency = asCurrency(body.currency);
      const gbp = (n: number) => money(n, currency);
      // Tarrah types the full price; a referred client's 5% comes off here, once.
      const off = o.referral?.pct || 0;
      const pays = off ? Math.round(total * (100 - off) / 100) : total;
      o.quote = { items, total: pays, depositPct, readyBy: clean(body.readyBy, 80), carePlan: clean(body.carePlan, 200), sentAt: now, currency, kickoff: clean(body.kickoff, 80), ...(off ? { fullTotal: total, discountPct: off } : {}) };
      o.acceptance = null; // a changed quote needs accepting again
      o.deposit = { amount: depositAmount(o.quote), sessionId: null, requestedAt: now, paidAt: null };
      o.balance = null;
      if (o.stage === 'new' || o.stage === 'closed') o.stage = 'quoted';
      o.messages.push({ from: 'shop', text: `Sent a quote: ${gbp(pays)}${off ? ` (${gbp(total)} less your ${off}% referral discount)` : ''}${depositPct < 100 ? `, with a ${depositPct}% deposit (${gbp(o.deposit.amount)}) to start` : ', paid upfront'}.`, at: now });
      await saveOrder(o, false);
      warning = await emailClient(o, `Your quote from KiTee Studio`,
        `<p style="font-size:16px;line-height:1.6">Here’s your quote. Everything’s on your project page, where you can accept it and pay ${depositPct < 100 ? 'the deposit' : ''} securely by card.</p>
         <div style="background:#FBF6EE;border-radius:12px;padding:16px 18px;margin:14px 0">${para(items)}
         <p style="font-size:16px;margin:12px 0 0">${off ? `Price: ${gbp(total)} · Your ${off}% referral discount: −${gbp(total - pays)}<br>` : ''}<strong>Total: ${gbp(pays)}</strong>${depositPct < 100 ? ` · Deposit to start: ${gbp(o.deposit.amount)}` : ''}${o.quote.readyBy ? ` · Ready by: ${esc(o.quote.readyBy)}` : ''}</p></div>`,
        'See and accept your quote');
      break;
    }
    case 'balance': {
      if (!o.quote) return NextResponse.json({ error: 'Send a quote first.' }, { status: 400 });
      const amount = balanceAmount(o.quote);
      if (amount < 100) return NextResponse.json({ error: 'There’s nothing left to pay on this quote.' }, { status: 400 });
      if (o.balance?.paidAt) return NextResponse.json({ error: 'The final payment is already in.' }, { status: 400 });
      o.balance = { amount, sessionId: null, requestedAt: now, paidAt: null };
      const msg = clean(body.text, 4000);
      o.messages.push({ from: 'shop', text: msg || `Your project is ready! The final payment of ${money(amount, o.quote.currency)} is now due.`, at: now });
      await saveOrder(o, false);
      warning = await emailClient(o, 'Your project is ready ✦',
        `${para(msg || 'Your project is ready!')}<p style="font-size:16px;line-height:1.6">The final payment is <strong>${money(amount, o.quote.currency)}</strong>. You can pay it securely by card on your project page.</p>`,
        'Pay and get your project');
      break;
    }
    case 'decline': {
      const text = clean(body.text, 4000) || 'Thank you so much for thinking of me for this. After reading it properly, I don’t think I’m the right fit for this project, and I’d rather tell you now than slow you down. I hope it goes brilliantly.';
      o.messages.push({ from: 'shop', text, at: now });
      o.stage = 'closed';
      await saveOrder(o, false);
      warning = await emailClient(o, `About your custom ${o.kind.toLowerCase()}`, para(text), 'See your project page');
      break;
    }
    case 'paid': {
      // Paid another way (e.g. bank transfer): mark it by hand.
      const part = body.part === 'balance' ? 'balance' : 'deposit';
      const p = o[part];
      if (!p) return NextResponse.json({ error: 'That payment hasn’t been requested yet.' }, { status: 400 });
      p.paidAt = now;
      if (part === 'deposit' && ['new', 'quoted'].includes(o.stage)) o.stage = 'deposit';
      if (part === 'balance') o.stage = 'delivered';
      await saveOrder(o);
      break;
    }
    case 'stage': {
      if (!STAGES.some(s => s.id === body.stage)) return NextResponse.json({ error: 'Unknown stage' }, { status: 400 });
      o.stage = body.stage as Stage;
      await saveOrder(o, o.stage === 'closed' || o.stage === 'delivered' ? false : undefined);
      break;
    }
    case 'note': {
      o.note = clean(body.text, 8000);
      await saveOrder(o);
      break;
    }
    case 'done-waiting': {
      await saveOrder(o, false);
      break;
    }
    default:
      return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  }
  return NextResponse.json({ order: o, warning });
}

// Prices and wording on the public Custom work page.
export async function PUT(req: NextRequest) {
  const unauthorized = requireAdmin(req);
  if (unauthorized) return unauthorized;
  const body = await req.json().catch(() => ({}));
  return NextResponse.json({ settings: await saveSettings(body.settings || {}) });
}
