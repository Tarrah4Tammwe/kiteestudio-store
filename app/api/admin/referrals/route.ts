import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';
import { requireAdmin } from '@/lib/adminAuth';
import { sbAdmin } from '@/lib/adminData';
import { EMAIL_FROM, SITE_URL } from '@/lib/mail';
import { clean, esc, isEmail } from '@/lib/support';
import { emailButton, emailWrap, getOrder, money, listOrders, saveOrder } from '@/lib/customOrders';
import {
  CLIENT_PCT, CREDIT_MULTIPLIER, PARTNER_AFTER, PARTNER_PCT, REFUND_DAYS, REWARD_PCT,
  findReferrerByEmail, freshCode, getReferrer, listReferrers, referralFor, rewardsFor, saveReferrer, shareLink, summary,
  type Referrer,
} from '@/lib/referrals';

export const dynamic = 'force-dynamic';
const resend = new Resend(process.env.RESEND_API_KEY!);

// The partner's welcome email: their link and the rules, in plain words.
async function sendLink(r: Referrer) {
  const link = shareLink(SITE_URL, r.code);
  const { error } = await resend.emails.send({
    from: EMAIL_FROM, to: r.email, subject: 'Your KiTee Studio referral link ✦',
    html: emailWrap(`<p style="font-size:16px;line-height:1.6">Hi ${esc(r.name.split(' ')[0])},<br><br>Thank you for sending people my way. Here’s your personal link:</p>
      <p style="font-size:20px;font-family:Arial,sans-serif;background:#FBF6EE;border-radius:12px;padding:14px 18px;word-break:break-all"><strong>${esc(link)}</strong></p>
      <p style="font-size:15px;line-height:1.7"><strong>How it works</strong><br>
      • Anyone who uses your link gets <strong>${CLIENT_PCT}% off</strong> their first project with me: a website, an online shop, an app or a Business Kickstart, where I build a whole business from their idea. The link is remembered for 60 days. They can also just mention your code: <strong>${esc(r.code)}</strong>.<br>
      • Know someone who only has an idea? Send them straight to Kickstart: <strong>${esc(`${link}/kickstart`)}</strong><br>
      • You earn <strong>${REWARD_PCT}%</strong> of what they pay, once they’ve paid in full and ${REFUND_DAYS} days have passed. Take it as cash, or as ${REWARD_PCT * CREDIT_MULTIPLIER}% in credit towards your own work or care plan.<br>
      • After ${PARTNER_AFTER} successful referrals you become a <strong>KiTee Partner</strong> and earn ${PARTNER_PCT}% on every referral after that.<br>
      • It covers custom work, services and Kickstart, not the ready-made tools and templates in the shop. There’s one offer per project, so if they take a seasonal offer it replaces their ${CLIENT_PCT}%, and you still earn your reward.<br>
      • When you share the link, please say you get a reward if they go ahead (a simple “I get a thank-you if you book” is enough). Advertising rules in most countries ask for this.<br>
      • No referring yourself, and I only take on projects I’m right for, so a referral isn’t a promise of a booking.</p>
      ${emailButton(`${SITE_URL}/custom/referrals`, 'Read the full partner terms')}
      <p style="font-size:15px;line-height:1.6">Tarrah, KiTee Studio</p>`),
  });
  return error ? `Saved, but the email didn’t send: ${error.message}` : undefined;
}

export async function GET(req: NextRequest) {
  const unauthorized = requireAdmin(req);
  if (unauthorized) return unauthorized;
  const [referrers, orders] = await Promise.all([listReferrers(), listOrders()]);
  return NextResponse.json({
    referrers: referrers.map(r => ({ ...r, link: shareLink(SITE_URL, r.code), ...summary(r.code, orders) })),
    rules: { CLIENT_PCT, REWARD_PCT, PARTNER_PCT, PARTNER_AFTER, REFUND_DAYS, CREDIT_MULTIPLIER },
  });
}

export async function POST(req: NextRequest) {
  const unauthorized = requireAdmin(req);
  if (unauthorized) return unauthorized;
  const body = await req.json().catch(() => ({}));
  const now = new Date().toISOString();
  let warning: string | undefined;
  try {
    switch (body.action) {
      // Tarrah adds someone by hand, or gives an existing client their link.
      case 'create': {
        let name = clean(body.name, 120), email = clean(body.email, 200).toLowerCase();
        const fromOrder = body.orderId ? await getOrder(String(body.orderId)) : null;
        if (fromOrder) { name = name || fromOrder.name; email = email || fromOrder.email; }
        if (!name) return NextResponse.json({ error: 'Add their name.' }, { status: 400 });
        if (!isEmail(email)) return NextResponse.json({ error: 'Add their email address.' }, { status: 400 });
        const existing = await findReferrerByEmail(email);
        if (existing) return NextResponse.json({ error: `${existing.name} already has a link (code ${existing.code}).` }, { status: 400 });
        const r = await saveReferrer({
          code: await freshCode(name, body.code), name, email, status: 'active', createdAt: now,
          source: fromOrder ? 'client' : 'admin', note: clean(body.note, 2000), ...(fromOrder ? { fromOrder: fromOrder.id } : {}),
        });
        if (body.send !== false) warning = await sendLink(r);
        return NextResponse.json({ referrer: r, warning });
      }
      case 'approve': case 'resend': case 'pause': case 'resume': case 'decline': case 'note': {
        const r = await getReferrer(body.code);
        if (!r) return NextResponse.json({ error: 'Partner not found.' }, { status: 404 });
        if (body.action === 'decline') {
          if (r.status !== 'pending') return NextResponse.json({ error: 'Only applications can be declined. Pause this partner instead.' }, { status: 400 });
          await sbAdmin.from('site_settings').delete().eq('key', `referrer:${r.code}`);
          return NextResponse.json({ ok: true });
        }
        if (body.action === 'approve' || body.action === 'resume') r.status = 'active';
        if (body.action === 'pause') r.status = 'paused';
        if (body.action === 'note') r.note = clean(body.text, 2000);
        await saveReferrer(r);
        if (body.action === 'approve' || body.action === 'resend') warning = await sendLink(r);
        return NextResponse.json({ referrer: r, warning });
      }
      // Record a reward as paid (cash by bank transfer, or credit).
      case 'pay': {
        const o = await getOrder(String(body.orderId || ''));
        if (!o?.referral) return NextResponse.json({ error: 'That project has no referral.' }, { status: 404 });
        if (o.referral.reward) return NextResponse.json({ error: 'This reward is already recorded.' }, { status: 400 });
        const line = rewardsFor(o.referral.code, await listOrders()).find(l => l.orderId === o.id);
        if (!line || line.status !== 'due') return NextResponse.json({ error: line?.status === 'window' ? `Not due yet. The ${REFUND_DAYS}-day refund window ends ${new Date(line.dueFrom!).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}.` : 'Not due yet: the client hasn’t paid in full.' }, { status: 400 });
        const how = body.how === 'credit' ? 'credit' : 'cash';
        o.referral.reward = { pct: line.pct, amount: how === 'credit' ? line.credit : line.cash, how, paidAt: now };
        await saveOrder(o);
        return NextResponse.json({ ok: true, message: `Recorded ${money(o.referral.reward.amount, o.quote?.currency)} ${how === 'credit' ? 'credit' : 'paid'} to ${o.referral.by}.` });
      }
      // Link a project to a partner by hand (e.g. the client mentioned them on a call).
      case 'attach': {
        const o = await getOrder(String(body.orderId || ''));
        if (!o) return NextResponse.json({ error: 'Project not found.' }, { status: 404 });
        if (o.quote) return NextResponse.json({ error: 'Add the referral before sending a quote, so the discount is in it.' }, { status: 400 });
        const r = await referralFor(body.code, o.email, { offer: !!o.offer });
        if ('reason' in r) return NextResponse.json({ error: r.reason }, { status: 400 });
        o.referral = r.referral;
        await saveOrder(o);
        return NextResponse.json({ order: o });
      }
      case 'detach': {
        const o = await getOrder(String(body.orderId || ''));
        if (!o?.referral) return NextResponse.json({ error: 'No referral on this project.' }, { status: 404 });
        if (o.referral.reward) return NextResponse.json({ error: 'The reward is already paid.' }, { status: 400 });
        delete o.referral;
        await saveOrder(o);
        return NextResponse.json({ order: o });
      }
      default:
        return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
    }
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Something went wrong.' }, { status: 400 });
  }
}
