import { NextRequest, NextResponse } from 'next/server';
import { clientIp, consume } from '@/lib/rateLimit';
import { createReaderCode, READER_PERCENT } from '@/lib/readerOffer';
import { getGuide } from '@/lib/guides';

// Creates a guide reader's single-use code when they click through from a
// guide to the tool it recommends.
export async function POST(req: NextRequest) {
  let guide = '';
  try { guide = String((await req.json())?.guide || ''); } catch { /* empty body */ }
  if (!getGuide(guide)) return NextResponse.json({ error: 'Unknown guide' }, { status: 400 });

  const limit = await consume('reader-offer-ip', clientIp(req), 4, 24 * 3600_000);
  if (limit.limited) return NextResponse.json({ error: 'Too many requests' }, { status: 429 });

  try {
    const { code, expires } = await createReaderCode();
    return NextResponse.json({ code, percent: READER_PERCENT, expires });
  } catch {
    return NextResponse.json({ error: 'Could not create a code' }, { status: 500 });
  }
}
