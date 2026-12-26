import { downloadUrl, openUrl } from './downloadToken';
import { webApp } from './webApps';
import { welcomeHtml, type Welcome } from './welcome';

const esc = (s: string) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

// One template for the purchase email and the admin "resend" action.
// hasFile=false -> product has no file attached yet: customer is told it is
// on the way instead of receiving nothing (the old behaviour).
export function buildDeliveryEmail(opts: { orderId: string; productName: string; customerName?: string | null; hasFile: boolean; slug?: string | null; welcome?: Welcome | null }) {
  const first = esc(opts.customerName?.split(' ')[0] || 'there');
  const name = esc(opts.productName);
  const cta = opts.hasFile
    ? `<a href="${downloadUrl(opts.orderId)}" style="display:inline-block;background:#D4AF37;color:#0F1117;font-family:'Courier New',monospace;font-size:11px;letter-spacing:0.15em;text-transform:uppercase;padding:16px 32px;text-decoration:none;margin-bottom:32px;">Download Now →</a>`
    : '';
  // iPhones and iPads won't run a downloaded app, so these also open in the browser.
  const openHere = opts.hasFile && webApp(opts.slug)
    ? `<div style="border:1px solid #D4AF37;padding:20px 22px;margin:0 0 32px;"><p style="font-size:16px;line-height:1.7;margin:0 0 14px;"><strong style="color:#D4AF37;">On an iPhone or iPad?</strong> Use this button instead. It opens in your browser, and we’ll show you how to keep it on your Home Screen. After the first time it doesn’t need the internet.</p><a href="${openUrl(opts.orderId, opts.slug!)}" style="display:inline-block;border:1px solid #D4AF37;color:#D4AF37;font-family:'Courier New',monospace;font-size:12px;letter-spacing:0.12em;text-transform:uppercase;padding:14px 24px;text-decoration:none;">Open on iPhone or iPad →</a></div>`
    : '';
  const body = opts.hasFile
    ? `Thank you for your purchase. Your copy of <strong style="color:#D4AF37;">${name}</strong> is ready to download.`
    : `Thank you for your purchase of <strong style="color:#D4AF37;">${name}</strong>. Your file is being prepared and will reach you in a separate email within 24 hours.`;
  const footnote = opts.hasFile
    ? 'Keep this email safe — this is your personal download link and you can use it to re-download your file any time.'
    : 'No action needed — we have your order.';

  return {
    subject: opts.hasFile ? `Your download: ${opts.productName}` : `Order confirmed: ${opts.productName}`,
    html: `
<div style="font-family:Georgia,serif;max-width:560px;margin:0 auto;padding:40px 20px;background:#330B26;color:#F0E8D8;">
  <img src="https://kiteestudio.com/images/brand/kitee-header-gold.png" alt="KiTee Studio" width="96" height="56" style="display:block;height:56px;width:auto;margin-bottom:14px;border:0;">
  <div style="font-size:13px;color:#8A7060;margin-bottom:32px;letter-spacing:0.1em;text-transform:uppercase;">${opts.hasFile ? 'Your Download Is Ready' : 'Order Confirmed'}</div>
  <p style="font-size:16px;line-height:1.7;margin-bottom:24px;">Hi ${first},<br><br>${body}</p>
  ${cta}
  ${openHere}
  ${welcomeHtml(opts.welcome || null)}
  <p style="font-size:13px;color:#8A7060;line-height:1.6;">${footnote}<br><br>Need help? <a href="${(process.env.NEXT_PUBLIC_URL || 'https://kiteestudio.com')}/contact" style="color:#D4AF37;">Message us here</a> and we'll reply within 2 working days. (Replies to this email aren't read.)</p>
  <div style="border-top:1px solid #2A2A2A;margin-top:40px;padding-top:20px;font-size:11px;color:#4A4A4A;font-family:'Courier New',monospace;letter-spacing:0.08em;">KiTee Studio · kiteestudio.com</div>
</div>`,
  };
}
