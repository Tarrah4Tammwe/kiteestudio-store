import type Stripe from 'stripe';
import { Resend } from 'resend';
import { EMAIL_FROM, SITE_URL, ownerEmail } from './mail';
import { emailButton, emailWrap, markPaid, money, projectToken } from './customOrders';
import { TERMS_VERSION } from './clientTerms';
import { esc } from './support';

const resend = new Resend(process.env.RESEND_API_KEY!);

// A custom work deposit or final payment came in through Stripe: move the
// project along and let Tarrah know. Runs once per payment.
export async function notifyCustomPayment(session: Stripe.Checkout.Session) {
  const id = session.metadata?.custom_id;
  const part = session.metadata?.part;
  if (!id || (part !== 'deposit' && part !== 'balance') || session.payment_status !== 'paid') return;
  const { changed, order } = await markPaid(id, part, session.id, session.amount_total || 0);
  if (!changed || !order) return;
  const paid = money(session.amount_total || 0, order.quote?.currency);
  if (part === 'deposit') {
    // The client's copy: a receipt plus a link to the exact terms version they accepted.
    const v = order.acceptance?.termsVersion || TERMS_VERSION;
    await resend.emails.send({
      from: EMAIL_FROM, to: order.email, subject: 'Your project is booked ✦',
      html: emailWrap(`<p style="font-size:16px;line-height:1.6">Hi ${esc(order.name.split(' ')[0])},<br><br>Thank you, your deposit of <strong>${paid}</strong> is in and your project is booked. I’ll be in touch about our kickoff call.<br><br>For your records, you agreed to the <a href="${SITE_URL}/custom/terms?v=${encodeURIComponent(v)}">KiTee Studio Client Agreement (version ${esc(v)})</a> and the quote on your project page.</p>
        ${emailButton(`${SITE_URL}/custom/project?t=${encodeURIComponent(projectToken(order.id))}`, 'Open your project page')}
        <p style="font-size:15px;line-height:1.6">Tarrah, KiTee Studio</p>`),
    }).catch(() => {});
  }
  const owner = await ownerEmail();
  if (!owner) return;
  await resend.emails.send({
    from: EMAIL_FROM, to: owner,
    subject: `${order.name} paid ${part === 'deposit' ? 'their deposit' : 'in full'} (${paid})`,
    html: emailWrap(`<p style="font-size:16px;line-height:1.6"><strong>${esc(order.name)}</strong> just paid ${part === 'deposit' ? 'the deposit' : 'the final payment'} of <strong>${paid}</strong> for their custom ${esc(order.kind.toLowerCase())}.${part === 'deposit' ? ' Time to start!' : ' All done. Remember to hand everything over.'}</p>
      ${emailButton(`${SITE_URL}/admin#/custom/${order.id}`, 'Open the project')}`),
  }).catch(() => {});
}
