import { NextRequest, NextResponse } from 'next/server';
import { clientIp, consume } from '@/lib/rateLimit';
import { cleanInterests, cleanName, isEmail, upsertSignup } from '@/lib/subscribers';
import { sendConfirmEmail, sendWelcomeEmail } from '@/lib/subscriberEmails';
import { getFreebie } from '@/lib/freebies';
import { clean } from '@/lib/support';

export const dynamic = 'force-dynamic';

// Email sign-up (freebie pages, guides, footer). Double opt-in: new people get
// a confirm link; people already confirmed just get the freebie they asked for.
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  if (body.website) return NextResponse.json({ ok: true }); // honeypot: bots fill hidden fields

  const email = clean(body.email, 200).toLowerCase();
  if (!isEmail(email)) return NextResponse.json({ error: 'Please check your email address.' }, { status: 400 });
  if (body.consent !== true) return NextResponse.json({ error: 'Please tick the box so we can email you.' }, { status: 400 });

  const ip = clientIp(req);
  const byIp = await consume('subscribe-ip', ip, 8, 3600_000);
  const byEmail = await consume('subscribe-email', email, 3, 24 * 3600_000);
  if (byIp.limited || byEmail.limited) {
    return NextResponse.json({ error: 'You’ve signed up a few times already. Please check your inbox (and spam folder) for our email.' }, { status: 429 });
  }

  const freebie = getFreebie(clean(body.freebie, 60))?.id;
  const source = freebie || clean(body.source, 40) || 'website';
  const s = await upsertSignup({ email, firstName: cleanName(body.firstName) || undefined, source, freebie, interests: cleanInterests(body.interests) });

  const sent = await (s.status === 'confirmed' ? sendWelcomeEmail(s, freebie) : sendConfirmEmail(s, freebie)).catch(e => ({ error: e }));
  if (sent.error) {
    return NextResponse.json({ error: 'We couldn’t send the email just now. Please try again in a minute.' }, { status: 502 });
  }
  return NextResponse.json({ ok: true, confirmed: s.status === 'confirmed' });
}
