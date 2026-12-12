import { NextRequest, NextResponse } from 'next/server';
import { ADMIN_COOKIE, SESSION_MAX_AGE, createSessionToken, setOverridePassword } from '@/lib/adminAuth';
import { consumeResetToken } from '@/lib/adminReset';

// Sets a new back office password from an emailed reset link, then signs in.
export async function POST(req: NextRequest) {
  const { token, newPassword } = await req.json();
  if (!newPassword || String(newPassword).length < 8) {
    return NextResponse.json({ error: 'Your new password needs at least 8 characters.' }, { status: 400 });
  }
  if (!(await consumeResetToken(token))) {
    return NextResponse.json({ error: 'This reset link has expired or was already used. Ask for a new one.' }, { status: 400 });
  }
  await setOverridePassword(String(newPassword));
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE, createSessionToken(), {
    httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', path: '/', maxAge: SESSION_MAX_AGE,
  });
  return res;
}
