import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';
import { requireAdmin } from '@/lib/adminAuth';
import { EMAIL_FROM, SITE_URL } from '@/lib/mail';
import { addMessage, clean, esc, getThread, listThreads, setStatus, threadToken } from '@/lib/support';

export const dynamic = 'force-dynamic';
const resend = new Resend(process.env.RESEND_API_KEY!);

export async function GET(req: NextRequest) {
  const unauthorized = requireAdmin(req);
  if (unauthorized) return unauthorized;
  const id = req.nextUrl.searchParams.get('id');
  if (id) {
    const t = await getThread(id);
    return t ? NextResponse.json({ thread: t }) : NextResponse.json({ error: 'Conversation not found' }, { status: 404 });
  }
  return NextResponse.json({ threads: await listThreads() });
}

// Reply to a customer: saved in the conversation and emailed to them, with a
// private link so they can answer back through the shop.
export async function POST(req: NextRequest) {
  const unauthorized = requireAdmin(req);
  if (unauthorized) return unauthorized;
  const { id, text } = await req.json();
  const reply = clean(text, 8000);
  if (!reply) return NextResponse.json({ error: 'Write a reply first.' }, { status: 400 });
  const t = await addMessage(String(id), 'shop', reply);
  const link = `${SITE_URL}/contact?t=${encodeURIComponent(threadToken(t.id))}`;
  const { error } = await resend.emails.send({
    from: EMAIL_FROM, to: t.email,
    subject: `Re: ${t.subject}`,
    html: `<div style="font-family:Georgia,serif;max-width:560px;margin:0 auto;padding:32px 20px;color:#2B1F2A">
  <div style="font-size:22px;color:#4A2545;margin-bottom:20px">KiTee Studio ✦</div>
  <p style="font-size:16px;line-height:1.6">Hi ${esc(t.name.split(' ')[0])},</p>
  <div style="font-size:16px;line-height:1.7;white-space:pre-wrap">${esc(reply)}</div>
  <p style="font-size:16px;line-height:1.6">Tarrah, KiTee Studio</p>
  <p><a href="${link}" style="display:inline-block;margin-top:12px;background:#4A2545;color:#fff;padding:12px 20px;border-radius:10px;text-decoration:none;font-family:Arial,sans-serif;font-weight:bold">Reply</a></p>
  <div style="border-top:1px solid #EADFD3;margin-top:32px;padding-top:16px;font-size:12px;color:#8A7A86;font-family:Arial,sans-serif">Replies to this email aren’t read. Use the Reply button above.</div></div>`,
  });
  if (error) return NextResponse.json({ thread: t, warning: `Saved, but the email didn’t send: ${error.message}` });
  return NextResponse.json({ thread: t });
}

export async function PATCH(req: NextRequest) {
  const unauthorized = requireAdmin(req);
  if (unauthorized) return unauthorized;
  const { id, status } = await req.json();
  if (!['open', 'answered', 'closed'].includes(status)) return NextResponse.json({ error: 'Unknown status' }, { status: 400 });
  return NextResponse.json({ thread: await setStatus(String(id), status) });
}
