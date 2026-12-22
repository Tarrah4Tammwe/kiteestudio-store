import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';
import { EMAIL_FROM, SITE_URL, ownerEmail } from '@/lib/mail';
import { clientIp, consume } from '@/lib/rateLimit';
import { clean, esc, isEmail } from '@/lib/support';
import { emailButton, emailWrap } from '@/lib/customOrders';
import { CLIENT_PCT, findReferrerByEmail, freshCode, getReferrer, saveReferrer } from '@/lib/referrals';

export const dynamic = 'force-dynamic';
const resend = new Resend(process.env.RESEND_API_KEY!);

// Is this referral code real? Only the partner's first name goes back.
export async function GET(req: NextRequest) {
  const limit = await consume('referral-check', clientIp(req), 40, 60 * 60 * 1000);
  if (limit.limited) return NextResponse.json({ ok: false }, { status: 429 });
  const r = await getReferrer(req.nextUrl.searchParams.get('code') || '');
  if (!r || r.status !== 'active') return NextResponse.json({ ok: false }, { status: 404 });
  return NextResponse.json({ ok: true, code: r.code, name: r.name.split(' ')[0], pct: CLIENT_PCT });
}

// "Become a referral partner": an application Tarrah approves in Admin.
export async function POST(req: NextRequest) {
  const limit = await consume('referral-apply', clientIp(req), 4, 24 * 60 * 60 * 1000);
  if (limit.limited) return NextResponse.json({ error: 'You’ve applied a few times already. Please try again tomorrow.' }, { status: 429 });
  const body = await req.json().catch(() => ({}));
  if (clean(body.website, 200)) return NextResponse.json({ ok: true }); // honeypot
  const name = clean(body.name, 120);
  const email = clean(body.email, 200).toLowerCase();
  const about = clean(body.about, 2000);
  if (!name) return NextResponse.json({ error: 'Please add your name.' }, { status: 400 });
  if (!isEmail(email)) return NextResponse.json({ error: 'Please check your email address.' }, { status: 400 });
  if (body.agree !== true) return NextResponse.json({ error: 'Please tick to agree to the partner terms.' }, { status: 400 });
  if (await findReferrerByEmail(email)) return NextResponse.json({ ok: true, already: true });

  const r = await saveReferrer({ code: await freshCode(name), name, email, status: 'pending', createdAt: new Date().toISOString(), source: 'application', about });
  const owner = await ownerEmail();
  await Promise.allSettled([
    owner && resend.emails.send({
      from: EMAIL_FROM, to: owner, subject: `${name} wants to be a referral partner`,
      html: emailWrap(`<p style="font-size:16px;line-height:1.6"><strong>${esc(name)}</strong> applied to refer clients to you.</p>
        ${about ? `<blockquote style="border-left:3px solid #B8893B;margin:0;padding:8px 16px;white-space:pre-wrap;font-size:15px">${esc(about)}</blockquote>` : ''}
        ${emailButton(`${SITE_URL}/admin#/referrals`, 'Approve or decline')}`),
    }),
    resend.emails.send({
      from: EMAIL_FROM, to: email, subject: 'Thanks for applying to refer clients ✦',
      html: emailWrap(`<p style="font-size:16px;line-height:1.6">Hi ${esc(name.split(' ')[0])},<br><br>Thank you for wanting to send people my way. I read every application myself and I’ll email your personal link within 2 working days.</p>
        <p style="font-size:15px;line-height:1.6">Tarrah, KiTee Studio</p>`),
    }),
  ]);
  return NextResponse.json({ ok: true, code: r.code });
}
