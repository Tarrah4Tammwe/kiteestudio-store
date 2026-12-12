import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';
import { EMAIL_FROM, SITE_URL, ownerEmail } from '@/lib/mail';
import { addMessage, clean, createThread, esc, getThread, idFromToken, isEmail, threadToken } from '@/lib/support';

const resend = new Resend(process.env.RESEND_API_KEY!);

// 6 messages per IP per hour (per server instance) to keep spam out.
const hits = new Map<string, { n: number; reset: number }>();
function limited(ip: string) {
  const now = Date.now();
  const h = hits.get(ip);
  if (!h || h.reset < now) { hits.set(ip, { n: 1, reset: now + 3600_000 }); return false; }
  h.n++;
  return h.n > 6;
}

const wrap = (body: string) => `<div style="font-family:Georgia,serif;max-width:560px;margin:0 auto;padding:32px 20px;color:#2B1F2A">
  <div style="font-size:22px;color:#4A2545;margin-bottom:20px">KiTee Studio ✦</div>${body}
  <div style="border-top:1px solid #EADFD3;margin-top:32px;padding-top:16px;font-size:12px;color:#8A7A86;font-family:Arial,sans-serif">KiTee Studio · kiteestudio.com · Replies to this email aren’t read. Use the link above to reply.</div></div>`;

// A customer sends a message (new conversation, or a follow-up via their link).
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  if (body.website) return NextResponse.json({ ok: true }); // honeypot: bots fill hidden fields
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown';
  if (limited(ip)) return NextResponse.json({ error: 'You’ve sent a few messages already. Please wait a little and try again.' }, { status: 429 });

  const text = clean(body.message, 5000);
  if (text.length < 2) return NextResponse.json({ error: 'Please write a message.' }, { status: 400 });

  let thread;
  if (body.t) {
    const id = idFromToken(body.t);
    if (!id) return NextResponse.json({ error: 'This conversation link isn’t valid. Please send a new message below.' }, { status: 400 });
    thread = await addMessage(id, 'customer', text);
  } else {
    const name = clean(body.name, 120);
    const email = clean(body.email, 200).toLowerCase();
    if (!name) return NextResponse.json({ error: 'Please add your name.' }, { status: 400 });
    if (!isEmail(email)) return NextResponse.json({ error: 'Please check your email address.' }, { status: 400 });
    const subject = clean(body.subject, 150) || 'Question';
    thread = await createThread({ name, email, subject, text });
  }

  const link = `${SITE_URL}/contact?t=${encodeURIComponent(threadToken(thread.id))}`;
  // Tell the owner (private inbox) and confirm to the customer. A failed
  // email never loses the message: it's already saved in Admin › Support.
  const owner = await ownerEmail();
  await Promise.allSettled([
    owner ? resend.emails.send({
      from: EMAIL_FROM, to: owner,
      subject: `New message from ${thread.name}: ${thread.subject}`,
      html: wrap(`<p style="font-size:16px;line-height:1.6"><strong>${esc(thread.name)}</strong> (${esc(thread.email)}) wrote:</p>
        <blockquote style="border-left:3px solid #B8893B;margin:0;padding:8px 16px;white-space:pre-wrap;font-size:15px">${esc(text)}</blockquote>
        <p><a href="${SITE_URL}/admin#/support/${thread.id}" style="display:inline-block;margin-top:16px;background:#4A2545;color:#fff;padding:12px 20px;border-radius:10px;text-decoration:none;font-family:Arial,sans-serif;font-weight:bold">Reply in your back office</a></p>`),
    }) : Promise.resolve(),
    !body.t ? resend.emails.send({
      from: EMAIL_FROM, to: thread.email,
      subject: 'We’ve got your message',
      html: wrap(`<p style="font-size:16px;line-height:1.6">Hi ${esc(thread.name.split(' ')[0])},<br><br>Thanks for getting in touch. A real person will reply within 2 working days, and you’ll get the answer by email.</p>
        <p><a href="${link}" style="color:#4A2545">See or add to your conversation</a></p>`),
    }) : Promise.resolve(),
  ]);

  return NextResponse.json({ ok: true, t: threadToken(thread.id) });
}

// The customer's own view of their conversation (via their private link).
export async function GET(req: NextRequest) {
  const id = idFromToken(req.nextUrl.searchParams.get('t') || '');
  if (!id) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  const t = await getThread(id);
  if (!t) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ name: t.name, subject: t.subject, messages: t.messages });
}
