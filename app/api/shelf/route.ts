import { NextRequest, NextResponse } from 'next/server';
import { clientIp, consume } from '@/lib/rateLimit';
import { WISH_CHOICES } from '@/lib/shelf';
import { addWish } from '@/lib/shelfStore';
import { isEmail } from '@/lib/subscribers';
import { clean } from '@/lib/support';

export const dynamic = 'force-dynamic';

// "What do you wish existed?" on The Shelf. Help me choose sends here
// too, when nothing fits. Answers show in Admin › Shelf.
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  if (body.website) return NextResponse.json({ ok: true }); // honeypot: bots fill hidden fields

  const choice = WISH_CHOICES.find(c => c.id === body.choice)?.id;
  const text = clean(body.text, 1000);
  const email = clean(body.email, 200).toLowerCase();
  if (!choice && text.length < 3) return NextResponse.json({ error: 'Pick one, or tell us in a few words.' }, { status: 400 });
  if (email && !isEmail(email)) return NextResponse.json({ error: 'Please check your email address.' }, { status: 400 });

  const { limited } = await consume('shelf-wish', clientIp(req), 5, 3600_000);
  if (limited) return NextResponse.json({ error: 'Thank you, we’ve got a few from you already. Please try again in an hour.' }, { status: 429 });

  try {
    await addWish({ choice, text: text || undefined, email: email || undefined, from: body.from === 'finder' ? 'finder' : undefined });
  } catch {
    return NextResponse.json({ error: 'We couldn’t save that just now. Please try again in a minute.' }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
