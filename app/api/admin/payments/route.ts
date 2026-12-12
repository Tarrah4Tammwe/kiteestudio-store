import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/adminAuth';
import { sbAdmin } from '@/lib/adminData';
import { fulfilSession } from '@/lib/fulfil';
import { connectWebhook, missedSessions, webhookCheck } from '@/lib/payments';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const unauthorized = requireAdmin(req);
  if (unauthorized) return unauthorized;
  const [webhook, missed] = await Promise.all([webhookCheck(), missedSessions().catch(() => [])]);
  return NextResponse.json({ webhook, missed });
}

// "Send missed orders": saves the orders and emails the downloads.
export async function POST(req: NextRequest) {
  const unauthorized = requireAdmin(req);
  if (unauthorized) return unauthorized;
  const missed = await missedSessions();
  let orders = 0, emailed = 0;
  const problems: string[] = [];
  for (const s of missed) {
    try {
      const r = await fulfilSession(s.id);
      orders += r.orders; emailed += r.emailed; problems.push(...r.problems);
      if (r.status === 'locked') problems.push(`A checkout from ${s.email} was started earlier but didn't finish saving. Ask for help to clear it.`);
    } catch (e: any) { problems.push(`${s.email}: ${e?.message}`); }
  }
  return NextResponse.json({ checked: missed.length, orders, emailed, problems });
}

// "Connect payments": sets up the Stripe webhook automatically.
export async function PUT(req: NextRequest) {
  const unauthorized = requireAdmin(req);
  if (unauthorized) return unauthorized;
  try {
    const current = await webhookCheck();
    const { data: saved } = await sbAdmin.from('site_settings').select('key').eq('key', 'stripe_webhook_secret').maybeSingle();
    if (current.ok && saved) return NextResponse.json({ webhook: current });
    return NextResponse.json({ webhook: await connectWebhook() });
  } catch (e: any) {
    return NextResponse.json({ error: `Couldn’t connect Stripe: ${e?.message}` }, { status: 500 });
  }
}
