import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/adminAuth';
import { loadAdminProducts, sbAdmin } from '@/lib/adminData';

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

  const [products, { data: monthOrders }, { data: latest }, { data: codes }] = await Promise.all([
    loadAdminProducts(),
    sbAdmin.from('orders').select('id, amount, amount_paid, status, created_at').gte('created_at', startOfMonth),
    sbAdmin.from('orders').select('id, stripe_session_id, customer_name, customer_email, product_name, product_id, amount, amount_paid, status, created_at').order('created_at', { ascending: false }).limit(40),
    sbAdmin.from('discount_codes').select('id, code, active, expires_at, uses_count'),
  ]);

  const month = (monthOrders || []).filter(paid);
  const today = month.filter((o: any) => o.created_at >= startOfDay);

  const live = products.filter(p => p.status === 'live');
  const needs: Need[] = [];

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
    if (!c.active || !c.expires_at) continue;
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
    latest: (latest || []).slice(0, 6),
    health: {
      payments: !!process.env.STRIPE_SECRET_KEY && !!process.env.STRIPE_WEBHOOK_SECRET,
      emails: !!process.env.RESEND_API_KEY,
      feedCount: live.filter(p => p.price > 0).length,
    },
  });
}
