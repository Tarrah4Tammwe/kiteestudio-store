import { NextRequest, NextResponse } from 'next/server';
import { clientIp, consume } from '@/lib/rateLimit';
import { classify, recordVisit } from '@/lib/traffic';

export const dynamic = 'force-dynamic';
const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|pingdom|monitor|facebookexternalhit|embedly/i;

// One count per visit, sent by components/VisitBeacon.tsx. Nothing personal
// is stored: just the day's totals by source and organic landing page.
export async function POST(req: NextRequest) {
  const ok = new NextResponse(null, { status: 204 });
  if (BOT.test(req.headers.get('user-agent') || '')) return ok;
  const body = await req.json().catch(() => null);
  const path = typeof body?.path === 'string' ? body.path.split('?')[0].slice(0, 200) : '';
  if (!path.startsWith('/') || path.startsWith('/admin') || path.startsWith('/api')) return ok;
  const limit = await consume('visit', clientIp(req), 30, 60 * 60 * 1000);
  if (limit.limited) return ok;
  const source = classify(String(body.ref || '').slice(0, 500), String(body.utm || '').slice(0, 60));
  await recordVisit(source, path).catch(() => {});
  return ok;
}
