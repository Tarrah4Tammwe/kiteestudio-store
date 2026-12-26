'use client';
import { saleIsOn } from '@/lib/sale';
import { COMMITTEE_NAME } from '@/lib/committee';
import Link from 'next/link';
import LocalPrice from '@/components/LocalPrice';
import Image from 'next/image';
import { useCart } from '@/lib/cartContext';
import { useEffect, useState } from 'react';
import { readOffer, clearOffer } from '@/lib/readerOfferClient';
import { bestOffer, orderTotal, bundlesFor, seriesFor, seriesPercent, type PricedItem } from '@/lib/bundles';
import { sectionLabel } from '@/lib/catalog';
import { PRODUCTS } from '@/lib/products';
import CartSuggestions from '@/components/CartSuggestions';

export default function CartPage() {
  const { items, total: savedTotal, removeItem, addItem, hasItem } = useCart();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [unavailable, setUnavailable] = useState<string[]>([]);
  const [consent, setConsent] = useState(false);
  const [codeInput, setCodeInput] = useState('');
  const [codeMsg, setCodeMsg] = useState('');
  const [discount, setDiscount] = useState<{ code: string; type: 'percent' | 'fixed' | 'early'; value: number } | null>(null);
  // The subscribers' early sale code: kept on this device until the sale opens.
  const [earlyCode, setEarlyCode] = useState('');

  // Today's real prices from the shop (the cart in this browser may be days
  // old), so the offer shown here is exactly what checkout charges.
  const [quote, setQuote] = useState<Record<string, PricedItem & { buyable?: boolean }>>({});
  // Bundle partners are priced too, so "Goes with" only offers ones on sale now.
  const partnerSlugs = items.flatMap(i => [...bundlesFor(i.product.slug).flatMap(b => b.slugs), ...(seriesFor(i.product.slug)?.slugs ?? [])]).filter(s => !items.some(i => i.product.slug === s));
  const slugKey = [...new Set([...items.map(i => i.product.slug), ...partnerSlugs])].join(',');
  useEffect(() => {
    if (!slugKey) return;
    fetch('/api/cart/quote', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ slugs: slugKey.split(','), code: earlyCode }) })
      .then(r => r.json())
      .then(d => setQuote(Object.fromEntries((d.items || []).map((i: PricedItem) => [i.slug, i]))))
      .catch(() => {});
  }, [slugKey, earlyCode]);

  const priced: PricedItem[] = items.map(i => quote[i.product.slug] ?? { slug: i.product.slug, name: i.product.name, fullPrice: i.product.fullPrice ?? i.product.price, salePrice: i.product.salePrice ?? null });
  const total = priced.length ? priced.reduce((s, i) => s + Math.round(i.fullPrice * 100), 0) / 100 : savedTotal;
  // One offer per order, never stacked: the one that saves the most.
  const { best, others } = bestOffer(priced, discount && discount.type !== 'early' ? { code: discount.code, type: discount.type, value: discount.value } : null);
  const discountAmount = best.saving;
  const payable = Math.max(0, Math.round((total - discountAmount) * 100) / 100);
  const codeNotUsed = discount && best.kind !== 'code';

  async function openEarly(code: string) {
    try {
      const res = await fetch('/api/discounts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code }) });
      const d = await res.json();
      if (d.valid && d.type === 'early') { setEarlyCode(d.code); localStorage.setItem('kt-early', d.code); }
      else localStorage.removeItem('kt-early'); // a finished early window is not an error to show
    } catch { /* they can type it in */ }
  }

  // The email link is /cart?code=..., so nothing needs typing.
  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get('code') || localStorage.getItem('kt-early');
    if (code) openEarly(code);
  }, []);
  const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2));
  const fullOf = (slug: string, fallback: number) => quote[slug]?.fullPrice ?? fallback;

  // "Goes with": what to add next to save, either a pair's missing half or
  // another from a series that's already in the cart.
  const pairNudges = items.flatMap(i => bundlesFor(i.product.slug).flatMap(b => {
    const missing = b.slugs.filter(s => !hasItem(s));
    if (missing.length !== 1) return [];
    const partner = PRODUCTS.find(p => p.slug === missing[0]);
    return partner && quote[partner.slug]?.buyable ? [{ partner, eyebrow: saleIsOn() ? `Goes with your order · ${b.percent}% off the usual price` : `Goes with your order · ${b.percent}% off both`, why: b.why, button: `Add and save ${b.percent}%` }] : [];
  }));
  const seriesNudges = items.flatMap(i => {
    const series = seriesFor(i.product.slug);
    if (!series) return [];
    const have = series.slugs.filter(s => hasItem(s)).length;
    const next = seriesPercent(have + 1);
    const partner = series.slugs.filter(s => !hasItem(s) && quote[s]?.buyable).map(s => PRODUCTS.find(p => p.slug === s)).find(Boolean);
    if (!partner || next <= seriesPercent(have)) return [];
    return [{ partner, eyebrow: `${series.name} · ${have + 1} ${series.one}s save ${next}%${saleIsOn() ? ' off the usual price' : ''}`, why: `Add one more ${series.one} and ${have === 1 ? 'both' : `all ${have + 1}`} are ${next}% off.`, button: `Add and save ${next}%` }];
  });
  const saleOnly = (list: PricedItem[]) => list.reduce((s, i) => s + Math.round((i.salePrice ?? i.fullPrice) * 100), 0) / 100;
  // What a bundle saves beyond the sale prices, when both could apply.
  const beatsSaleBy = best.kind === 'bundle' && others.some(o => o.kind === 'sale') ? Math.round((saleOnly(priced) - orderTotal(priced, best)) * 100) / 100 : 0;
  // Only suggest something that really lowers the price of what they'd pay
  // (a shop-wide sale can already beat it).
  const nudges = [...seriesNudges, ...pairNudges]
    .filter((n, i, all) => all.findIndex(m => m.partner.slug === n.partner.slug) === i)
    .flatMap(n => {
      const next = [...priced, quote[n.partner.slug]];
      const offer = bestOffer(next).best;
      if (offer.kind !== 'bundle') return [];
      // During a sale, "25% off" alone would overstate it: say the extra
      // saving in pounds, on top of what the sale already gives.
      if (saleOnly(next) >= next.reduce((s, i) => s + i.fullPrice, 0)) return [n];
      const extra = fmt(Math.round((saleOnly(next) - orderTotal(next, offer)) * 100) / 100);
      return [{ ...n, button: `Add and save £${extra} more`, why: `${n.why} Together with what’s in your cart it comes to £${fmt(orderTotal(next, offer))}, which is £${extra} less than the sale prices.` }];
    })
    .slice(0, 2);

  // A guide reader's saved code applies itself, so there's nothing to copy or remember.
  useEffect(() => {
    const o = readOffer();
    if (!o) return;
    fetch('/api/discounts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: o.code }) })
      .then(r => r.json())
      .then(d => {
        if (d.valid) { setDiscount(d2 => d2 ?? { code: d.code, type: d.type, value: d.value }); setCodeMsg(''); }
        else clearOffer();
      })
      .catch(() => {});
  }, []);

  async function applyCode() {
    const code = codeInput.trim();
    if (!code) return;
    setCodeMsg('');
    try {
      const res = await fetch('/api/discounts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code }) });
      const data = await res.json();
      if (data.valid && data.type === 'early') { setEarlyCode(data.code); localStorage.setItem('kt-early', data.code); setCodeInput(''); }
      else if (data.valid) { setDiscount({ code: data.code, type: data.type, value: data.value }); setCodeInput(''); }
      else { setDiscount(null); setCodeMsg(data.error || 'Invalid or expired code'); }
    } catch { setCodeMsg('Could not check that code. Please try again.'); }
  }

  async function checkout() {
    if (!consent) { setError('Please tick the box above to continue.'); return; }
    setLoading(true); setError(''); setUnavailable([]);
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slugs: items.map(i => i.product.slug), code: discount?.code, earlyCode: earlyCode || undefined, consent }),
      });
      const data = await res.json();
      if (data.url) { window.location.href = data.url; return; }
      setError(data.error || 'Something went wrong. Please try again.');
      if (Array.isArray(data.unavailable)) setUnavailable(data.unavailable);
      setLoading(false);
    } catch { setError('Something went wrong. Please try again.'); setLoading(false); }
  }

  return (
    <>
      <div className="page-header">
        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <div className="eyebrow">Checkout</div>
          <h1>Your Cart</h1>
        </div>
      </div>

      <div style={{ padding: '48px 0 96px', background: 'var(--black)', minHeight: '60vh' }}>
        <div className="container">
          {items.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '80px 0' }}>
              <p style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontStyle: 'italic', fontSize: '22px', color: 'var(--cream-dim)', marginBottom: '28px' }}>Your cart is empty</p>
              {earlyCode && <p style={{ fontSize: '16px', color: 'var(--cream)', marginBottom: '28px' }}>Early access is saved. Add something and the sale price shows here.</p>}
              <Link href="/shop" className="btn-gold">Browse the Shop</Link>
              <p style={{ fontSize: '16px', color: 'var(--cream-dim)', marginTop: '22px' }}>Not sure what you need? <Link href="/help-me-choose" style={{ color: 'var(--gold)', textDecoration: 'underline', textUnderlineOffset: '3px' }}>Tell us what&rsquo;s going on</Link>.</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: '48px' }} className="cart-layout">

              {/* Items */}
              <div>
                {items.map((item, i) => (
                  <div key={item.product.slug} style={{ display: 'flex', gap: '18px', alignItems: 'center', padding: '22px 0', borderBottom: '1px solid var(--border)', borderTop: i === 0 ? '1px solid var(--border)' : 'none' }}>
                    <div style={{ width: '64px', height: '64px', position: 'relative', flexShrink: 0, background: 'var(--plum)', border: '1px solid var(--border)' }}>
                      <Image src={item.product.image} alt={item.product.name} fill style={{ objectFit: 'cover' }} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 500, fontSize: '12px', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--gold)', marginBottom: '3px' }}>{sectionLabel(item.product)}</div>
                      <div style={{ fontFamily: 'var(--font-display)', fontSize: '20px', fontWeight: 600, color: 'var(--cream)', marginBottom: '2px' }}>{item.product.name}</div>
                      <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 500, fontSize: '12px', color: unavailable.includes(item.product.slug) ? 'var(--error)' : 'var(--cream-muted)', letterSpacing: '0.06em' }}>
                        {unavailable.includes(item.product.slug) ? 'Not available yet — please remove' : 'Digital product — instant download'}
                      </div>
                    </div>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: '24px', fontWeight: 600, color: 'var(--gold)', flexShrink: 0 }}>£{fmt(fullOf(item.product.slug, item.product.price))}</div>
                    <button onClick={() => removeItem(item.product.slug)} className="btn-remove">
                      Remove
                    </button>
                  </div>
                ))}

                {nudges.map(({ partner, eyebrow, why, button }) => (
                  <div key={partner.slug} className="bundle-nudge">
                    <div className="bundle-nudge-img"><Image src={partner.image} alt={partner.name} fill style={{ objectFit: 'cover' }} /></div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="bundle-nudge-eyebrow">{eyebrow}</div>
                      <div className="bundle-nudge-name"><Link href={`/products/${partner.slug}`}>{partner.name}</Link></div>
                      <p className="bundle-nudge-why">{why}</p>
                    </div>
                    <button onClick={() => addItem(partner)} className="btn-outline" style={{ flexShrink: 0 }}>{button}</button>
                  </div>
                ))}

                <CartSuggestions cart={items.map(i => i.product.slug)} leaveOut={nudges.map(n => n.partner.slug)} onAdd={addItem} />
              </div>

              {/* Summary */}
              <div style={{ position: 'sticky', top: 'calc(var(--nav-h) + 20px)', background: 'var(--plum-mid)', border: '1px solid var(--border-mid)', padding: '28px' }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 500, fontSize: '12px', letterSpacing: '0.25em', textTransform: 'uppercase', color: 'var(--gold)', marginBottom: '20px' }}>Order Summary</div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
                  {items.map(item => (
                    <div key={item.product.slug} style={{ display: 'flex', justifyContent: 'space-between', gap: '10px' }}>
                      <span style={{ fontSize: '13px', color: 'var(--cream-dim)', flex: 1 }}>{item.product.name}</span>
                      <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 500, fontSize: '13px', color: 'var(--cream)' }}>£{fmt(fullOf(item.product.slug, item.product.price))}</span>
                    </div>
                  ))}
                </div>

                {/* Discount code */}
                <div style={{ marginBottom: '18px' }}>
                  {discount ? (
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 500, fontSize: '12px', color: 'var(--gold)' }}>
                        {discount.code} · {discount.type === 'percent' ? `${discount.value}% off` : `£${fmt(discount.value)} off`}
                      </span>
                      <button onClick={() => setDiscount(null)} className="btn-remove">Remove</button>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <input
                        value={codeInput}
                        onChange={e => setCodeInput(e.target.value)}
                        onKeyDown={e => { if (e.key === 'Enter') applyCode(); }}
                        placeholder="Discount code"
                        aria-label="Discount code"
                        style={{ flex: 1, minWidth: 0, background: 'var(--black)', border: '1px solid var(--border-mid)', color: 'var(--cream)', padding: '10px 12px', fontFamily: 'var(--font-mono)', fontWeight: 500, fontSize: '12px', textTransform: 'uppercase' }}
                      />
                      <button onClick={applyCode} className="btn-outline" style={{ padding: '10px 14px' }}>Apply</button>
                    </div>
                  )}
                  {codeMsg && <p style={{ fontFamily: 'var(--font-mono)', fontWeight: 500, fontSize: '12px', color: 'var(--error)', marginTop: '8px' }}>{codeMsg}</p>}
                </div>

                {best.kind !== 'none' && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '10px', marginBottom: '10px' }}>
                    <span style={{ fontSize: '13px', color: 'var(--cream-dim)' }}>{best.kind === 'code' ? 'Discount' : best.label}</span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 500, fontSize: '13px', color: 'var(--gold)' }}>−£{fmt(discountAmount)}</span>
                  </div>
                )}
                {earlyCode && <p className="one-offer-note">Early access is on: sale prices for the {COMMITTEE_NAME}.</p>}
                {(codeNotUsed || others.length > 0) && (
                  <p className="one-offer-note">
                    {codeNotUsed && discount.type !== 'early'
                      ? <>Your code would save £{fmt(others.find(o => o.kind === 'code')?.saving ?? 0)}. {best.label.split(':')[0]} saves you more, so we’ve used that instead and kept your code for next time.</>
                      : beatsSaleBy > 0
                        ? <>This is £{fmt(beatsSaleBy)} cheaper than the sale prices, so we’ve used it instead of the sale.</>
                        : <>We’ve applied the offer that saves you the most.</>}
                    {' '}One offer per order.
                  </p>
                )}

                <div style={{ borderTop: '1px solid var(--border)', paddingTop: '18px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 500, fontSize: '12px', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--cream-dim)' }}>Total</span>
                  <span style={{ fontFamily: 'var(--font-display)', fontSize: '32px', fontWeight: 600, color: 'var(--gold)' }}>£{fmt(payable)} <LocalPrice gbp={payable} /></span>
                </div>

                {/* Digital content consent (UK Consumer Contracts Regulations) */}
                <label style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', marginBottom: '18px', cursor: 'pointer' }}>
                  <input type="checkbox" checked={consent} onChange={e => { setConsent(e.target.checked); if (e.target.checked) setError(''); }} style={{ marginTop: '3px', accentColor: 'var(--gold)', flexShrink: 0 }} />
                  <span style={{ fontSize: '12px', color: 'var(--cream-dim)', lineHeight: 1.6 }}>
                    I want instant access to my download. I understand that once the download link is sent I lose my 14-day right to cancel. I agree to the <Link href="/terms" style={{ textDecoration: 'underline' }}>terms</Link> and <Link href="/refunds" style={{ textDecoration: 'underline' }}>refund policy</Link>.
                  </span>
                </label>

                {error && <p style={{ fontFamily: 'var(--font-mono)', fontWeight: 500, fontSize: '12px', color: 'var(--error)', marginBottom: '14px' }}>{error}</p>}

                <button onClick={checkout} disabled={loading || !consent} className="btn-gold" style={{ width: '100%', padding: '16px', fontSize: '11px' }}>
                  {loading ? 'Redirecting...' : 'Checkout →'}
                </button>

                <p style={{ marginTop: '14px', fontFamily: 'var(--font-mono)', fontWeight: 500, fontSize: '12px', letterSpacing: '0.08em', color: 'var(--cream-muted)', textAlign: 'center', lineHeight: 1.6 }}>
                  Secure checkout via Stripe. Digital products, ready to download as soon as you pay.
                </p>

                <div style={{ marginTop: '18px', paddingTop: '16px', borderTop: '1px solid var(--border)' }}>
                  <Link href="/shop" className="cart-continue">
                    ← Continue shopping
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`@media (max-width: 900px) { .cart-layout { grid-template-columns: 1fr !important; } }
        .bundle-nudge { display: flex; gap: 18px; align-items: center; margin-top: 24px; padding: 18px; background: var(--plum-mid); border: 1px solid var(--border-mid); border-radius: 14px; }
        .bundle-nudge-img { width: 64px; height: 64px; position: relative; flex-shrink: 0; border-radius: 10px; overflow: hidden; border: 1px solid var(--border); }
        .bundle-nudge-eyebrow { font-family: var(--font-mono); font-weight: 500; font-size: 12px; letter-spacing: 0.14em; text-transform: uppercase; color: var(--gold); margin-bottom: 4px; }
        .bundle-nudge-name { font-family: var(--font-display); font-size: 20px; font-weight: 600; color: var(--cream); }
        .bundle-nudge-why { font-size: 14px; color: var(--cream-dim); line-height: 1.6; margin-top: 4px; }
        .one-offer-note { font-size: 12px; color: var(--cream-muted); line-height: 1.6; margin: 0 0 12px; }
        @media (max-width: 600px) { .bundle-nudge { flex-wrap: wrap; } .bundle-nudge .btn-outline { width: 100%; } }`}</style>
    </>
  );
}
