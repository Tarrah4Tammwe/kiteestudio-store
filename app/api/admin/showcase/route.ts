import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { Resend } from 'resend';
import { requireAdmin } from '@/lib/adminAuth';
import { IMAGES_BUCKET, ensureBuckets, safeFileName, sbAdmin } from '@/lib/adminData';
import { EMAIL_FROM, SITE_URL } from '@/lib/mail';
import { clean, esc, isEmail } from '@/lib/support';
import { emailButton, emailWrap, getOrder, newId, reviewToken, saveOrder, type CustomOrder } from '@/lib/customOrders';
import { canPortfolio, canReview, emptyShowcase, safeUrl } from '@/lib/showcase';

export const dynamic = 'force-dynamic';
const resend = new Resend(process.env.RESEND_API_KEY!);
const reviewLink = (id: string) => `${SITE_URL}/custom/review?t=${encodeURIComponent(reviewToken(id))}`;
// Saving from here shouldn't hide a message the client is still waiting on.
const stillWaiting = (o: CustomOrder) => (o.messages.at(-1)?.from === 'client' ? undefined : false);

export async function GET(req: NextRequest) {
  const unauthorized = requireAdmin(req);
  if (unauthorized) return unauthorized;
  const o = await getOrder(req.nextUrl.searchParams.get('id') || '');
  if (!o) return NextResponse.json({ error: 'Project not found' }, { status: 404 });
  return NextResponse.json({ showcase: o.showcase || emptyShowcase(), link: reviewLink(o.id) });
}

export async function POST(req: NextRequest) {
  const unauthorized = requireAdmin(req);
  if (unauthorized) return unauthorized;
  const body = await req.json().catch(() => ({}));

  // Work made outside the order form, e.g. for a friend.
  if (body.action === 'add-project') {
    const name = clean(body.name, 120);
    const email = clean(body.email, 200).toLowerCase();
    if (!name) return NextResponse.json({ error: 'Add their name.' }, { status: 400 });
    if (!isEmail(email)) return NextResponse.json({ error: 'Check their email address.' }, { status: 400 });
    const now = new Date().toISOString();
    const o: CustomOrder = {
      id: newId(), name, email, kind: clean(body.kind, 60) || 'Website and back office platform',
      budget: 'Added by you', timeline: 'Finished', link: '', description: '', files: [],
      stage: 'delivered', createdAt: now, updatedAt: now, messages: [],
      quote: null, deposit: null, balance: null, note: '', showcase: emptyShowcase(),
    };
    await saveOrder(o);
    return NextResponse.json({ id: o.id });
  }

  const o = await getOrder(String(body.id || ''));
  if (!o) return NextResponse.json({ error: 'Project not found' }, { status: 404 });
  const s = o.showcase || emptyShowcase();
  o.showcase = s;
  let warning: string | undefined;

  switch (body.action) {
    case 'kind': {
      const kind = clean(body.kind, 60);
      if (!kind) return NextResponse.json({ error: 'Type what kind of project it is.' }, { status: 400 });
      o.kind = kind;
      await saveOrder(o, stillWaiting(o));
      return NextResponse.json({ showcase: s, kind });
    }
    case 'upload': {
      const name = safeFileName(String(body.filename || 'picture'));
      if (!/\.(jpe?g|png|webp)$/i.test(name)) return NextResponse.json({ error: 'Pictures must be JPG, PNG or WebP.' }, { status: 400 });
      await ensureBuckets();
      // A random folder name, so a picture can't be guessed before it's published.
      const path = `work/${newId()}/${name}`;
      const { data, error } = await sbAdmin.storage.from(IMAGES_BUCKET).createSignedUploadUrl(path);
      if (error || !data) return NextResponse.json({ error: error?.message || 'Could not start the upload' }, { status: 500 });
      return NextResponse.json({ uploadUrl: data.signedUrl, publicUrl: sbAdmin.storage.from(IMAGES_BUCKET).getPublicUrl(path).data.publicUrl });
    }
    case 'save': {
      const d = body.details || {};
      s.title = clean(d.title, 100); s.summary = clean(d.summary, 1500);
      s.anonTitle = clean(d.anonTitle, 100); s.anonSummary = clean(d.anonSummary, 1500);
      const url = clean(d.url, 300);
      if (url && !safeUrl(url)) return NextResponse.json({ error: 'That website address doesn’t look right.' }, { status: 400 });
      s.url = url;
      const base = sbAdmin.storage.from(IMAGES_BUCKET).getPublicUrl('work/').data.publicUrl;
      s.images = (Array.isArray(body.images) ? body.images : []).slice(0, 12)
        .filter((i: any) => typeof i?.url === 'string' && i.url.startsWith(base))
        .map((i: any) => ({ url: i.url as string, anonSafe: i.anonSafe === true }));
      await saveOrder(o);
      break;
    }
    case 'send': {
      if (!s.title || !s.summary) return NextResponse.json({ error: 'Add a project name and what you built, then save.' }, { status: 400 });
      if (!s.anonTitle) return NextResponse.json({ error: 'Add the unnamed title too, in case they’d rather not be named.' }, { status: 400 });
      s.askedAt = new Date().toISOString();
      await saveOrder(o);
      const { error } = await resend.emails.send({
        from: EMAIL_FROM, to: o.email, subject: 'Would you please leave me a review?',
        html: emailWrap(`<p style="font-size:16px;line-height:1.6">Hi ${esc(o.name.split(' ')[0])},</p>
          <p style="font-size:16px;line-height:1.6">I’ve loved building this for you. Would you please leave me a review? It really helps.</p>
          <p style="font-size:16px;line-height:1.6">You choose what gets shown, including nothing at all, and you can change your mind any time. Thank you!</p>
          ${emailButton(reviewLink(o.id), 'Open your private page')}
          <p style="font-size:16px;line-height:1.6">Tarrah, KiTee Studio</p>`),
      });
      if (error) warning = `The email didn’t send: ${error.message}. Copy the link and send it yourself.`;
      break;
    }
    case 'publish': {
      s.onPortfolio = body.portfolio === true && canPortfolio(s);
      s.onReview = body.review === true && canReview(s);
      await saveOrder(o, stillWaiting(o));
      revalidatePath('/custom');
      revalidatePath('/custom/estimate');
      revalidatePath('/custom/work/[slug]', 'page');
      revalidatePath('/sitemap.xml');
      break;
    }
    default:
      return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  }
  return NextResponse.json({ showcase: s, warning });
}
