import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';
import { createResetToken } from '@/lib/adminReset';
import { EMAIL_FROM, ownerEmail } from '@/lib/mail';

const resend = new Resend(process.env.RESEND_API_KEY!);

// At most one reset email per 2 minutes (per server instance), so the
// button can't be used to flood the owner's inbox.
let lastSent = 0;

// Always answers the same way, whoever asks: the link only ever goes to the
// shop owner's own address, never to an address typed into the form.
export async function POST(req: NextRequest) {
  const now = Date.now();
  if (now - lastSent > 2 * 60 * 1000) {
    lastSent = now;
    try {
      const to = await ownerEmail();
      if (!to) throw new Error('No owner email set (Admin › Shop settings, or ADMIN_EMAIL in Vercel)');
      const token = await createResetToken();
      const base = process.env.NEXT_PUBLIC_URL || req.nextUrl.origin;
      const link = `${base}/admin?reset=${encodeURIComponent(token)}`;
      await resend.emails.send({
        from: EMAIL_FROM,
        to,
        subject: 'Reset your KiTee Studio back office password',
        html: `<div style="font-family:Georgia,serif;max-width:520px;margin:0 auto;padding:32px 20px;color:#2B1F2A">
  <div style="font-size:22px;color:#4A2545;margin-bottom:20px">KiTee Studio ✦</div>
  <p style="font-size:16px;line-height:1.6">Someone (hopefully you) asked to reset the back office password.</p>
  <p><a href="${link}" style="display:inline-block;background:#4A2545;color:#fff;padding:14px 24px;border-radius:10px;text-decoration:none;font-family:Arial,sans-serif;font-weight:bold">Choose a new password</a></p>
  <p style="font-size:14px;color:#6E5B6B;line-height:1.6">This link works once and expires in 30 minutes. If you didn't ask for this, ignore this email. Your password hasn't changed.</p>
</div>`,
      });
    } catch (err) {
      console.error('Admin reset email failed', err);
    }
  }
  return NextResponse.json({ ok: true });
}
