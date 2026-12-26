import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/adminAuth';
import { sbAdmin } from '@/lib/adminData';
import { ownerEmail } from '@/lib/mail';
import { clean } from '@/lib/support';
import { guideFor, reasonsOf } from '@/lib/forYou';
import { petNames } from '@/lib/drawer';
import { INTEREST_OPTIONS } from '@/lib/interestOptions';
import { MONTHLY_DAYS, MONTHLY_PERCENT, cleanInterests, guidesSent, listSubscribers, newMonthlyCode, removeSubscriber, saveGuidesSent, type Subscriber } from '@/lib/subscribers';
import { NEWS_FROM, monthlyHtml, resend, unsubscribeHeaders, type Parts } from '@/lib/subscriberEmails';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;
const LAST_SEND = 'newsletter_last';

const endsLabel = () => new Date(Date.now() + MONTHLY_DAYS * 86400_000).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'Europe/London' });
const csvCell = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;

export async function GET(req: NextRequest) {
  const unauthorized = requireAdmin(req);
  if (unauthorized) return unauthorized;
  const subs = await listSubscribers();

  if (req.nextUrl.searchParams.get('format') === 'csv') {
    const head = ['email', 'first_name', 'status', 'signed_up_from', 'interests', 'freebies', 'signed_up', 'confirmed', 'unsubscribed', 'welcome_code', 'consent'];
    const rows = subs.map(s => [s.email, s.firstName, s.status, s.source, (s.interests || []).join(' '), s.freebies.join(' '), s.createdAt, s.confirmedAt, s.unsubscribedAt, s.code, s.consent].map(csvCell).join(','));
    return new NextResponse([head.join(','), ...rows].join('\n'), {
      headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="kitee-subscribers-${new Date().toISOString().slice(0, 10)}.csv"` },
    });
  }

  // Which welcome codes have been used (a sign they bought).
  const codes = subs.map(s => s.code).filter(Boolean) as string[];
  const used = new Set<string>();
  for (let i = 0; i < codes.length; i += 200) {
    const { data } = await sbAdmin.from('discount_codes').select('code, uses_count').in('code', codes.slice(i, i + 200));
    (data || []).forEach((c: any) => { if ((c.uses_count || 0) > 0) used.add(c.code); });
  }
  const { data: last } = await sbAdmin.from('site_settings').select('value').eq('key', LAST_SEND).maybeSingle();
  return NextResponse.json({
    subscribers: subs.map(s => ({ ...s, reasons: reasonsOf(s), codeUsed: !!s.code && used.has(s.code) })),
    lastSend: last?.value ? JSON.parse(last.value) : null,
  });
}

export async function DELETE(req: NextRequest) {
  const unauthorized = requireAdmin(req);
  if (unauthorized) return unauthorized;
  const id = req.nextUrl.searchParams.get('id') || '';
  if (!/^[a-f0-9]{24}$/.test(id)) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  await removeSubscriber(id);
  return NextResponse.json({ ok: true });
}

// The monthly email: send a test to yourself, or send to everyone confirmed.
export async function POST(req: NextRequest) {
  const unauthorized = requireAdmin(req);
  if (unauthorized) return unauthorized;
  const body = await req.json().catch(() => ({}));
  const subject = clean(body.subject, 150);
  const text = clean(body.body, 20000);
  if (!subject || text.length < 10) return NextResponse.json({ error: 'Add a subject and a message first.' }, { status: 400 });

  const parts: Parts = Object.fromEntries(INTEREST_OPTIONS.map(o => [o.id, clean(body.parts?.[o.id], 5000)]).filter(([, v]) => v));
  const withGuide = body.addGuide === true;

  if (body.action === 'test') {
    const owner = await ownerEmail();
    if (!owner) return NextResponse.json({ error: 'Add your own email in Shop settings first, so the test has somewhere to go.' }, { status: 400 });
    const me: Subscriber = { id: '0'.repeat(24), email: owner, firstName: 'Tarrah', source: 'test', status: 'confirmed', consent: '', createdAt: '', freebies: [], interests: cleanInterests([body.as]) };
    const code = body.addCode ? { code: 'SEAT-TEST-SAMPLE', ends: endsLabel() } : undefined; // sample only, not a working code
    const { error } = await resend.emails.send({ from: NEWS_FROM, to: owner, subject: `[Test] ${subject}`, html: monthlyHtml(me, text, { code, parts, guide: withGuide ? guideFor(reasonsOf(me)) : undefined, pet: 'Biscuit' }) });
    if (error) return NextResponse.json({ error: `The test didn’t send: ${error.message}` }, { status: 502 });
    return NextResponse.json({ ok: true, sentTo: owner });
  }

  if (body.action !== 'send') return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  const group = clean(body.group, 20) || 'all';
  // A short extra only goes to people who agreed to extras, not just the monthly email.
  const extra = body.extra === true;
  const to = (await listSubscribers()).filter(s => s.status === 'confirmed' && (!extra || !!s.extras) &&
    (group === 'all' ? true : group === 'none' ? !reasonsOf(s).length : reasonsOf(s).some(r => r === group)));
  if (!to.length) return NextResponse.json({ error: 'Nobody confirmed is in that group yet, so there’s no one to send to.' }, { status: 400 });
  const ends = endsLabel();
  const expires = new Date(Date.now() + MONTHLY_DAYS * 86400_000).toISOString();

  const pets = await petNames().catch(() => new Map<string, string>());
  const had = withGuide ? await guidesSent() : null;

  let sent = 0;
  const failed: string[] = [];
  for (let i = 0; i < to.length; i += 100) {
    const chunk = to.slice(i, i + 100);
    // One code per person, made just before their email goes.
    const codes = body.addCode ? chunk.map(() => newMonthlyCode()) : [];
    if (codes.length) {
      const { error: codeErr } = await sbAdmin.from('discount_codes').insert(codes.map(code => ({
        code, type: 'percent', value: MONTHLY_PERCENT, active: true, max_uses: 1, expires_at: expires,
      })));
      if (codeErr) { failed.push(...chunk.map(s => s.email)); continue; }
    }
    const guides = chunk.map(s => had ? guideFor(reasonsOf(s), had.get(s.id)) : undefined);
    const { error } = await resend.batch.send(chunk.map((s, j) => ({
      from: NEWS_FROM, to: s.email, subject, html: monthlyHtml(s, text, { code: codes[j] ? { code: codes[j], ends } : undefined, parts, guide: guides[j], pet: pets.get(s.id) }), headers: unsubscribeHeaders(s),
    })));
    if (error) { failed.push(...chunk.map(s => s.email)); continue; }
    sent += chunk.length;
    await saveGuidesSent(chunk.flatMap((s, j) => guides[j] ? [{ id: s.id, slugs: [...(had?.get(s.id) ?? []), guides[j]!.guide.slug] }] : [])).catch(e => console.error('Could not note the guides sent', e));
  }
  const now = new Date().toISOString();
  await sbAdmin.from('site_settings').upsert({ key: LAST_SEND, value: JSON.stringify({ subject, at: now, sent, failed: failed.length, group, code: !!body.addCode }), updated_at: now }, { onConflict: 'key' });
  return NextResponse.json({ ok: failed.length === 0, sent, failed: failed.length });
}
