import Link from 'next/link';

// Shop home: points people who can't find quite the right thing to /custom.
export default function CustomWorkBand() {
  return (
    <section className="cwb">
      <div className="container cwb-inner">
        <div>
          <div className="eyebrow">Custom work</div>
          <h2>Can’t find quite the right fit? <em>I’ll make it for you.</em></h2>
          <p>Custom websites, business apps and personal tools, built around how you actually work. Fixed quotes, plain-English updates, and you own what I make.</p>
          <div className="cwb-ctas"><Link href="/custom" className="btn-gold">Tell me your idea</Link><Link href="/custom/estimate" className="btn-outline">What would it cost?</Link></div>
        </div>
      </div>
      <style>{`
        .cwb { padding: 64px 0; }
        .cwb-inner { display: flex; justify-content: center; }
        .cwb-inner > div { flex: 0 1 860px; min-width: 0; padding: 64px clamp(20px, 5vw, 64px) 36px; display: flex; flex-direction: column; align-items: center; gap: 4px; border: 1px solid var(--gold); border-radius: 160px 160px 18px 18px; text-align: center; background: var(--card-bg); box-shadow: var(--card-shadow); }
        .cwb h2 { font-family: var(--font-display); font-weight: 600; font-size: clamp(28px, 3.6vw, 40px); line-height: 1.15; color: var(--cream); margin: 10px 0; }
        .cwb h2 em { color: var(--gold-pure); }
        [data-theme="light"] .cwb h2 em { color: var(--gold); }
        .cwb p { color: var(--cream-dim); max-width: 560px; margin: 0 auto; line-height: 1.6; }
        .cwb-ctas { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; margin-top: 22px; }
      `}</style>
    </section>
  );
}
