import Link from 'next/link';

export default function NotFound() {
  return (
    <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '20px', padding: '120px 24px 60px', textAlign: 'center' }}>
      <div className="eyebrow" style={{ justifyContent: 'center' }}>404</div>
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '40px', fontWeight: 600, color: 'var(--cream)' }}>We couldn&apos;t find that page</h1>
      <p style={{ color: 'var(--cream-dim)', maxWidth: '420px' }}>It may have moved, or the link might be mistyped.</p>
      <Link href="/shop" className="btn-gold">Back to the Shop</Link>
    </div>
  );
}
