import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/adminAuth';
import { loadAdminProducts, sbAdmin } from '@/lib/adminData';
import { missedSessions, webhookCheck } from '@/lib/payments';
import { ownerEmail } from '@/lib/mail';
import { countWaiting } from '@/lib/customOrders';
import { listTasks } from '@/lib/tasks';
import { organicSummary } from '@/lib/traffic';
import { GUIDES, publishedGuides } from '@/lib/guides';

export const dynamic = 'force-dynamic';

type Need = { id: string; tone: 'urgent' | 'warn' | 'info'; title: string; detail: string; action: string; target: string };

const paid = (o: any) => o.status === 'complete' || o.status === 'completed';
const pence = (o: any) => Number(o.amount_paid ?? o.amount ?? 0) || 0;

// Everything the Today screen needs in one call: sales numbers, the
// "Needs you" list, latest orders and a quick health check.
export async function GET(req: NextRequest) {
  const unauthorized = requireAdmin(req);
  if (unauthorized) return unauthorized;

  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

  const [products, { data: monthOrders }, { data: latest }, { data: codes }, webhook, missed, owner, { count: openSupport }, openCustom, tasks] = await Promise.all([
    loadAdminProducts(),
    sbAdmin.from('orders').select('id, amount, amount_paid, status, created_at').gte('created_at', startOfMonth),
    sbAdmin.from('orders').select('id, stripe_session_id, customer_name, customer_email, product_name, product_id, amount, amount_paid, status, created_at').order('created_at', { ascending: false }).limit(40),
    sbAdmin.from('discount_codes').select('id, code, active, expires_at, uses_count'),
    webhookCheck(),
    missedSessions().catch(() => []),
    ownerEmail(),
    sbAdmin.from('site_settings').select('key', { count: 'exact', head: true }).like('key', 'support_open:%'),
    countWaiting().catch(() => 0),
    listTasks().catch(() => []),
  ]);
  const traffic = await organicSummary(now).catch(() => null);

  const month = (monthOrders || []).filter(paid);
  const today = month.filter((o: any) => o.created_at >= startOfDay);

  const live = products.filter(p => p.status === 'live');
  const needs: Need[] = [];

  if (missed.length) needs.push({
    id: 'missed', tone: 'urgent',
    title: `${missed.length} paid order${missed.length === 1 ? '' : 's'} never got a download email`,
    detail: `${missed.slice(0, 3).map(m => m.email).join(', ')}${missed.length > 3 ? '…' : ''}. One click saves the order${missed.length === 1 ? '' : 's'} and sends the download${missed.length === 1 ? '' : 's'}.`,
    action: 'Send them now', target: 'send-missed',
  });

  if (openSupport) needs.push({
    id: 'support', tone: 'urgent',
    title: `${openSupport} customer message${openSupport === 1 ? '' : 's'} waiting for a reply`,
    detail: 'Reply from the Support page. They get your answer by email.',
    action: 'Open support', target: 'support',
  });

  if (openCustom) needs.push({
    id: 'custom', tone: 'urgent',
    title: `${openCustom} custom work enquir${openCustom === 1 ? 'y' : 'ies'} waiting for you`,
    detail: 'New project ideas or replies from clients. Reply, send a quote, or send a kind no.',
    action: 'Open custom orders', target: 'custom',
  });

  if (!webhook.ok) needs.push({
    id: 'webhook', tone: 'warn',
    title: 'Stripe isn’t telling the shop about payments',
    detail: `${webhook.problem} Downloads still go out from the thank-you page, but buyers who close it early can miss theirs. One click fixes it in Shop settings.`,
    action: 'Fix it', target: 'settings',
  });

  if (!owner) needs.push({
    id: 'owner', tone: 'warn',
    title: 'Add your email address',
    detail: 'So you can reset your password and hear about new customer messages. It’s private and never shown to customers.',
    action: 'Add it', target: 'settings',
  });

  const noFile = live.filter(p => !p.file);
  if (noFile.length) needs.push({
    id: 'no-file', tone: 'urgent',
    title: `${noFile.length} live product${noFile.length === 1 ? ' has' : 's have'} no download file`,
    detail: `Buyers get an "on its way" email instead of their file. ${noFile.slice(0, 4).map(p => p.name).join(', ')}${noFile.length > 4 ? '…' : ''}`,
    action: 'Add files', target: 'products:missing-file',
  });

  // Orders whose product still has no file (customer is waiting).
  const fileByDbId = new Map(products.filter(p => p.dbId).map(p => [p.dbId!, !!p.file]));
  const waiting = (latest || []).filter((o: any) => paid(o) && (!o.product_id || fileByDbId.get(o.product_id) === false));
  if (waiting.length) needs.push({
    id: 'waiting', tone: 'urgent',
    title: `${waiting.length} order${waiting.length === 1 ? ' is' : 's are'} waiting for a file`,
    detail: 'Add the file to the product, then press "Resend download email" on the order.',
    action: 'Open order', target: `order:${waiting[0].stripe_session_id || waiting[0].id}`,
  });

  const noPhoto = live.filter(p => p.missing.includes('main photo'));
  if (noPhoto.length) needs.push({
    id: 'no-photo', tone: 'warn',
    title: noPhoto.length === 1 ? `${noPhoto[0].name} uses a placeholder photo` : `${noPhoto.length} live products use a placeholder photo`,
    detail: 'Google Shopping and buyers prefer a real product photo.',
    action: 'Add photo', target: `product:${noPhoto[0].slug}`,
  });

  const soon = Date.now() + 3 * 86400_000;
  for (const c of codes || []) {
    if (!c.active || !c.expires_at || /^(WELCOME|SUBS|SEAT)-/.test(String(c.code))) continue;
    const t = new Date(c.expires_at).getTime();
    if (t > Date.now() && t < soon) needs.push({
      id: `code-${c.id}`, tone: 'info',
      title: `${c.code} ends ${new Date(c.expires_at).toLocaleDateString('en-GB', { weekday: 'long' })}`,
      detail: `Used ${c.uses_count || 0} time${c.uses_count === 1 ? '' : 's'}. Keep it going or let it end.`,
      action: 'Open codes', target: 'codes',
    });
  }

  const notSetUp = products.filter(p => !p.dbId);
  if (notSetUp.length) needs.push({
    id: 'setup', tone: 'info',
    title: `${notSetUp.length} product${notSetUp.length === 1 ? ' is' : 's are'} not set up in Admin yet`,
    detail: 'One click sets them up so you can change prices and add download files.',
    action: 'Set them up', target: 'setup',
  });

  return NextResponse.json({
    stats: {
      today: today.reduce((s: number, o: any) => s + pence(o), 0),
      month: month.reduce((s: number, o: any) => s + pence(o), 0),
      monthOrders: new Set(month.map((o: any) => o.id)).size,
      live: live.length,
      total: products.length,
    },
    needs,
    tasks,
    latest: (latest || []).slice(0, 6),
    health: {
      payments: webhook.ok,
      emails: !!process.env.RESEND_API_KEY,
      openSupport: openSupport || 0,
      openCustom: openCustom || 0,
      feedCount: live.filter(p => p.price > 0).length,
      organic: organicHealth(traffic, live, now),
    },
  });
}

// Organic growth: the shop's top priority (Tarrah, 15 Dec 2026). Visits we
// earn from search, AI assistants and Pinterest, plus the two things that
// grow them: fresh guides and products search engines can understand.
function organicHealth(t: Awaited<ReturnType<typeof organicSummary>> | null, live: { seoTitle: string; seoDescription: string; name: string; slug: string }[], now: Date) {
  const guides = publishedGuides();
  const last = guides[0]?.published || null;
  const daysSinceGuide = last ? Math.floor((now.getTime() - new Date(`${last}T00:00:00Z`).getTime()) / 864e5) : null;
  const today = now.toISOString().slice(0, 10);
  const nextGuide = GUIDES.filter(g => g.published > today).sort((a, b) => a.published.localeCompare(b.published))[0]?.published || null;
  const missingSeo = live.filter(p => !p.seoTitle || !p.seoDescription).map(p => p.name);
  const change = t && t.organicPrev > 0 ? Math.round((t.organic - t.organicPrev) / t.organicPrev * 100) : null;
  // Green: growing, a guide in the last 14 days and every product described.
  // Amber: one of those slipping. Red: no guide for 3+ weeks or visits falling hard.
  const guideOk = daysSinceGuide !== null && daysSinceGuide <= 14;
  const status: 'good' | 'watch' | 'act' =
    (daysSinceGuide === null || daysSinceGuide > 21 || (change !== null && change <= -30)) ? 'act'
    : (guideOk && missingSeo.length === 0 && (change === null || change >= 0)) ? 'good' : 'watch';
  return {
    status, visits: t?.organic ?? 0, visitsPrev: t?.organicPrev ?? 0, change, allVisits: t?.visits ?? 0,
    bySource: t?.bySource ?? [], topPages: t?.topPages ?? [], daily: t?.daily ?? [], tracking: !!t?.tracking,
    guides: guides.length, daysSinceGuide, nextGuide, missingSeo: missingSeo.slice(0, 10), missingSeoCount: missingSeo.length,
  };
}
