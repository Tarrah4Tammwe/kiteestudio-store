import { NextRequest, NextResponse, after } from 'next/server';
import { clientIp, consume } from '@/lib/rateLimit';
import { getSubscriber, isEmail, subId } from '@/lib/subscribers';
import { sendDrawerLink } from '@/lib/subscriberEmails';
import { clean } from '@/lib/support';

export const dynamic = 'force-dynamic';

// "Email me my link". Always gives the same answer, so nobody can use it to
// find out who is on the list.
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  if (body.website) return NextResponse.json({ ok: true }); // honeypot
  const email = clean(body.email, 200).toLowerCase();
  if (!isEmail(email)) return NextResponse.json({ error: 'Please check your email address.' }, { status: 400 });

  const byIp = await consume('drawer-link-ip', clientIp(req), 8, 3600_000);
  if (byIp.limited) return NextResponse.json({ error: 'That’s a few tries already. Please try again in an hour.' }, { status: 429 });
  const byEmail = await consume('drawer-link-email', email, 3, 24 * 3600_000);
  // Sent after the reply, so how long it takes doesn't give the answer away either.
  if (!byEmail.limited) after(async () => {
    const s = await getSubscriber(subId(email));
    if (s?.status !== 'confirmed') return;
    const sent = await sendDrawerLink(s).catch(error => ({ error }));
    if (sent.error) console.error('Drawer link email failed', sent.error);
  });
  return NextResponse.json({ ok: true });
}
