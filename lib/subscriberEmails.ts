import { PARCELS, parcelMonth } from './parcels';
import { COMMITTEE, COMMITTEE_NAME } from './committee';
import { Resend } from 'resend';
import { EMAIL_FROM, SITE_URL } from './mail';
import { esc } from './support';
import { freeFor, guideFor, reasonsInWords, reasonsOf } from './forYou';
import { getFreebie } from './freebies';
import type { Guide } from './guides';
import { INTEREST_OPTIONS, type ReasonId } from './interestOptions';
import { MONTHLY_PERCENT, WELCOME_DAYS, welcomePercent, subToken, type Subscriber } from './subscribers';

const resend = new Resend(process.env.RESEND_API_KEY!);

// Subscriber emails come from Tarrah by name, on the shop's sending address.
const address = EMAIL_FROM.match(/<([^>]+)>/)?.[1] || EMAIL_FROM;
export const NEWS_FROM = `Tarrah at KiTee Studio <${address}>`;

export const unsubscribeUrl = (s: Subscriber) => `${SITE_URL}/unsubscribe?t=${encodeURIComponent(subToken(s.id))}`;
export const drawerUrl = (s: Subscriber) => `${SITE_URL}/shelf/open?t=${encodeURIComponent(subToken(s.id))}`;
const oneClickUrl = (s: Subscriber) => `${SITE_URL}/api/unsubscribe?t=${encodeURIComponent(subToken(s.id))}`;

// Lets Gmail and Apple Mail show their own "Unsubscribe" button (one click).
export const unsubscribeHeaders = (s: Subscriber) => ({
  'List-Unsubscribe': `<${oneClickUrl(s)}>`,
  'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
});

export function wrap(body: string, s: Subscriber | null) {
  const foot = s
    ? `You're getting this because you joined the ${COMMITTEE_NAME} at kiteestudio.com. <a href="${drawerUrl(s)}" style="color:#8A7A86">Open your ${COMMITTEE} drawer</a> (this link is just for you). <a href="${unsubscribeUrl(s)}" style="color:#8A7A86">Unsubscribe</a> any time, in one click.`
    : 'KiTee Studio · kiteestudio.com';
  return `<div style="font-family:Georgia,serif;max-width:560px;margin:0 auto;padding:32px 20px;color:#2B1F2A">
  <div style="font-size:22px;color:#4A2545;margin-bottom:20px">KiTee Studio ✦</div>${body}
  <div style="border-top:1px solid #EADFD3;margin-top:32px;padding-top:16px;font-size:12px;line-height:1.6;color:#8A7A86;font-family:Arial,sans-serif">${foot}</div></div>`;
}

const button = (href: string, label: string) =>
  `<a href="${href}" style="display:inline-block;margin:8px 0;background:#4A2545;color:#fff;padding:14px 22px;border-radius:10px;text-decoration:none;font-family:Arial,sans-serif;font-weight:bold">${label}</a>`;

const P = '<p style="font-size:16px;line-height:1.6">';
const hi = (s: Subscriber) => `Hi${s.firstName ? ` ${esc(s.firstName)}` : ''},`;

// Step 1: please confirm. Nothing else is sent until they click.
export async function sendConfirmEmail(s: Subscriber, freebieId?: string) {
  const f = freebieId ? getFreebie(freebieId) : undefined;
  const link = `${SITE_URL}/subscribe/confirm?t=${encodeURIComponent(subToken(s.id))}${f ? `&f=${f.id}` : ''}`;
  return resend.emails.send({
    from: NEWS_FROM, to: s.email,
    subject: f ? `Confirm your email to get the ${f.title}` : `One tap and you’re on the ${COMMITTEE_NAME}`,
    html: wrap(`<p style="font-size:16px;line-height:1.6">${hi(s)}</p>
      <p style="font-size:16px;line-height:1.6">One tap to confirm it's you${f ? `, and your <strong>${esc(f.title)}</strong> is on its way` : ''}. You'll also get a ${welcomePercent(s)}% welcome code for the shop, and a room of your own with a pet in charge.</p>
      <p>${button(link, 'Yes, confirm my email')}</p>
      <p style="font-size:14px;line-height:1.6;color:#6B5A66">Didn't sign up? Just ignore this email and you won't hear from us.</p>`, null),
  });
}

// Step 2: confirmed. The freebie and their welcome code.
export async function sendWelcomeEmail(s: Subscriber, freebieId?: string) {
  const f = freebieId ? getFreebie(freebieId) : undefined;
  // What to start with: two free things and a guide, on whatever brought them here.
  const reasons = reasonsOf(s);
  const free = freeFor(s, []).yours.filter(x => x.id !== f?.id && !(x.type === 'Your plan'));
  const guide = guideFor(reasons)?.guide;
  const start = [...free.filter(x => x.type !== 'Guide').slice(0, 2), ...(guide ? free.filter(x => x.id === `guide-${guide.slug}`) : [])];
  const why = s.interests?.length ? `You said ${reasonsInWords(reasons)} brought you here, so I'd start with these. They're all free.` : 'Three free things to start with:';
  const ends = new Date(Date.now() + WELCOME_DAYS * 86400_000).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
  return resend.emails.send({
    from: NEWS_FROM, to: s.email, headers: unsubscribeHeaders(s),
    subject: f ? `Your ${f.title} (and a little welcome gift)` : `${s.firstName ? `${s.firstName}, welcome` : 'Welcome'} to the ${COMMITTEE_NAME}`,
    html: wrap(`<p style="font-size:16px;line-height:1.6">${hi(s)}</p>
      <p style="font-size:16px;line-height:1.6">Thank you for confirming. I'm Tarrah, and I make KiTee Studio's tools: built by a neurodivergent brain, for every brain.</p>
      ${f ? `<p style="font-size:16px;line-height:1.6">Here's your <strong>${esc(f.title)}</strong>. Print it, or keep it on your phone for the days you need it.</p>
      <p>${button(`${SITE_URL}${f.file}`, `Download the ${esc(f.title)}`)}</p>` : ''}
      ${s.code ? `<p style="font-size:16px;line-height:1.6">${f ? "And a" : "Here's a"} welcome gift: <strong>${welcomePercent(s)}% off</strong> anything in the shop with this code, until ${ends}.</p>
      <p style="font-size:22px;letter-spacing:2px;font-family:Courier,monospace;background:#F6EEE3;border:1px dashed #B8893B;padding:12px 16px;display:inline-block;border-radius:8px">${esc(s.code)}</p>` : ''}
      ${f ? `<p style="font-size:16px;line-height:1.6">${esc(f.next.line)} <a href="${SITE_URL}${f.next.href}" style="color:#4A2545">${esc(f.next.label)} →</a></p>` : ''}
      ${P}You also have a room of your own now. Every ${COMMITTEE} needs a Chair, so your first job is choosing which pet gets it. Your drawer is where you'll find the door, along with new products a week early and a vote on what I make next. The link is just for you.</p>
      <p>${button(drawerUrl(s), 'Open my drawer')}</p>
      ${P}${why}</p>
      ${start.map(x => `<p style="font-size:16px;line-height:1.5;margin:0 0 14px"><a href="${SITE_URL}${x.href}" style="color:#4A2545;font-weight:bold">${esc(x.name)}</a><br>${esc(x.line)}</p>`).join('')}
      ${s.interests?.length ? '' : `${P}Tell me what brings you here, at the top of your drawer, and I'll fit it all to you.</p>`}
      ${P}You'll hear from me once a month, plus a short extra when something new comes out. No spam, ever.</p>
      <p style="font-size:16px;line-height:1.6">Tarrah ✦</p>`, s),
  });
}

// Asked for at /shelf/drawer.
export async function sendDrawerLink(s: Subscriber) {
  return resend.emails.send({
    from: NEWS_FROM, to: s.email, headers: unsubscribeHeaders(s),
    subject: `Your ${COMMITTEE} drawer link`,
    html: wrap(`<p style="font-size:16px;line-height:1.6">${hi(s)}</p>
      <p style="font-size:16px;line-height:1.6">Here's the link you asked for. It's just for you, and it keeps the drawer open on whatever device you use it on.</p>
      <p>${button(drawerUrl(s), 'Open my drawer')}</p>
      <p style="font-size:14px;line-height:1.6;color:#6B5A66">Didn't ask for this? You can ignore it.</p>`, s),
  });
}

// The monthly email (written in Admin › KiTee CommitTee). Plain paragraphs only.
// Everyone gets the main message; under it, each person gets the parts written
// for what brought them here, then a guide that fits, and
// word from the pet in their room. One email each, whatever they picked.
export type Parts = Partial<Record<ReasonId, string>>;
export type MonthlyExtras = { code?: { code: string; ends: string }; parts?: Parts; guide?: { guide: Guide; picked: boolean } | null; pet?: string };

const paragraphs = (text: string) => text.trim().split(/\n{2,}/).map(p =>
  `<p style="font-size:16px;line-height:1.7;white-space:pre-wrap">${esc(p).replace(/(https:\/\/[^\s<]+)/g, '<a href="$1" style="color:#4A2545">$1</a>')}</p>`).join('');

export function monthlyHtml(s: Subscriber, body: string, { code, parts = {}, guide, pet }: MonthlyExtras = {}) {
  const reasons = reasonsOf(s);
  const theirs = INTEREST_OPTIONS.filter(o => reasons.includes(o.id) && parts[o.id]?.trim()).map(o => paragraphs(parts[o.id]!)).join('');
  const guideBox = guide ? `<div style="background:#F6EEE3;border-radius:12px;padding:18px 20px;margin:22px 0">
      <p style="font-size:14px;margin:0 0 6px;color:#6B5A66;font-family:Arial,sans-serif">${guide.picked ? 'A guide I picked for you' : 'A guide for this month'}</p>
      <p style="font-size:20px;line-height:1.3;margin:0 0 8px"><a href="${SITE_URL}/guides/${guide.guide.slug}?utm_source=email" style="color:#4A2545">${esc(guide.guide.title)}</a></p>
      <p style="font-size:16px;line-height:1.6;margin:0">${esc(guide.guide.description)}</p></div>` : '';
  const codeBox = code ? `${P}Your ${COMMITTEE} code this month: <strong>${MONTHLY_PERCENT}% off</strong> anything in the shop, until ${esc(code.ends)}. It's just for you and works once.</p>
      <p style="font-size:22px;letter-spacing:2px;font-family:Courier,monospace;background:#F6EEE3;border:1px dashed #B8893B;padding:12px 16px;display:inline-block;border-radius:8px">${esc(code.code)}</p>` : '';
  const ask = guide !== undefined && !reasons.length ? `${P}Want these to fit you better? <a href="${drawerUrl(s)}" style="color:#4A2545">Tell me what brings you here</a> at the top of your drawer.</p>` : '';
  const parcel = PARCELS.find(p => p.id === new Date().toISOString().slice(0, 7));
  const seat = `${P}${parcel ? `${parcelMonth(parcel)}’s parcel for your room has come. ` : ''}${pet ? `${esc(pet)} is keeping your seat warm.` : 'Your room is still waiting for you to pick its pet.'} <a href="${drawerUrl(s)}" style="color:#4A2545">${pet ? 'Pop in and say hello' : 'Go and choose'}</a>.</p>`;
  return wrap(`${P}${hi(s)}</p>${paragraphs(body)}${theirs}${guideBox}${codeBox}${ask}${seat}${P}Tarrah ✦</p>`, s);
}

export { resend };
