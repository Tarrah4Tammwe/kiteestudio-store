'use client';
import Link from 'next/link';
import LocalPrice from '@/components/LocalPrice';
import Image from 'next/image';
import { useCart } from '@/lib/cartContext';
import { useEffect, useState } from 'react';
import { readOffer, clearOffer } from '@/lib/readerOfferClient';

export default function CartPage() {
  const { items, total, removeItem } = useCart();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [unavailable, setUnavailable] = useState<string[]>([]);
  const [consent, setConsent] = useState(false);
  const [codeInput, setCodeInput] = useState('');
  const [codeMsg, setCodeMsg] = useState('');
  const [discount, setDiscount] = useState<{ code: string; type: 'percent' | 'fixed'; value: number } | null>(null);

  const discountAmount = !discount ? 0
    : discount.type === 'percent' ? Math.round(total * Math.min(discount.value, 100)) / 100
    : Math.min(discount.value, total);
  const payable = Math.max(0, Math.round((total - discountAmount) * 100) / 100);
  const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2));

  // A guide reader's saved 10% applies itself, so there's nothing to copy or remember.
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
      if (data.valid) { setDiscount({ code: data.code, type: data.type, value: data.value }); setCodeInput(''); }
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
        body: JSON.stringify({ slugs: items.map(i => i.product.slug), code: discount?.code, consent }),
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
              <Link href="/shop" className="btn-gold">Browse the Shop</Link>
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
                      <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 500, fontSize: '12px', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--gold)', marginBottom: '3px' }}>{item.product.categoryLabel}</div>
                      <div style={{ fontFamily: 'var(--font-display)', fontSize: '20px', fontWeight: 600, color: 'var(--cream)', marginBottom: '2px' }}>{item.product.name}</div>
                      <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 500, fontSize: '12px', color: unavailable.includes(item.product.slug) ? 'var(--error)' : 'var(--cream-muted)', letterSpacing: '0.06em' }}>
                        {unavailable.includes(item.product.slug) ? 'Not available yet — please remove' : 'Digital product — instant download'}
                      </div>
                    </div>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: '24px', fontWeight: 600, color: 'var(--gold)', flexShrink: 0 }}>£{item.product.price}</div>
                    <button onClick={() => removeItem(item.product.slug)} className="btn-remove">
                      Remove
                    </button>
                  </div>
                ))}
              </div>

              {/* Summary */}
              <div style={{ position: 'sticky', top: 'calc(var(--nav-h) + 20px)', background: 'var(--plum-mid)', border: '1px solid var(--border-mid)', padding: '28px' }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 500, fontSize: '12px', letterSpacing: '0.25em', textTransform: 'uppercase', color: 'var(--gold)', marginBottom: '20px' }}>Order Summary</div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
                  {items.map(item => (
                    <div key={item.product.slug} style={{ display: 'flex', justifyContent: 'space-between', gap: '10px' }}>
                      <span style={{ fontSize: '13px', color: 'var(--cream-dim)', flex: 1 }}>{item.product.name}</span>
                      <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 500, fontSize: '13px', color: 'var(--cream)' }}>£{item.product.price}</span>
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

                {discount && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                    <span style={{ fontSize: '13px', color: 'var(--cream-dim)' }}>Discount</span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 500, fontSize: '13px', color: 'var(--gold)' }}>−£{fmt(discountAmount)}</span>
                  </div>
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
                  Secure checkout via Stripe. Digital products, delivered by email.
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

      <style>{`@media (max-width: 900px) { .cart-layout { grid-template-columns: 1fr !important; } }`}</style>
    </>
  );
}
