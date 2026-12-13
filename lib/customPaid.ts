import type Stripe from 'stripe';
import { Resend } from 'resend';
import { EMAIL_FROM, SITE_URL, ownerEmail } from './mail';
import { emailButton, emailWrap, gbp, markPaid } from './customOrders';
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
  const owner = await ownerEmail();
  if (!owner) return;
  await resend.emails.send({
    from: EMAIL_FROM, to: owner,
    subject: `${order.name} paid ${part === 'deposit' ? 'their deposit' : 'in full'} (${gbp(session.amount_total || 0)})`,
    html: emailWrap(`<p style="font-size:16px;line-height:1.6"><strong>${esc(order.name)}</strong> just paid ${part === 'deposit' ? 'the deposit' : 'the final payment'} of <strong>${gbp(session.amount_total || 0)}</strong> for their custom ${esc(order.kind.toLowerCase())}.${part === 'deposit' ? ' Time to start!' : ' All done. Remember to hand everything over.'}</p>
      ${emailButton(`${SITE_URL}/admin#/custom/${order.id}`, 'Open the project')}`),
  }).catch(() => {});
}
