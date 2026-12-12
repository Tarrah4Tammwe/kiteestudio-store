import type { ReactNode } from 'react';

// Shared layout for the policy pages (privacy, terms, refunds, contact).
export default function LegalPage({ eyebrow, title, updated, children }: { eyebrow: string; title: string; updated?: string; children: ReactNode }) {
  return (
    <>
      <div className="page-header">
        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <div className="eyebrow">{eyebrow}</div>
          <h1>{title}</h1>
          {updated && <p>Last updated {updated}</p>}
        </div>
      </div>
      <section style={{ padding: '48px 0 96px', background: 'var(--black)' }}>
        <div className="container">
          <div className="legal-prose">{children}</div>
        </div>
      </section>
      <style>{`
        .legal-prose { max-width: 720px; color: var(--cream-dim); font-size: 15px; line-height: 1.85; }
        .legal-prose h2 { font-family: var(--font-display); font-weight: 400; font-size: 26px; color: var(--cream); margin: 40px 0 12px; }
        .legal-prose p, .legal-prose ul { margin-bottom: 16px; }
        .legal-prose ul { padding-left: 20px; }
        .legal-prose li { margin-bottom: 6px; }
        .legal-prose a { color: var(--gold); text-decoration: underline; }
        .legal-prose strong { color: var(--cream); font-weight: 600; }
      `}</style>
    </>
  );
}
