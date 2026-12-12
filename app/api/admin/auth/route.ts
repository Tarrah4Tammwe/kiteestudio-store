import { NextRequest, NextResponse } from 'next/server';
import { ADMIN_COOKIE, SESSION_MAX_AGE, createSessionToken, verifyAdminPassword } from '@/lib/adminAuth';
import { clear, clientIp, hit, isLimited } from '@/lib/rateLimit';

// Login lockout, shared across all server instances (see lib/rateLimit.ts):
//  - 5 wrong passwords per IP address per 15 minutes
//  - 30 wrong passwords in total per 15 minutes, from anywhere, which stops
//    someone spreading guesses across many addresses. If that ever locks the
//    owner out, the "Forgot your password?" link still works.
const WINDOW_MS = 15 * 60 * 1000;
const PER_IP = 5;
const GLOBAL = 30;

export async function POST(req: NextRequest) {
  const ip = clientIp(req);

  const [mine, all] = await Promise.all([
    isLimited('login-ip', ip, PER_IP),
    isLimited('login-all', 'all', GLOBAL),
  ]);
  if (mine.limited || all.limited) {
    const retryAfterSec = Math.max(mine.retryAfterSec, all.retryAfterSec, 60);
    return NextResponse.json(
      { error: 'Too many attempts. Try again in a few minutes, or use "Forgot your password?".' },
      { status: 429, headers: { 'Retry-After': String(retryAfterSec) } }
    );
  }

  const { password } = await req.json().catch(() => ({ password: '' }));

  if (typeof password === 'string' && await verifyAdminPassword(password)) {
    await clear('login-ip', ip);
    const res = NextResponse.json({ ok: true });
    res.cookies.set(ADMIN_COOKIE, createSessionToken(), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: SESSION_MAX_AGE,
    });
    return res;
  }

  await Promise.all([hit('login-ip', ip, WINDOW_MS), hit('login-all', 'all', WINDOW_MS)]);
  return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
}

// Sign out: clears the session cookie.
export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE, '', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', path: '/', maxAge: 0 });
  return res;
}
