'use client';
import { COMMITTEE, COMMITTEE_NAME } from '@/lib/committee';
import { INTEREST_OPTIONS, type ReasonId } from '@/lib/interestOptions';
import { unzipSync, zipSync } from 'fflate';
import React, { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { OWNER_KEY } from '@/components/VisitBeacon';
import { PEOPLE } from '@/lib/people';
import { SHELVES, WISH_CHOICES, type DrawerItem, type Pick, type Vote } from '@/lib/shelf';

// ─── KiTee Studio back office ────────────────────────────────────────────────
// One place to run the shop: Today (what needs you), Products (everything
// about a product, including the customer's download file), Orders (resend,
// fresh link, refund), Discount codes and Shop settings.
// Design: https://claude.ai/artifact/NT8ewpYiCAkkjg9p8ZCv8W

type View =
  | { name: 'today' }
  | { name: 'products'; filter?: string }
  | { name: 'product'; slug: string }
  | { name: 'orders' }
  | { name: 'order'; key: string }
  | { name: 'codes' }
  | { name: 'support' }
  | { name: 'thread'; id: string }
  | { name: 'custom' }
  | { name: 'project'; id: string }
  | { name: 'subscribers' }
  | { name: 'shelf' }
  | { name: 'referrals' }
  | { name: 'settings' };

type Need = { id: string; tone: 'urgent' | 'warn' | 'info'; title: string; detail: string; action: string; target: string };
type Today = {
  stats: { today: number; month: number; monthOrders: number; live: number; total: number };
  needs: Need[];
  tasks: Task[];
  latest: Order[];
  health: { payments: boolean; emails: boolean; feedCount: number; openSupport?: number; openCustom?: number; organic?: Organic };
};
type Organic = {
  status: 'good' | 'watch' | 'act'; visits: number; visitsPrev: number; change: number | null; allVisits: number;
  bySource: { source: string; label: string; visits: number }[]; topPages: { path: string; visits: number }[];
  daily: { date: string; organic: number }[]; tracking: boolean;
  guides: number; daysSinceGuide: number | null; nextGuide: string | null; missingSeo: string[]; missingSeoCount: number;
};
type Task = {
  id: string; title: string; why: string; steps: string[]; link: string; linkLabel: string; chat: string;
  due: string; dueTime: string; area: string; kind: 'do' | 'review'; from: string;
  status: 'todo' | 'checking' | 'done' | 'cancelled'; answer: '' | 'approved' | 'changes';
  tarrahNote: string; sentBack: string; doneAt: string | null; confirmedAt: string | null;
  proofs?: { path: string; name: string; at: string }[];
};
type AdminProduct = {
  slug: string; dbId: string | null; name: string; tagline: string; description: string;
  image: string; gallery: string[]; features: string[]; seoTitle: string; seoDescription: string;
  productType: string; categoryLabel: string; status: 'live' | 'coming-soon' | 'early'; earlyUntil?: string;
  price: number; basePrice: number | null; salePrice: number | null; file: string | null;
  edited: boolean; missing: string[];
};
type Order = {
  id: string; stripe_session_id: string | null; customer_email: string; customer_name: string | null;
  product_name: string; product_id: string | null; amount: number | null; amount_paid: number | null;
  status: string; created_at: string; download_count?: number;
};
type Code = {
  id: string; code: string; type: 'percent' | 'fixed'; value: number; max_uses: number | null;
  uses_count: number | null; expires_at: string | null; active: boolean;
};

// ─── helpers ─────────────────────────────────────────────────────────────────
const money = (pence: number | null | undefined) => `£${((Number(pence) || 0) / 100).toFixed(2)}`;
const pounds = (n: number | null | undefined) => (n == null ? '' : `£${Number(n).toFixed(2).replace(/\.00$/, '')}`);
const ago = (d: string) => {
  const mins = Math.round((Date.now() - new Date(d).getTime()) / 60000);
  if (mins < 60) return mins <= 1 ? 'just now' : `${mins} minutes ago`;
  const h = Math.round(mins / 60);
  if (h < 24) return `${h} hour${h === 1 ? '' : 's'} ago`;
  const days = Math.round(h / 24);
  return days === 1 ? 'yesterday' : days < 14 ? `${days} days ago` : new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};
const when = (d: string) => new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const orderKey = (o: Order) => o.stripe_session_id || o.id;
const paid = (o: Order) => o.status === 'complete' || o.status === 'completed';

class Unauthorized extends Error {}
async function api<T = any>(url: string, init?: RequestInit & { json?: unknown }): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: init?.json !== undefined ? { 'Content-Type': 'application/json' } : init?.headers,
    body: init?.json !== undefined ? JSON.stringify(init.json) : init?.body,
  });
  if (res.status === 401) throw new Unauthorized();
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.error) throw new Error(data.error || `Something went wrong (${res.status})`);
  return data as T;
}

function viewToHash(v: View) {
  switch (v.name) {
    case 'product': return `#/products/${v.slug}`;
    case 'products': return v.filter ? `#/products?show=${v.filter}` : '#/products';
    case 'order': return `#/orders/${encodeURIComponent(v.key)}`;
    case 'thread': return `#/support/${v.id}`;
    case 'project': return `#/custom/${v.id}`;
    default: return `#/${v.name}`;
  }
}
function hashToView(h: string): View {
  const [path, query] = h.replace(/^#\/?/, '').split('?');
  const [a, b] = path.split('/');
  if (a === 'products' && b) return { name: 'product', slug: b };
  if (a === 'products') return { name: 'products', filter: new URLSearchParams(query || '').get('show') || undefined };
  if (a === 'orders' && b) return { name: 'order', key: decodeURIComponent(b) };
  if (a === 'support' && b) return { name: 'thread', id: b };
  if (a === 'custom' && b) return { name: 'project', id: b };
  if (a === 'orders' || a === 'codes' || a === 'settings' || a === 'support' || a === 'custom' || a === 'subscribers' || a === 'referrals' || a === 'shelf') return { name: a } as View;
  return { name: 'today' };
}

// ─── styles ──────────────────────────────────────────────────────────────────
const CSS = `
.bo{position:fixed;inset:0;z-index:1000;overflow:auto;background:#FBF7F0;color:#2B1F2A;font-family:Inter,system-ui,-apple-system,'Segoe UI',sans-serif;font-size:15px;line-height:1.5}
.bo *{box-sizing:border-box}
.bo a{color:#4A2545}
.bo h1,.bo h2,.bo .serif{font-family:Fraunces,Georgia,'Times New Roman',serif}
.bo h1{margin:0;font-weight:400;font-size:34px;line-height:1.2}
.bo h2{margin:0 0 12px;font-weight:600;font-size:20px}
.bo-shell{display:flex;flex-wrap:wrap;min-height:100%}
.bo-nav{flex:1 1 220px;max-width:250px;background:#4A2545;color:#F6EEE3;padding:26px 16px;display:flex;flex-direction:column;gap:4px}
.bo-brand{font-family:Fraunces,Georgia,serif;font-size:22px;padding:0 10px 18px}
.bo-nav button{all:unset;cursor:pointer;display:flex;justify-content:space-between;align-items:center;padding:11px 12px;border-radius:10px;color:#F6EEE3}
.bo-nav button:hover{background:#5C2F55}
.bo-nav button[aria-current=page]{background:#6B3A63;color:#fff;font-weight:600}
.bo-nav button:focus-visible{outline:2px solid #E2B867}
.bo-pill{background:#E2B867;color:#2B1F2A;border-radius:99px;padding:1px 9px;font-size:12px;font-weight:600}
.bo-health{margin-top:auto;font-size:13px;line-height:1.7;color:#D9C8D5;padding:12px}
.bo-main{flex:999 1 560px;min-width:0;padding:34px 44px 60px;max-width:1200px}
.bo-row{display:flex;flex-wrap:wrap;gap:12px;align-items:center}
.bo-between{display:flex;flex-wrap:wrap;gap:14px;justify-content:space-between;align-items:flex-end}
.bo-card{background:#fff;border:1px solid #EADFD3;border-radius:16px;padding:22px}
.bo-stack{display:flex;flex-direction:column;gap:14px}
.bo-cols{display:flex;flex-wrap:wrap;gap:22px;align-items:flex-start}
.bo-cols>.wide{flex:3 1 440px;min-width:0}
.bo-cols>.narrow{flex:1 1 280px;min-width:0}
.bo-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:14px}
.bo-stat .k{font-size:13px;color:#6E5B6B}.bo-stat .v{font-family:Fraunces,Georgia,serif;font-size:30px;margin-top:4px}
.bo-muted{color:#6E5B6B;font-size:14px}
.bo-small{font-size:13px;color:#6E5B6B}
.bo-btn{all:unset;box-sizing:border-box;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:42px;padding:10px 16px;border-radius:10px;font-weight:600;font-size:14px;background:#fff;color:#4A2545;border:1px solid #D9CBBE;white-space:nowrap;text-align:center}
.bo-btn:hover{background:#F6EFE7}
.bo-btn:focus-visible{outline:2px solid #4A2545;outline-offset:2px}
.bo-btn.primary{background:#4A2545;color:#fff;border-color:#4A2545}
.bo-btn.primary:hover{background:#3A1C36}
.bo-btn.danger{color:#9A2A2A;border-color:#E3C3BC}
.bo-btn[disabled]{opacity:.55;cursor:default}
.bo-need{display:flex;gap:14px;align-items:center;padding:14px;border-radius:12px}
.bo-need.urgent{background:#FCEFE8}.bo-need.warn{background:#FBF3E2}.bo-need.info{background:#F1EEF6}
.bo-task{border:1px solid #EADFD3;border-radius:14px;padding:16px 16px 14px;background:#fff;display:flex;flex-direction:column;gap:8px}
.bo-task.late{border-color:#E7B9A6;background:#FFF8F4}
.bo-task.back{border:2px solid #C9782F}
.bo-task h3{margin:0;font-size:17px;font-weight:600;line-height:1.35;font-family:Inter,system-ui,sans-serif}
.bo-task ol{margin:2px 0 0;padding-left:22px;font-size:14px;line-height:1.6}
.bo-task .meta{display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:13px;color:#6E5B6B}
.bo-due{display:inline-block;font-size:12px;font-weight:700;padding:3px 10px;border-radius:99px;background:#F0EBE5;color:#4A3F45}
.bo-due.late{background:#9A2A2A;color:#fff}.bo-due.today{background:#C9782F;color:#fff}.bo-due.soon{background:#FBE7C8;color:#6B4510}
.bo-task.over,.bo-wait.over{outline:2px dashed #4A2545;outline-offset:2px}
.bo-shots{display:flex;flex-wrap:wrap;gap:8px;width:100%}
.bo-shot{position:relative;width:84px;height:84px;border-radius:10px;overflow:hidden;border:1px solid #D9CBBE;background:#F3E9DF;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:600}
.bo-shot img{width:100%;height:100%;object-fit:cover;display:block}
.bo-shot a{display:flex;width:100%;height:100%;align-items:center;justify-content:center}
.bo-shot button{all:unset;cursor:pointer;position:absolute;top:4px;right:4px;width:24px;height:24px;border-radius:99px;background:rgba(255,255,255,.95);text-align:center;line-height:24px;font-weight:700;color:#2B1F2A}
.bo-shot button:focus-visible{outline:2px solid #4A2545}
.bo-back{background:#FCEFE2;border-radius:10px;padding:10px 12px;font-size:14px}
.bo-sec{font-size:13px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:#6E5B6B;margin:18px 0 8px}
.bo-sum{cursor:pointer;font-weight:600;color:#4A2545;padding:8px 0}
.bo-wait{display:flex;flex-wrap:wrap;gap:10px;align-items:center;padding:10px 12px;border-radius:10px;background:#F1EEF6}
.bo-link{all:unset;cursor:pointer;color:#4A2545;text-decoration:underline;font-size:13px}
.bo-field{display:flex;flex-direction:column;gap:6px;font-size:14px;font-weight:600}
.bo-field input,.bo-field textarea,.bo-field select,.bo-input{font:inherit;font-weight:400;padding:11px 12px;border:1px solid #D9CBBE;border-radius:9px;background:#fff;color:#2B1F2A;width:100%}
.bo-field textarea{resize:vertical;min-height:110px}
.bo-field input:focus,.bo-field textarea:focus,.bo-input:focus{outline:2px solid #B8893B;outline-offset:0;border-color:#B8893B}
.bo-hint{font-weight:400;font-size:13px;color:#6E5B6B}
.bo-grid2{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px}
.bo-list{display:flex;flex-direction:column}
.bo-list>*{border-bottom:1px solid #F0E7DD}
.bo-list>*:last-child{border-bottom:0}
.bo-item{all:unset;box-sizing:border-box;cursor:pointer;display:flex;gap:14px;align-items:center;padding:12px 4px;width:100%}
.bo-item:hover{background:#FBF7F0}
.bo-item:focus-visible{outline:2px solid #4A2545}
.bo-thumb{width:56px;height:56px;border-radius:10px;object-fit:cover;background:#F3E9DF;flex:none}
.bo-tag{display:inline-block;font-size:12px;font-weight:600;padding:2px 9px;border-radius:99px;white-space:nowrap}
.bo-tag.live{background:#E3F0E0;color:#2F5A2A}.bo-tag.soon{background:#EFE7F4;color:#5A3A6B}
.bo-tag.bad{background:#FCE4DA;color:#8A3A1A}.bo-tag.ok{background:#E3F0E0;color:#2F5A2A}.bo-tag.grey{background:#F0EBE5;color:#5E5258}
.bo-tabs{display:flex;flex-wrap:wrap;gap:8px}
.bo-tabs button{all:unset;cursor:pointer;padding:8px 14px;border-radius:99px;border:1px solid #D9CBBE;font-size:14px;background:#fff}
.bo-tabs button[aria-pressed=true]{background:#4A2545;color:#fff;border-color:#4A2545}
.bo-photos{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:12px}
.bo-photo{position:relative;aspect-ratio:1/1;border-radius:10px;overflow:hidden;background:#F3E9DF}
.bo-photo img,.bo-photo video{width:100%;height:100%;object-fit:cover;display:block}
.bo-photo .bar{position:absolute;left:6px;right:6px;bottom:6px;display:flex;gap:6px;justify-content:space-between}
.bo-photo .bar button{all:unset;cursor:pointer;background:rgba(255,255,255,.92);border-radius:7px;padding:3px 8px;font-size:12px;font-weight:600;color:#2B1F2A}
.bo-drop{border:2px dashed #CDB8A8;border-radius:12px;padding:18px;text-align:center;color:#6E5B6B;font-size:14px;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px}
.bo-drop.over{background:#F6EFE7;border-color:#4A2545}
.bo-file{display:flex;flex-wrap:wrap;gap:12px;align-items:center;padding:14px;border-radius:12px}
.bo-file.ok{background:#EEF5EC}.bo-file.none{background:#FCEFE8}
.bo-radio{display:flex;gap:10px;align-items:center;padding:12px;border:1px solid #D9CBBE;border-radius:10px;cursor:pointer;font-weight:400}
.bo-radio.on{border:2px solid #4A2545;font-weight:600}
.bo-check li{list-style:none;padding:3px 0}
.bo-toast{position:fixed;left:50%;bottom:26px;transform:translateX(-50%);z-index:1100;padding:12px 20px;border-radius:12px;font-weight:600;box-shadow:0 8px 30px rgba(43,31,42,.18)}
.bo-toast.ok{background:#2F5A2A;color:#fff}.bo-toast.err{background:#8A2A2A;color:#fff}
.bo-dialog{position:fixed;inset:0;z-index:1050;background:rgba(43,31,42,.45);display:flex;align-items:center;justify-content:center;padding:20px}
.bo-dialog>div{background:#fff;border-radius:16px;padding:26px;max-width:460px;width:100%}
.bo-empty{padding:30px;text-align:center;color:#6E5B6B}
.bo-progress{height:6px;border-radius:99px;background:#EADFD3;overflow:hidden}.bo-progress>div{height:100%;background:#4A2545;transition:width .2s}
@media (max-width:700px){.bo-main{padding:22px 16px 50px}.bo-nav{max-width:none;flex-direction:row;flex-wrap:wrap;padding:12px}.bo-brand{width:100%;padding-bottom:6px}.bo-health{display:none}.bo h1{font-size:28px}}
`;

// ─── small building blocks ───────────────────────────────────────────────────
function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return <label className="bo-field">{label}{children}{hint && <span className="bo-hint">{hint}</span>}</label>;
}
function StatusTag({ s }: { s: string }) {
  if (s === 'early') return <span className="bo-tag ok">{COMMITTEE} first</span>;
  return s === 'live' ? <span className="bo-tag live">Live</span> : <span className="bo-tag soon">Coming soon</span>;
}
function Confirm({ title, body, yes, danger, onYes, onNo, busy }: { title: string; body: ReactNode; yes: string; danger?: boolean; busy?: boolean; onYes: () => void; onNo: () => void }) {
  return (
    <div className="bo-dialog" role="dialog" aria-modal="true" aria-label={title}>
      <div className="bo-stack">
        <h2 style={{ margin: 0 }}>{title}</h2>
        <div className="bo-muted">{body}</div>
        <div className="bo-row" style={{ justifyContent: 'flex-end' }}>
          <button className="bo-btn" onClick={onNo} disabled={busy}>Cancel</button>
          <button className={`bo-btn ${danger ? 'danger' : 'primary'}`} onClick={onYes} disabled={busy}>{busy ? 'Working…' : yes}</button>
        </div>
      </div>
    </div>
  );
}

// Uploads straight to Supabase Storage with a one-time signed URL.
function uploadWithProgress(url: string, file: File, onProgress: (pct: number) => void): Promise<void> {
  return new Promise((resolve, reject) => {
    const form = new FormData();
    form.append('cacheControl', '3600');
    form.append('', file);
    const xhr = new XMLHttpRequest();
    xhr.open('PUT', url);
    xhr.setRequestHeader('x-upsert', 'true');
    xhr.upload.onprogress = e => { if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100)); };
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error(`Upload failed (${xhr.status}). Please try again.`)));
    xhr.onerror = () => reject(new Error('Upload failed. Check your connection and try again.'));
    xhr.send(form);
  });
}

function DropZone({ label, accept, multiple, onFiles }: { label: string; accept?: string; multiple?: boolean; onFiles: (f: File[]) => void }) {
  const [over, setOver] = useState(false);
  return (
    <label
      className={`bo-drop${over ? ' over' : ''}`}
      onDragOver={e => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={e => { e.preventDefault(); setOver(false); const f = Array.from(e.dataTransfer.files || []); if (f.length) onFiles(f); }}
    >
      <span style={{ fontWeight: 600, color: '#4A2545' }}>{label}</span>
      <span>or click to choose from your computer</span>
      <input type="file" accept={accept} multiple={multiple} style={{ position: 'absolute', width: 1, height: 1, opacity: 0 }}
        onChange={e => { const f = Array.from(e.target.files || []); e.target.value = ''; if (f.length) onFiles(f); }} />
    </label>
  );
}

// ─── the page ────────────────────────────────────────────────────────────────
export default function AdminPage() {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [view, setView] = useState<View>({ name: 'today' });
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);
  const [needsCount, setNeedsCount] = useState(0);
  const [health, setHealth] = useState<Today['health'] | null>(null);

  const say = useCallback((msg: string, ok = true) => {
    setToast({ msg, ok });
    window.setTimeout(() => setToast(t => (t?.msg === msg ? null : t)), 4000);
  }, []);

  // Wraps API calls: logs out on an expired session, shows errors as toasts.
  const run = useCallback(async <T,>(fn: () => Promise<T>, okMsg?: string): Promise<T | undefined> => {
    try {
      const r = await fn();
      if (okMsg) say(okMsg);
      return r;
    } catch (e) {
      if (e instanceof Unauthorized) { setAuthed(false); return; }
      say((e as Error).message, false);
    }
  }, [say]);

  useEffect(() => {
    // Is the session cookie still valid?
    fetch('/api/admin/today').then(r => setAuthed(r.ok)).catch(() => setAuthed(false));
    setView(hashToView(window.location.hash));
    const onHash = () => setView(hashToView(window.location.hash));
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const go = useCallback((v: View) => {
    const h = viewToHash(v);
    if (window.location.hash !== h) window.location.hash = h; else setView(v);
    document.querySelector('.bo')?.scrollTo({ top: 0 });
  }, []);

  if (authed === null) return <div className="bo"><style>{CSS}</style></div>;
  if (!authed) return <Login onIn={() => setAuthed(true)} />;

  const nav: { label: string; v: View; match: View['name'][] }[] = [
    { label: 'Today', v: { name: 'today' }, match: ['today'] },
    { label: 'Products', v: { name: 'products' }, match: ['products', 'product'] },
    { label: 'Orders', v: { name: 'orders' }, match: ['orders', 'order'] },
    { label: 'Support', v: { name: 'support' }, match: ['support', 'thread'] },
    { label: 'Custom orders', v: { name: 'custom' }, match: ['custom', 'project'] },
    { label: 'Referrals', v: { name: 'referrals' }, match: ['referrals'] },
    { label: COMMITTEE_NAME, v: { name: 'subscribers' }, match: ['subscribers'] },
    { label: 'The Shelf', v: { name: 'shelf' }, match: ['shelf'] },
    { label: 'Discount codes', v: { name: 'codes' }, match: ['codes'] },
    { label: 'Shop settings', v: { name: 'settings' }, match: ['settings'] },
  ];

  async function logout() {
    await fetch('/api/admin/auth', { method: 'DELETE' }).catch(() => {});
    setAuthed(false);
  }

  return (
    <div className="bo">
      <style>{CSS}</style>
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,600&family=Inter:wght@400;500;600&display=swap" />
      <div className="bo-shell">
        <nav className="bo-nav" aria-label="Back office">
          <div className="bo-brand">KiTee Studio <span style={{ color: '#E2B867' }}>✦</span></div>
          {nav.map(n => (
            <button key={n.label} aria-current={n.match.includes(view.name) ? 'page' : undefined} onClick={() => go(n.v)}>
              {n.label}
              {n.label === 'Today' && needsCount > 0 && <span className="bo-pill">{needsCount}</span>}
              {n.label === 'Support' && !!health?.openSupport && <span className="bo-pill">{health.openSupport}</span>}
              {n.label === 'Custom orders' && !!health?.openCustom && <span className="bo-pill">{health.openCustom}</span>}
            </button>
          ))}
          <button onClick={() => window.open('/', '_blank')}>View shop ↗</button>
          <button onClick={logout}>Sign out</button>
          <div className="bo-health">
            {health && <>
              <div style={{ fontWeight: 600, color: '#F6EEE3', marginBottom: 2 }}>Shop health</div>
              {health.organic && <div style={{ color: '#F6EEE3' }}>{health.organic.status === 'good' ? '●' : '○'} Organic: {health.organic.visits} visits this week{health.organic.change !== null ? ` (${health.organic.change >= 0 ? '+' : ''}${health.organic.change}%)` : ''}</div>}
              <div>{health.payments ? '● Payments connected' : '○ Stripe webhook needs fixing'}</div>
              <div>{health.emails ? '● Emails sending' : '○ Emails not set up'}</div>
              <div>● Google feed: {health.feedCount} products</div>
            </>}
          </div>
        </nav>
        <main className="bo-main">
          {view.name === 'today' && <TodayView go={go} run={run} onLoaded={t => { setNeedsCount(t.needs.length + (t.tasks || []).filter(x => x.status === 'todo').length); setHealth(t.health); }} />}
          {view.name === 'products' && <ProductsView go={go} run={run} filter={view.filter} />}
          {view.name === 'product' && <ProductView key={view.slug} slug={view.slug} go={go} run={run} say={say} />}
          {view.name === 'orders' && <OrdersView go={go} run={run} />}
          {view.name === 'order' && <OrderView key={view.key} orderKey={view.key} go={go} run={run} />}
          {view.name === 'codes' && <CodesView run={run} />}
          {view.name === 'support' && <SupportView go={go} run={run} />}
          {view.name === 'thread' && <ThreadView key={view.id} id={view.id} go={go} run={run} say={say} />}
          {view.name === 'custom' && <CustomOrdersView go={go} run={run} />}
          {view.name === 'project' && <CustomOrderView key={view.id} id={view.id} go={go} run={run} say={say} />}
          {view.name === 'subscribers' && <SubscribersView run={run} say={say} />}
          {view.name === 'shelf' && <ShelfView run={run} />}
          {view.name === 'referrals' && <ReferralsView go={go} run={run} say={say} />}
          {view.name === 'settings' && <SettingsView run={run} />}
        </main>
      </div>
      {toast && <div className={`bo-toast ${toast.ok ? 'ok' : 'err'}`} role="status">{toast.msg}</div>}
    </div>
  );
}

type Run = <T>(fn: () => Promise<T>, okMsg?: string) => Promise<T | undefined>;
type Go = (v: View) => void;

// ─── Login ───────────────────────────────────────────────────────────────────
function Login({ onIn }: { onIn: () => void }) {
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [err, setErr] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [resetToken, setResetToken] = useState<string | null>(null);
  useEffect(() => { setResetToken(new URLSearchParams(window.location.search).get('reset')); }, []);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true); setErr('');
    const res = await fetch('/api/admin/auth', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: pw }) });
    setBusy(false);
    if (res.ok) onIn();
    else setErr(res.status === 429 ? 'Too many tries. Please wait 15 minutes and try again.' : 'That password didn’t work. Please try again.');
  }
  async function forgot() {
    setBusy(true); setErr('');
    await fetch('/api/admin/forgot', { method: 'POST' }).catch(() => {});
    setBusy(false);
    setNote('We’ve emailed a reset link to the shop owner’s email address. It works once, for 30 minutes. Check your spam folder if it doesn’t arrive.');
  }
  async function reset(e: FormEvent) {
    e.preventDefault();
    if (pw.length < 8) return setErr('Your new password needs at least 8 characters.');
    if (pw !== pw2) return setErr('The two passwords don’t match.');
    setBusy(true); setErr('');
    const res = await fetch('/api/admin/reset', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: resetToken, newPassword: pw }) });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (res.ok) { window.history.replaceState(null, '', '/admin'); onIn(); }
    else setErr(data.error || 'Something went wrong. Please try again.');
  }

  return (
    <div className="bo" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <style>{CSS}</style>
      {resetToken ? (
        <form onSubmit={reset} className="bo-card bo-stack" style={{ width: '100%', maxWidth: 400 }}>
          <div className="bo-brand serif" style={{ padding: 0, color: '#4A2545' }}>KiTee Studio <span style={{ color: '#B8893B' }}>✦</span></div>
          <h1 style={{ fontSize: 28 }}>Choose a new password</h1>
          <Field label="New password" hint="At least 8 characters."><input type="password" autoFocus autoComplete="new-password" value={pw} onChange={e => setPw(e.target.value)} /></Field>
          <Field label="New password again"><input type="password" autoComplete="new-password" value={pw2} onChange={e => setPw2(e.target.value)} /></Field>
          {err && <div role="alert" style={{ color: '#8A2A2A', fontSize: 14 }}>{err}</div>}
          <button className="bo-btn primary" type="submit" disabled={busy || !pw || !pw2}>{busy ? 'Saving…' : 'Save and sign in'}</button>
          <button type="button" className="bo-btn" onClick={() => { window.history.replaceState(null, '', '/admin'); setResetToken(null); setErr(''); setPw(''); }}>Back to sign in</button>
        </form>
      ) : (
        <form onSubmit={submit} className="bo-card bo-stack" style={{ width: '100%', maxWidth: 400 }}>
          <div className="bo-brand serif" style={{ padding: 0, color: '#4A2545' }}>KiTee Studio <span style={{ color: '#B8893B' }}>✦</span></div>
          <h1 style={{ fontSize: 28 }}>Back office</h1>
          <Field label="Password"><input type="password" autoFocus autoComplete="current-password" value={pw} onChange={e => setPw(e.target.value)} /></Field>
          {err && <div role="alert" style={{ color: '#8A2A2A', fontSize: 14 }}>{err}</div>}
          <button className="bo-btn primary" type="submit" disabled={busy || !pw}>{busy ? 'Signing in…' : 'Sign in'}</button>
          {note ? <div role="status" className="bo-muted">{note}</div>
            : <button type="button" className="bo-btn" style={{ border: 0, background: 'none', textDecoration: 'underline' }} onClick={forgot} disabled={busy}>Forgot your password?</button>}
        </form>
      )}
    </div>
  );
}

// ─── Today ───────────────────────────────────────────────────────────────────
// ─── Organic growth (top priority) ──────────────────────────────────────────
function OrganicCard({ o }: { o: Organic }) {
  const STATUS = { good: ['Growing', '#E3F0E0', '#2F5A2A'], watch: ['Keep an eye on it', '#FBF3E2', '#7A5A12'], act: ['Needs action', '#FCE4DA', '#8A3A1A'] } as const;
  const [label, bg, fg] = STATUS[o.status];
  const max = Math.max(1, ...o.daily.map(d => d.organic));
  // Days are counted in UTC and listed oldest first, so the last one is today.
  const lastSeen = o.daily.map(d => d.organic > 0).lastIndexOf(true);
  const daysQuiet = lastSeen < 0 ? null : o.daily.length - 1 - lastSeen;
  const next = o.daysSinceGuide === null || o.daysSinceGuide > 7
    ? `Publish the next guide. The target is one a week${o.nextGuide ? `, and one is scheduled for ${new Date(o.nextGuide + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}` : ''}.`
    : o.missingSeoCount > 0 ? `${o.missingSeoCount} live product${o.missingSeoCount === 1 ? ' needs' : 's need'} a search title and description, so Google knows what to show them for.`
    : o.change !== null && o.change < 0 ? 'Visits dipped this week. Look at which pages fell, and refresh their pins and guides.'
    : 'Keep the rhythm: a guide a week and fresh pins. That’s what compounds.';
  return (
    <section className="bo-card bo-stack" aria-labelledby="organic" style={{ border: '1.5px solid #4A2545', gap: 14 }}>
      <div className="bo-between" style={{ alignItems: 'flex-start' }}>
        <div>
          <h2 id="organic" style={{ margin: 0 }}>Organic growth <span className="bo-small" style={{ fontWeight: 400 }}>· our top priority</span></h2>
          <div className="bo-muted">Visitors we earn for free from Google, other search engines, AI assistants and Pinterest.</div>
          <div className="bo-small">Your own visits from this device aren’t counted.</div>
        </div>
        <span className="bo-tag" style={{ background: bg, color: fg, fontSize: 13, padding: '4px 12px' }}>{label}</span>
      </div>
      <div className="bo-row" style={{ alignItems: 'flex-end', gap: 26 }}>
        <div>
          <div className="serif" style={{ fontSize: 40, lineHeight: 1 }}>{o.visits}</div>
          <div className="bo-small">organic visits in the last 7 days{o.change !== null ? <> · <strong style={{ color: o.change >= 0 ? '#2F5A2A' : '#8A3A1A' }}>{o.change >= 0 ? '+' : ''}{o.change}%</strong> on the week before</> : ''}</div>
          <div className="bo-small">{o.allVisits} visits from everywhere</div>
          {daysQuiet !== null && <div className="bo-small">Latest organic visit: <strong>{daysQuiet === 0 ? 'today' : daysQuiet === 1 ? 'yesterday' : `${daysQuiet} days ago`}</strong></div>}
        </div>
        <div aria-label="Organic visits, last 14 days" role="img" style={{ display: 'flex', alignItems: 'flex-end', gap: 3, height: 54, flex: '1 1 200px', maxWidth: 360 }}>
          {o.daily.map(d => <div key={d.date} title={`${d.date}: ${d.organic}`} style={{ flex: 1, height: `${Math.max(4, (d.organic / max) * 100)}%`, background: d.organic ? '#4A2545' : '#EADFD3', borderRadius: 3 }} />)}
        </div>
      </div>
      {!o.tracking && <div className="bo-need info">Counting started today. The numbers build up from here, and by next week you’ll see a real trend.</div>}
      <div className="bo-grid2">
        <div>
          <div className="bo-small" style={{ fontWeight: 600 }}>Where they came from</div>
          {o.bySource.length ? o.bySource.map(s => <div key={s.source} className="bo-small">{s.label}: <strong>{s.visits}</strong></div>) : <div className="bo-small">No organic visits counted yet.</div>}
        </div>
        <div>
          <div className="bo-small" style={{ fontWeight: 600 }}>Pages they landed on</div>
          {o.topPages.length ? o.topPages.map(p => <div key={p.path} className="bo-small"><a href={p.path} target="_blank" rel="noreferrer">{p.path === '/' ? 'Home page' : p.path}</a> · {p.visits}</div>) : <div className="bo-small">Appears once visits come in.</div>}
        </div>
        <div>
          <div className="bo-small" style={{ fontWeight: 600 }}>What grows it</div>
          <div className="bo-small">Guides published: <strong>{o.guides}</strong>{o.daysSinceGuide !== null ? ` · last one ${o.daysSinceGuide === 0 ? 'today' : `${o.daysSinceGuide} day${o.daysSinceGuide === 1 ? '' : 's'} ago`}` : ''}</div>
          <div className="bo-small">Next guide: {o.nextGuide ? new Date(o.nextGuide + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }) : <strong>none scheduled</strong>}</div>
          <div className="bo-small">Products described for Google: {o.missingSeoCount === 0 ? <strong>all ✓</strong> : <strong>{o.missingSeoCount} missing</strong>}</div>
        </div>
      </div>
      <div className="bo-need info"><div><strong>Next move:</strong> {next}</div></div>
    </section>
  );
}

function TodayView({ go, run, onLoaded }: { go: Go; run: Run; onLoaded: (t: Today) => void }) {
  const [data, setData] = useState<Today | null>(null);
  const [busy, setBusy] = useState(false);
  const [report, setReport] = useState('');
  const [tasks, setTasks] = useState<Task[] | null>(null);
  const load = useCallback(async () => {
    const t = await run(() => api<Today>('/api/admin/today'));
    if (t) {
      // Only a signed-in Admin gets this far, so stop counting this device's visits.
      try { localStorage.setItem(OWNER_KEY, '1'); } catch { /* storage blocked */ }
      setData(t); setTasks(null); onLoaded(t);
    }
  }, [run, onLoaded]);
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function act(n: Need) {
    const [kind, arg] = n.target.split(':');
    if (kind === 'products') go({ name: 'products', filter: arg });
    else if (kind === 'product') go({ name: 'product', slug: arg });
    else if (kind === 'order') go({ name: 'order', key: n.target.slice(6) });
    else if (kind === 'codes') go({ name: 'codes' });
    else if (kind === 'support') go({ name: 'support' });
    else if (kind === 'custom') go({ name: 'custom' });
    else if (kind === 'settings') go({ name: 'settings' });
    else if (kind === 'send-missed') {
      setBusy(true);
      const r = await run(() => api<{ checked: number; orders: number; emailed: number; problems: string[] }>('/api/admin/payments', { method: 'POST' }));
      setBusy(false);
      if (r) {
        setReport(r.problems.length
          ? `Saved ${r.orders} order${r.orders === 1 ? '' : 's'} and sent ${r.emailed} email${r.emailed === 1 ? '' : 's'}. Problems: ${r.problems.join(' ')}`
          : `Done. Saved ${r.orders} order${r.orders === 1 ? '' : 's'} and sent ${r.emailed} download email${r.emailed === 1 ? '' : 's'}.`);
        await load();
      }
    }
    else if (kind === 'setup') {
      setBusy(true);
      const r = await run(() => api<{ created: number; failed: number }>('/api/admin/catalog', { method: 'POST' }));
      setBusy(false);
      if (r) { await load(); }
    }
  }

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="bo-stack" style={{ gap: 26 }}>
      <div className="bo-between">
        <div>
          <div className="bo-muted">{new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</div>
          <h1 style={{ fontSize: 40 }}>{greeting}, Tarrah</h1>
        </div>
        <div className="bo-row">
          <button className="bo-btn primary" onClick={() => go({ name: 'products' })}>Products</button>
          <button className="bo-btn" onClick={() => go({ name: 'codes' })}>+ Discount code</button>
          <a className="bo-btn" href="/" target="_blank" rel="noreferrer">View shop ↗</a>
        </div>
      </div>

      {data?.health.organic && <OrganicCard o={data.health.organic} />}

      <section aria-label="Sales" className="bo-stats">
        {[
          ['Sales today', data ? money(data.stats.today) : '…'],
          ['This month', data ? money(data.stats.month) : '…'],
          ['Orders this month', data ? String(data.stats.monthOrders) : '…'],
          ['Live in the shop', data ? `${data.stats.live} of ${data.stats.total}` : '…'],
        ].map(([k, v]) => <div key={k} className="bo-card bo-stat"><div className="k">{k}</div><div className="v">{v}</div></div>)}
      </section>

      <div className="bo-cols">
        <section className="bo-card wide" aria-labelledby="needs">
          <h2 id="needs" style={{ marginBottom: 4 }}>Needs you</h2>
          <p className="bo-muted" style={{ margin: '0 0 14px' }}>Everything the shop needs from you, most urgent first. Tick <b>Done</b> when you’ve finished. Claude checks it and confirms it, or sends it back saying what’s missing. To show proof, press <b>📎 Add screenshot</b> on the task. It’s saved here even if Claude is offline.</p>
          {report && <div role="status" className="bo-need info" style={{ marginBottom: 10 }}>{report}</div>}
          {!data && <div className="bo-empty">Checking the shop…</div>}
          <div className="bo-stack" style={{ gap: 10 }}>
            {data?.needs.map(n => (
              <div key={n.id} className={`bo-need ${n.tone}`}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600 }}>{n.title}</div>
                  <div className="bo-muted">{n.detail}</div>
                </div>
                <button className={`bo-btn${n.tone === 'urgent' ? ' primary' : ''}`} onClick={() => act(n)} disabled={busy}>{busy && (n.target === 'setup' || n.target === 'send-missed') ? 'Working…' : n.action}</button>
              </div>
            ))}
          </div>
          {data && <TaskList tasks={tasks ?? data.tasks ?? []} noAlerts={data.needs.length === 0} go={go} run={run} onChange={t => { setTasks(t); onLoaded({ ...data, tasks: t }); }} />}
        </section>

        <section className="bo-card narrow" aria-labelledby="latest">
          <h2 id="latest">Latest orders</h2>
          {data && data.latest.length === 0 && <div className="bo-muted">No orders yet.</div>}
          <div className="bo-list">
            {data?.latest.map(o => (
              <button key={o.id} className="bo-item" onClick={() => go({ name: 'order', key: orderKey(o) })}>
                <span style={{ flex: 1, minWidth: 0 }}>
                  <span style={{ fontWeight: 600 }}>{o.customer_name || o.customer_email}</span><br />
                  <span className="bo-small">{o.product_name} · {ago(o.created_at)}</span>
                </span>
                <span style={{ fontWeight: 600 }}>{o.status === 'refunded' ? <span className="bo-tag grey">Refunded</span> : money(o.amount_paid ?? o.amount)}</span>
              </button>
            ))}
          </div>
          <button className="bo-btn" style={{ marginTop: 12 }} onClick={() => go({ name: 'orders' })}>All orders →</button>
          <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid #F0E7DD', fontSize: 14, lineHeight: 1.9 }}>
            <div style={{ fontWeight: 600 }}>Quick links</div>
            <a href="https://dashboard.stripe.com/payouts" target="_blank" rel="noreferrer">Payouts in Stripe ↗</a><br />
            <a href="https://merchants.google.com/" target="_blank" rel="noreferrer">Google Shopping (Merchant Center) ↗</a><br />
            <a href="https://search.google.com/search-console" target="_blank" rel="noreferrer">Google Search Console ↗</a>
          </div>
        </section>
      </div>
    </div>
  );
}

// ─── Tasks (inside Needs you) ────────────────────────────────────────────────
// Tarrah's to-do list from Claude: what to do, why, by when, and a button
// straight to the right place. Done → "Waiting for Claude to check" →
// confirmed, or sent back with what's missing.
const ukToday = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const daysTo = (due: string) => Math.round((Date.parse(`${due}T00:00:00Z`) - Date.parse(`${ukToday()}T00:00:00Z`)) / 86400_000);
const dayName = (due: string) => new Date(`${due}T12:00:00Z`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
function DueBadge({ t }: { t: Task }) {
  if (!t.due) return <span className="bo-due">No deadline</span>;
  const d = daysTo(t.due);
  const time = t.dueTime ? `, ${t.dueTime}` : '';
  if (d < 0) return <span className="bo-due late">Overdue · was due {dayName(t.due)}</span>;
  if (d === 0) return <span className="bo-due today">Due today{time}</span>;
  if (d === 1) return <span className="bo-due soon">Due tomorrow{time}</span>;
  return <span className={`bo-due${d <= 3 ? ' soon' : ''}`}>Due {dayName(t.due)}{time}</span>;
}
const AREA_LABEL: Record<string, string> = { marketing: 'Marketing', products: 'Products', shop: 'Shop', custom: 'Custom work', settings: 'Settings', other: 'Other' };

function openLink(link: string, go: Go) {
  if (link.startsWith('#/')) { window.location.hash = link.slice(1); document.querySelector('.bo')?.scrollTo({ top: 0 }); return; }
  window.open(link, '_blank', 'noopener');
}

// Screenshot proof on a task: choose, drag onto the task, or paste. Saved in
// Admin straight away, so it works even when Claude isn't around to see it.
type Proofs = { add: (t: Task, files: File[]) => Promise<void>; remove: (t: Task, path: string) => Promise<void>; uploading: string | null };

function Shots({ t, proofs, locked }: { t: Task; proofs: Proofs; locked?: boolean }) {
  const list = t.proofs || [];
  const mine = proofs.uploading === t.id;
  return (
    <>
      {list.length > 0 && (
        <div className="bo-shots">
          {list.map((p, i) => {
            const href = `/api/admin/tasks?id=${encodeURIComponent(t.id)}&proof=${i}`;
            return (
              <div key={p.path} className="bo-shot">
                <a href={href} target="_blank" rel="noreferrer" title={p.name}>
                  {/\.pdf$/i.test(p.path) ? 'PDF' : <img src={href} alt={p.name} />}
                </a>
                <button type="button" aria-label={`Remove ${p.name}`} disabled={!!proofs.uploading} onClick={() => proofs.remove(t, p.path)}>×</button>
              </div>
            );
          })}
        </div>
      )}
      {!locked && (
        <label className="bo-btn" aria-disabled={!!proofs.uploading} role="button" tabIndex={0}
          onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.currentTarget.querySelector('input')?.click(); } }}>
          {mine ? 'Uploading…' : list.length ? '📎 Add another' : '📎 Add screenshot'}
          <input type="file" accept="image/png,image/jpeg,image/webp,image/gif,application/pdf" multiple hidden disabled={!!proofs.uploading}
            onChange={e => { const f = Array.from(e.target.files || []); e.target.value = ''; if (f.length) proofs.add(t, f); }} />
        </label>
      )}
    </>
  );
}

// Lets a screenshot be dragged onto a task, or pasted while it's selected.
function dropProps(t: Task, proofs: Proofs, setOver: (v: boolean) => void) {
  const hasFiles = (e: React.DragEvent) => e.dataTransfer.types.includes('Files');
  return {
    tabIndex: -1,
    onDragOver: (e: React.DragEvent) => { if (hasFiles(e)) { e.preventDefault(); setOver(true); } },
    onDragLeave: (e: React.DragEvent) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(false); },
    onDrop: (e: React.DragEvent) => { if (hasFiles(e)) { e.preventDefault(); setOver(false); proofs.add(t, Array.from(e.dataTransfer.files)); } },
    onPaste: (e: React.ClipboardEvent) => { const f = Array.from(e.clipboardData.files); if (f.length) { e.preventDefault(); proofs.add(t, f); } },
  };
}

function WaitingRow({ t, proofs, busy, act }: { t: Task; proofs: Proofs; busy: boolean; act: (t: Task, action: string) => void }) {
  const [over, setOver] = useState(false);
  return (
    <div className={`bo-wait${over ? ' over' : ''}`} {...dropProps(t, proofs, setOver)}>
      <div style={{ flex: 1, minWidth: 180 }}>
        <div style={{ fontWeight: 600 }}>{t.title}</div>
        <div className="bo-small">
          {t.answer === 'changes' ? 'You asked for changes' : t.answer === 'approved' ? 'You said it looks good' : 'You ticked it'} {t.doneAt ? ago(t.doneAt) : ''}. {t.from} will check it.
          {t.tarrahNote ? <> Your note: “{t.tarrahNote}”</> : null}
        </div>
      </div>
      <Shots t={t} proofs={proofs} />
      <button className="bo-btn" disabled={busy} onClick={() => act(t, 'undo')}>Undo</button>
    </div>
  );
}

function TaskCard({ t, go, act, busy, proofs }: { t: Task; go: Go; act: (t: Task, action: string, note?: string) => Promise<boolean>; busy: boolean; proofs: Proofs }) {
  const [over, setOver] = useState(false);
  const [note, setNote] = useState('');
  const [mode, setMode] = useState<'' | 'note' | 'changes'>('');
  const late = !!t.due && daysTo(t.due) < 0;
  const review = t.kind === 'review';
  const external = !!t.link && !t.link.startsWith('#/');
  return (
    <article className={`bo-task${t.sentBack ? ' back' : late ? ' late' : ''}${over ? ' over' : ''}`} aria-label={t.title} {...dropProps(t, proofs, setOver)}>
      <div className="meta">
        <DueBadge t={t} />
        <span className="bo-tag grey">{AREA_LABEL[t.area] || 'Other'}</span>
        {review && <span className="bo-tag soon">Check Claude’s work</span>}
        <span>From {t.from}</span>
      </div>
      <h3>{t.title}</h3>
      {t.why && <div className="bo-muted" style={{ fontSize: 15 }}>{t.why}</div>}
      {t.sentBack && <div className="bo-back"><b>↩ Sent back.</b> {t.sentBack}</div>}
      {t.steps.length > 0 && <ol>{t.steps.map((st, i) => <li key={i}>{st}</li>)}</ol>}
      {mode && (
        <label className="bo-field" style={{ marginTop: 4 }}>
          {mode === 'changes' ? 'What needs changing?' : 'Anything Claude should know? (optional)'}
          <textarea rows={3} style={{ minHeight: 70 }} autoFocus value={note} onChange={e => setNote(e.target.value)} />
        </label>
      )}
      <div className="bo-row" style={{ gap: 8, marginTop: 4 }}>
        {t.link && <button className="bo-btn primary" onClick={() => openLink(t.link, go)}>{t.linkLabel || 'Go there'}{external ? ' ↗' : ' →'}</button>}
        {mode === 'changes' ? (
          <>
            <button className="bo-btn" disabled={busy || !note.trim()} onClick={async () => { if (await act(t, 'changes', note)) { setMode(''); setNote(''); } }}>Send to Claude</button>
            <button className="bo-link" onClick={() => setMode('')}>Cancel</button>
          </>
        ) : review ? (
          <>
            <button className="bo-btn" disabled={busy} onClick={() => act(t, 'approve', note)}>✓ Looks good</button>
            <button className="bo-btn" disabled={busy} onClick={() => setMode('changes')}>Needs changes</button>
          </>
        ) : (
          <>
            <button className="bo-btn" disabled={busy} onClick={() => act(t, 'done', note)}>✓ Done</button>
            {!mode && <button className="bo-link" onClick={() => setMode('note')}>+ Add a note</button>}
          </>
        )}
        <Shots t={t} proofs={proofs} />
        {t.chat && <a className="bo-link" href={t.chat} target="_blank" rel="noreferrer">Talk to Claude about it ↗</a>}
      </div>
    </article>
  );
}

function TaskList({ tasks, noAlerts, go, run, onChange }: { tasks: Task[]; noAlerts: boolean; go: Go; run: Run; onChange: (t: Task[]) => void }) {
  const [busy, setBusy] = useState(false);
  async function act(t: Task, action: string, note = '') {
    setBusy(true);
    const msg = action === 'changes' ? 'Sent. Claude will make the changes.' : action === 'undo' ? 'Moved back to your list.' : 'Ticked. Claude will check it.';
    const r = await run(() => api<{ tasks: Task[] }>('/api/admin/tasks', { method: 'PATCH', json: { id: t.id, action, note } }), msg);
    setBusy(false);
    if (r) { onChange(r.tasks); return true; }
    return false;
  }
  const [uploading, setUploading] = useState<string | null>(null);
  const patch = <T,>(json: Record<string, unknown>) => api<T>('/api/admin/tasks', { method: 'PATCH', json });
  const proofs: Proofs = {
    uploading,
    async add(t, files) {
      if (uploading) return;
      setUploading(t.id);
      for (const file of files) {
        // Pasted screenshots can arrive without a file name.
        const filename = /\.\w+$/.test(file.name) ? file.name : `screenshot.${file.type.split('/')[1] || 'png'}`;
        const r = await run(async () => {
          const s = await patch<{ uploadUrl: string; path: string; name: string }>({ id: t.id, action: 'upload', filename });
          await uploadWithProgress(s.uploadUrl, file, () => {});
          return patch<{ tasks: Task[] }>({ id: t.id, action: 'attach', path: s.path, name: s.name });
        }, 'Screenshot saved on the task.');
        if (!r) break;
        onChange(r.tasks);
      }
      setUploading(null);
    },
    async remove(t, path) {
      const r = await run(() => patch<{ tasks: Task[] }>({ id: t.id, action: 'detach', path }), 'Screenshot removed.');
      if (r) onChange(r.tasks);
    },
  };
  const todo = tasks.filter(t => t.status === 'todo');
  const now = todo.filter(t => !t.due || daysTo(t.due) <= 7);
  const later = todo.filter(t => t.due && daysTo(t.due) > 7);
  const checking = tasks.filter(t => t.status === 'checking');
  const done = tasks.filter(t => t.status === 'done');

  return (
    <div>
      {now.length === 0 && noAlerts && <div className="bo-empty">{later.length ? '✦ Nothing due this week.' : '✦ All clear. Nothing needs you right now.'}</div>}
      {now.length > 0 && <>
        <div className="bo-sec">Your tasks ({now.length})</div>
        <div className="bo-stack" style={{ gap: 12 }}>{now.map(t => <TaskCard key={t.id} t={t} go={go} act={act} busy={busy} proofs={proofs} />)}</div>
      </>}
      {later.length > 0 && (
        <details style={{ marginTop: 14 }}>
          <summary className="bo-sum">Coming up later ({later.length})</summary>
          <div className="bo-stack" style={{ gap: 12, marginTop: 8 }}>{later.map(t => <TaskCard key={t.id} t={t} go={go} act={act} busy={busy} proofs={proofs} />)}</div>
        </details>
      )}
      {checking.length > 0 && <>
        <div className="bo-sec">Waiting for Claude to check ({checking.length})</div>
        <div className="bo-stack" style={{ gap: 8 }}>
          {checking.map(t => <WaitingRow key={t.id} t={t} proofs={proofs} busy={busy} act={act} />)}
        </div>
      </>}
      {done.length > 0 && (
        <details style={{ marginTop: 14 }}>
          <summary className="bo-sum">Confirmed this week ({done.length}) ✓</summary>
          <ul className="bo-check" style={{ margin: '6px 0 0', padding: 0 }}>
            {done.map(t => <li key={t.id}>✓ {t.title} <span className="bo-small">· confirmed {t.confirmedAt ? ago(t.confirmedAt) : ''}</span></li>)}
          </ul>
        </details>
      )}
    </div>
  );
}

// ─── Products list ───────────────────────────────────────────────────────────
function ProductsView({ go, run, filter }: { go: Go; run: Run; filter?: string }) {
  const [items, setItems] = useState<AdminProduct[] | null>(null);
  const [show, setShow] = useState(filter || 'all');
  const [q, setQ] = useState('');
  useEffect(() => { run(() => api<{ products: AdminProduct[] }>('/api/admin/catalog')).then(r => r && setItems(r.products)); }, [run]);

  const shown = useMemo(() => (items || []).filter(p => {
    if (q && !`${p.name} ${p.categoryLabel}`.toLowerCase().includes(q.toLowerCase())) return false;
    if (show === 'live') return p.status === 'live';
    if (show === 'soon') return p.status === 'coming-soon';
    if (show === 'missing-file') return p.status !== 'coming-soon' && !p.file;
    if (show === 'needs') return p.missing.length > 0;
    return true;
  }), [items, show, q]);

  const counts = useMemo(() => ({
    all: items?.length || 0,
    live: items?.filter(p => p.status === 'live').length || 0,
    soon: items?.filter(p => p.status === 'coming-soon').length || 0,
    'missing-file': items?.filter(p => p.status !== 'coming-soon' && !p.file).length || 0,
  }), [items]);

  return (
    <div className="bo-stack" style={{ gap: 20 }}>
      <div className="bo-between">
        <div><h1>Products</h1><div className="bo-muted">Click a product to change anything about it.</div></div>
        <input className="bo-input" style={{ maxWidth: 280 }} placeholder="Search products" aria-label="Search products" value={q} onChange={e => setQ(e.target.value)} />
      </div>
      <div className="bo-tabs" role="group" aria-label="Show">
        {([['all', 'All'], ['live', 'Live'], ['soon', 'Coming soon'], ['missing-file', 'Live, no download file']] as const).map(([k, l]) => (
          <button key={k} aria-pressed={show === k} onClick={() => setShow(k)}>{l} ({counts[k]})</button>
        ))}
      </div>
      {items && <BulkFiles products={items} onDone={() => run(() => api<{ products: AdminProduct[] }>('/api/admin/catalog')).then(r => r && setItems(r.products))} />}
      {items && <PriceList onDone={() => run(() => api<{ products: AdminProduct[] }>('/api/admin/catalog')).then(r => r && setItems(r.products))} />}
      {items && <GoLive products={items} onDone={() => run(() => api<{ products: AdminProduct[] }>('/api/admin/catalog')).then(r => r && setItems(r.products))} />}
      <section className="bo-card" style={{ padding: '8px 18px' }}>
        {!items && <div className="bo-empty">Loading products…</div>}
        {items && shown.length === 0 && <div className="bo-empty">Nothing here.</div>}
        <div className="bo-list">
          {shown.map(p => (
            <button key={p.slug} className="bo-item" onClick={() => go({ name: 'product', slug: p.slug })}>
              {p.image ? <img className="bo-thumb" src={p.image} alt="" /> : <span className="bo-thumb" />}
              <span style={{ flex: 1, minWidth: 0 }}>
                <span style={{ fontWeight: 600 }}>{p.name}</span><br />
                <span className="bo-small">{p.categoryLabel}{p.missing.length ? ` · Missing: ${p.missing.join(', ')}` : ''}</span>
              </span>
              <span className="bo-row" style={{ gap: 8, justifyContent: 'flex-end' }}>
                {p.status !== 'coming-soon' && !p.file && <span className="bo-tag bad">No file</span>}
                <StatusTag s={p.status} />
                <span style={{ fontWeight: 600, minWidth: 64, textAlign: 'right' }}>
                  {p.salePrice ? <><s className="bo-small">{pounds(p.basePrice)}</s> {pounds(p.salePrice)}</> : pounds(p.price)}
                </span>
              </span>
            </button>
          ))}
        </div>
      </section>
      <p className="bo-small">Adding brand-new products from here is coming next. For now, new products are added to the shop catalogue for you, then everything else is managed here.</p>
    </div>
  );
}

// ─── Apply an approved price list in one go ──────────────────────────────────
type PriceChange = { slug: string; name: string; from: number | null; to: number; sale: number | null; clearsSale: boolean };
function PriceList({ onDone }: { onDone: () => void }) {
  const [data, setData] = useState<{ name: string; changes: PriceChange[] } | null>(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ ok: number; failed: { slug: string; error?: string }[] } | null>(null);
  const load = useCallback(() => { api<{ name: string; changes: PriceChange[] }>('/api/admin/prices').then(setData).catch(() => setData(null)); }, []);
  useEffect(() => { load(); }, [load]);
  if (!data || (!data.changes.length && !result)) return null;

  const apply = async () => {
    setBusy(true); setResult(null);
    try {
      const r = await api<{ results: { slug: string; ok: boolean; error?: string }[] }>('/api/admin/prices', { method: 'POST' });
      setResult({ ok: r.results.filter(x => x.ok).length, failed: r.results.filter(x => !x.ok) });
    } catch (e) {
      setResult({ ok: 0, failed: [{ slug: '', error: (e as Error).message }] });
    }
    setBusy(false);
    load(); onDone();
  };

  return (
    <section className="bo-card bo-stack">
      <div className="bo-between">
        <div>
          <h2 style={{ margin: 0 }}>New prices ready: {data.changes.length} product{data.changes.length === 1 ? '' : 's'}</h2>
          <div className="bo-muted">The {data.name} you approved. Nothing changes until you press Apply. People who already bought keep what they paid.</div>
        </div>
        {data.changes.length > 0 && <button className="bo-btn" onClick={() => setOpen(o => !o)}>{open ? 'Hide changes' : 'See changes'}</button>}
      </div>
      {open && data.changes.length > 0 && (
        <>
          <div className="bo-list">
            {data.changes.map(c => (
              <div key={c.slug} className="bo-item" style={{ cursor: 'default' }}>
                <span style={{ flex: 1, minWidth: 0, fontWeight: 600 }}>{c.name}</span>
                <span className="bo-small">{c.clearsSale ? `sale price ${pounds(c.sale)} removed · ` : ''}</span>
                <span style={{ minWidth: 130, textAlign: 'right' }}>
                  {c.from === null ? <span className="bo-small">not set</span> : <s className="bo-small">{pounds(c.from)}</s>} → <strong>{pounds(c.to)}</strong>
                </span>
              </div>
            ))}
          </div>
          <div className="bo-row">
            <button className="bo-btn primary" disabled={busy} onClick={apply}>{busy ? 'Applying…' : `Apply ${data.changes.length} new price${data.changes.length === 1 ? '' : 's'}`}</button>
          </div>
        </>
      )}
      {result && (
        <div className={`bo-need ${result.failed.length ? 'urgent' : 'info'}`} role="status">
          <span>
            <strong>{result.failed.length ? 'Finished, but some prices did not change.' : 'Done. The new prices are live.'}</strong> {result.ok} updated
            {result.failed.length ? `, ${result.failed.length} not changed: ${result.failed.map(f => `${f.slug || 'error'} (${f.error})`).join('; ')}` : ''}.
          </span>
        </div>
      )}
    </section>
  );
}

// ─── Put every ready Coming-soon product on sale at once ─────────────────────
// "Ready" means nothing is missing: download file, main photo, price and
// description. Each one is ticked by default and can be held back.
function GoLive({ products, onDone }: { products: AdminProduct[]; onDone: () => void }) {
  const ready = products.filter(p => p.status === 'coming-soon' && p.missing.length === 0);
  const notReady = products.filter(p => p.status === 'coming-soon' && p.missing.length > 0);
  const [open, setOpen] = useState(false);
  const [off, setOff] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const [log, setLog] = useState<Record<string, { ok: boolean; text: string }>>({});
  const [result, setResult] = useState<{ ok: number; failed: number } | null>(null);
  if (!ready.length && !result) return null;
  const chosen = ready.filter(p => !off.has(p.slug));

  const go = async () => {
    setBusy(true); setResult(null);
    let ok = 0, failed = 0;
    for (const p of chosen) {
      try {
        await api(`/api/admin/catalog/${p.slug}`, { method: 'PATCH', json: { status: 'live' } });
        setLog(l => ({ ...l, [p.slug]: { ok: true, text: 'Live now' } })); ok++;
      } catch (e) {
        setLog(l => ({ ...l, [p.slug]: { ok: false, text: `Not changed: ${(e as Error).message}` } })); failed++;
      }
    }
    setBusy(false); setResult({ ok, failed });
    onDone();
  };

  return (
    <section className="bo-card bo-stack">
      <div className="bo-between">
        <div>
          <h2 style={{ margin: 0 }}>Ready to go live: {ready.length} product{ready.length === 1 ? '' : 's'}</h2>
          <div className="bo-muted">
            These are Coming soon but have everything they need: download file, photo, price and description.
            {notReady.length ? ` ${notReady.length} other Coming-soon product${notReady.length === 1 ? ' is' : 's are'} still missing something, so ${notReady.length === 1 ? 'it is' : 'they are'} not listed here.` : ''}
          </div>
        </div>
        {ready.length > 0 && <button className="bo-btn" onClick={() => setOpen(o => !o)}>{open ? 'Hide list' : 'Show list'}</button>}
      </div>
      {open && (
        <>
          <div className="bo-list">
            {ready.map(p => (
              <label key={p.slug} className="bo-item" style={{ cursor: busy ? 'default' : 'pointer' }}>
                <input type="checkbox" checked={!off.has(p.slug)} disabled={busy}
                  onChange={e => setOff(s => { const n = new Set(s); if (e.target.checked) n.delete(p.slug); else n.add(p.slug); return n; })} />
                {p.image ? <img className="bo-thumb" src={p.image} alt="" /> : <span className="bo-thumb" />}
                <span style={{ flex: 1, minWidth: 0 }}>
                  <span style={{ fontWeight: 600 }}>{p.name}</span><br />
                  <span className="bo-small">{p.categoryLabel} · {pounds(p.salePrice ?? p.price)} · customers get {p.file}</span>
                </span>
                {log[p.slug] && <span className={`bo-tag ${log[p.slug].ok ? 'ok' : 'bad'}`}>{log[p.slug].text}</span>}
              </label>
            ))}
          </div>
          <div className="bo-row">
            <button className="bo-btn primary" disabled={busy || !chosen.length} onClick={go}>
              {busy ? 'Switching… keep this page open' : `Make ${chosen.length} product${chosen.length === 1 ? '' : 's'} live`}
            </button>
            <span className="bo-small">Untick anything you want to keep as Coming soon. You can switch any product back on its own page.</span>
          </div>
        </>
      )}
      {result && (
        <div className={`bo-need ${result.failed ? 'urgent' : 'info'}`} role="status">
          <span><strong>{result.failed ? 'Finished, but some did not change.' : 'Done. They are on sale now.'}</strong> {result.ok} now live{result.failed ? `, ${result.failed} not changed (marked in red)` : ''}.</span>
        </div>
      )}
    </section>
  );
}

// ─── Connect every download file at once ─────────────────────────────────────
// Pick ZIPs, or the "1 Live on store" folder. Every "<product>/Customer download"
// folder inside is matched to a product by name. Only real deliverables are
// picked: a packaged delivery .zip on its own, otherwise the app/template
// files and guides. Listing material, build scripts, backups and old copies
// are never included, and every file is shown (and can be unticked) first.
type BulkFile = { file: File; rel: string; use: boolean };
type BulkRow = { folder: string; files: BulkFile[]; slug: string; open: boolean; replace: boolean };
// Same clean-up the server does (lib/adminData safeFileName), so we can tell
// whether a product already has exactly this file connected.
const storedName = (name: string) => (name.normalize('NFKD').replace(/[^\w.\- ]+/g, '').trim().replace(/\s+/g, '-') || 'file').slice(0, 120);
const uploadName = (r: BulkRow) => { const use = r.files.filter(f => f.use); return use.length === 1 ? storedName(use[0].rel.split('/').pop() || '') : `${r.slug}.zip`; };
const norm = (s: string) => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]/g, '');
const junk = (n: string) => n === '.DS_Store' || n.startsWith('._') || n.startsWith('~$') || /^Icon\r?$/.test(n) || n === 'desktop.ini' || n === 'Thumbs.db';
const NOT_FOR_CUSTOMERS_DIR = /(^|[\/\s_-])(listings?|alt[-_ ]?text|captures?|screenshots?|mockups?|etsy|backups?|old|old[-_ ]versions?|drafts?|node_modules|\.git|src|source|scripts?|builds?|thumbnails?|promo|marketing|pinterest|social[-_ ]media)([\/\s_.-]|$)/i;
const NOT_FOR_CUSTOMERS_FILE = /(^|[\s_-])(listing|alt[-_ ]?text|capture|screenshot|mockup|etsy|backup|old|draft|v\d+[-_]backup)([\s_.-]|$)/i;
const CUSTOMER_TYPES = /\.(zip|html?|pdf|xlsx|xlsm|xls|docx|pptx|csv|epub|numbers|pages|key)$/i;
const isReadme = (n: string) => /^read[ -_]?me.*\.(txt|pdf)$/i.test(n);
const relOf = (path: string) => {
  const parts = path.split('/');
  const i = parts.findIndex(x => /^customer downloads?$/i.test(x.trim()));
  return { folder: i >= 1 ? parts[i - 1] : '', rel: parts.slice(i + 1).join('/') };
};

// ZIPs picked directly. A pack that holds "<product>/Customer download" folders
// is opened up here; any other ZIP is one product's own delivery file, matched
// by its file name ("Fidget-Tin-Delivery (1).zip" is Fidget Tin).
const PACKED = /(^|\/)customer downloads?\/[^/]/i;
const zipLabel = (name: string) => name.replace(/\.zip$/i, '').replace(/\s*\(\d+\)$/, '').replace(/[-_ ]*delivery([-_ ]*v\d+)?$/i, '').replace(/[-_]+/g, ' ').trim() || name;
type Picked = { folder: string; rel: string; file: File };
async function openZips(list: File[]): Promise<Picked[]> {
  const out: Picked[] = [];
  for (const f of list) {
    let inside: Record<string, Uint8Array> = {};
    try { inside = unzipSync(new Uint8Array(await f.arrayBuffer()), { filter: e => PACKED.test(e.name) }); }
    catch { throw new Error(`${f.name} could not be opened. Please download it again.`); }
    const packed = Object.entries(inside);
    if (!packed.length) { out.push({ folder: zipLabel(f.name), rel: f.name, file: f }); continue; }
    for (const [path, data] of packed) {
      const { folder, rel } = relOf(path);
      const name = rel.split('/').pop() || 'file';
      out.push({ folder, rel, file: new File([data as BlobPart], name, { type: /\.zip$/i.test(name) ? 'application/zip' : '', lastModified: f.lastModified }) });
    }
  }
  return out;
}

function pickDeliverables(files: { file: File; rel: string }[]): BulkFile[] {
  const ok = (x: { file: File; rel: string }) => {
    const name = x.rel.split('/').pop() || '';
    const dir = x.rel.includes('/') ? x.rel.slice(0, x.rel.lastIndexOf('/')) : '';
    if (dir && NOT_FOR_CUSTOMERS_DIR.test(dir)) return false; // inside a listing/old/scripts folder
    if (NOT_FOR_CUSTOMERS_FILE.test(name)) return false;
    return CUSTOMER_TYPES.test(name) || isReadme(name);
  };
  const good = files.filter(ok);
  const zips = good.filter(x => /\.zip$/i.test(x.rel)).sort((p, q) => q.file.lastModified - p.file.lastModified);
  const chosen = new Set(zips.length ? [zips[0].rel] : good.map(x => x.rel));
  return files.map(x => ({ ...x, use: chosen.has(x.rel) }));
}

function guessSlug(folder: string, products: AdminProduct[]) {
  const f = norm(folder);
  const exact = products.find(p => norm(p.name) === f || norm(p.slug) === f);
  if (exact) return exact.slug;
  // "Author Launch Kit Cosy Paper" is the Cosy Paper Edition, not the original kit.
  const longer = products.filter(p => norm(p.name).includes(f));
  if (longer.length === 1) return longer[0].slug;
  const part = products.filter(p => f.includes(norm(p.name)) || norm(p.name).includes(f));
  return part.length === 1 ? part[0].slug : '';
}

function BulkFiles({ products, onDone }: { products: AdminProduct[]; onDone: () => void }) {
  const [rows, setRows] = useState<BulkRow[] | null>(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [log, setLog] = useState<Record<string, { ok: boolean | null; text: string }>>({});
  const [result, setResult] = useState<{ ok: number; failed: number; skipped: number } | null>(null);
  const missing = products.filter(p => p.status === 'live' && !p.file).length;
  const withFile = products.filter(p => p.file).length;
  const fileOf = (slug: string) => products.find(p => p.slug === slug)?.file || null;
  const already = (r: BulkRow) => !!r.slug && fileOf(r.slug) === uploadName(r);
  const willSend = (r: BulkRow) => !!r.slug && r.files.some(f => f.use) && (!already(r) || r.replace);
  const say = (folder: string, ok: boolean | null, text: string) => setLog(l => ({ ...l, [folder]: { ok, text } }));

  const pickFolder = (list: File[]) => show(
    list.map(file => ({ ...relOf((file as File & { webkitRelativePath?: string }).webkitRelativePath || file.name), file })),
    'No "Customer download" folders were found in there. Pick the "1 Live on store" folder, or use Choose ZIP files instead.',
  );
  const pickZips = async (list: File[]) => {
    if (!list.length) return;
    try { show(await openZips(list), 'Nothing to save was found in there.'); }
    catch (e) { setRows(null); setResult(null); setNote((e as Error).message); }
  };

  const show = (list: Picked[], none: string) => {
    const groups = new Map<string, { file: File; rel: string }[]>();
    for (const { folder, rel, file } of list) {
      if (!folder || !rel || junk(rel.split('/').pop() || '')) continue;
      groups.set(folder, [...(groups.get(folder) || []), { file, rel }]);
    }
    const r = Array.from(groups.entries()).map(([folder, fs]) => ({
      folder, slug: guessSlug(folder, products), open: false, replace: false,
      files: pickDeliverables(fs.sort((x, y) => x.rel.localeCompare(y.rel))),
    }));
    r.sort((x, y) => x.folder.localeCompare(y.folder));
    setLog({});
    setResult(null);
    setRows(r);
    setNote(r.length ? '' : none);
  };

  const update = (i: number, f: (r: BulkRow) => BulkRow) => setRows(rs => rs!.map((x, j) => (j === i ? f(x) : x)));

  const connect = async () => {
    if (!rows) return;
    setBusy(true);
    setResult(null);
    let ok = 0, failed = 0, skipped = 0;
    for (const r of rows) {
      const use = r.files.filter(f => f.use);
      if (!willSend(r)) { skipped++; continue; }
      try {
        say(r.folder, null, 'Preparing…');
        let file: File;
        if (use.length === 1) file = use[0].file;
        else {
          const entries: Record<string, Uint8Array> = {};
          for (const f of use) entries[f.rel] = new Uint8Array(await f.file.arrayBuffer());
          file = new File([zipSync(entries, { level: 6 })], `${r.slug}.zip`, { type: 'application/zip' });
        }
        const s = await api<{ uploadUrl: string; path: string }>('/api/admin/upload', { method: 'POST', json: { slug: r.slug, kind: 'download', filename: file.name } });
        await uploadWithProgress(s.uploadUrl, file, pct => say(r.folder, null, `Uploading ${pct}%`));
        await api(`/api/admin/catalog/${r.slug}/file`, { method: 'POST', json: { path: s.path } });
        say(r.folder, true, `Saved. Customers now get ${file.name}`);
        ok++;
      } catch (e) {
        say(r.folder, false, `Not saved: ${(e as Error).message}`);
        failed++;
      }
    }
    setBusy(false);
    setResult({ ok, failed, skipped });
    onDone();
  };

  const taken = new Set((rows || []).map(r => r.slug).filter(Boolean));
  const ready = (rows || []).filter(willSend).length;
  const done = (rows || []).filter(r => already(r) && !r.replace).length;
  return (
    <section className="bo-card bo-stack">
      <div>
        <h2 style={{ margin: 0 }}>Connect all download files at once</h2>
        <div className="bo-muted">
          <strong>{withFile} of {products.length} products have a download file saved.</strong>{' '}
          {missing ? `${missing} live product${missing === 1 ? ' has' : 's have'} none yet. ` : ''}
          Choose one ZIP, or as many as you like, and each one is matched to its product. You can also pick your whole <strong>1 Live on store</strong> folder: only the real customer files in each <em>Customer download</em> folder are used. Click a product to see exactly what customers will get.
        </div>
        <div className="bo-small" style={{ marginTop: 6 }}>Nothing is sent until you press Save, and products that already have the same file are skipped. If you pick a folder, your browser may ask whether to “upload” it. That only lets this page look inside.</div>
      </div>
      <div className="bo-row">
      <label className="bo-btn primary" style={{ position: 'relative' }}>
        Choose ZIP files…
        <input type="file" multiple accept=".zip,application/zip,application/x-zip-compressed" disabled={busy} style={{ position: 'absolute', width: 1, height: 1, opacity: 0 }}
          onChange={e => { const f = Array.from(e.target.files || []); e.target.value = ''; pickZips(f); }} />
      </label>
      <label className="bo-btn" style={{ position: 'relative' }}>
        Choose a folder…
        <input type="file" multiple style={{ position: 'absolute', width: 1, height: 1, opacity: 0 }}
          ref={el => { if (el) { el.setAttribute('webkitdirectory', ''); el.setAttribute('directory', ''); } }}
          onChange={e => { const f = Array.from(e.target.files || []); e.target.value = ''; pickFolder(f); }} />
      </label>
      </div>
      {rows && rows.length > 0 && (
        <>
          <div className="bo-list">
            {rows.map((r, i) => {
              const use = r.files.filter(f => f.use);
              const summary = !use.length ? 'Nothing suitable found, so this is skipped' : use.length === 1 ? use[0].rel.split('/').pop() : `${use.length} files, zipped together`;
              return (
                <div key={r.folder} className="bo-item" style={{ cursor: 'default', flexWrap: 'wrap' }}>
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <span style={{ fontWeight: 600 }}>{r.folder}</span><br />
                    <button type="button" className="bo-small" style={{ background: 'none', border: 0, padding: 0, color: '#4A2545', textDecoration: 'underline', cursor: 'pointer' }}
                      onClick={() => update(i, x => ({ ...x, open: !x.open }))}>
                      {summary}{r.files.length > use.length ? ` (${r.files.length - use.length} other file${r.files.length - use.length === 1 ? '' : 's'} left out)` : ''}
                    </button>
                    {log[r.folder]
                      ? <span className={`bo-tag ${log[r.folder].ok === true ? 'ok' : log[r.folder].ok === false ? 'bad' : 'grey'}`} style={{ marginLeft: 8 }}>{log[r.folder].text}</span>
                      : already(r)
                        ? <span className="bo-tag ok" style={{ marginLeft: 8 }}>✓ Already saved</span>
                        : r.slug && r.files.some(f => f.use)
                          ? <span className="bo-tag soon" style={{ marginLeft: 8 }}>{fileOf(r.slug) ? 'New version: will replace the old file' : 'New: will be saved'}</span>
                          : null}
                    {already(r) && !log[r.folder] && (
                      <label className="bo-small" style={{ display: 'inline-flex', gap: 6, alignItems: 'center', marginLeft: 10 }}>
                        <input type="checkbox" checked={r.replace} disabled={busy} onChange={e => update(i, x => ({ ...x, replace: e.target.checked }))} />
                        Upload again anyway
                      </label>
                    )}
                  </span>
                  <select className="bo-input" style={{ maxWidth: 260 }} aria-label={`Product for ${r.folder}`} value={r.slug} disabled={busy}
                    onChange={e => update(i, x => ({ ...x, slug: e.target.value }))}>
                    <option value="">Skip this one</option>
                    {products.map(p => <option key={p.slug} value={p.slug} disabled={taken.has(p.slug) && p.slug !== r.slug}>{p.name}{p.file ? ' (has a file)' : ''}</option>)}
                  </select>
                  {r.open && (
                    <div style={{ flexBasis: '100%', marginTop: 8, fontSize: 13, lineHeight: 1.7 }}>
                      {r.files.map((f, k) => (
                        <label key={f.rel} style={{ display: 'flex', gap: 8, alignItems: 'center', color: f.use ? '#2A1B26' : '#9A8A92' }}>
                          <input type="checkbox" checked={f.use} disabled={busy}
                            onChange={e => update(i, x => ({ ...x, files: x.files.map((y, m) => (m === k ? { ...y, use: e.target.checked } : y)) }))} />
                          <span>{f.rel}</span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <div className="bo-row">
            <button className="bo-btn primary" disabled={busy || !ready} onClick={connect}>
              {busy ? 'Saving… keep this page open' : ready ? `Save ${ready} product${ready === 1 ? '' : 's'}` : 'Nothing new to save'}
            </button>
            <span className="bo-small">{done ? `${done} already saved and skipped. ` : ''}Ticked files are what customers get.</span>
          </div>
          {result && (
            <div className={`bo-need ${result.failed ? 'urgent' : 'info'}`} role="status">
              <span>
                <strong>{result.failed ? 'Finished, but some were not saved.' : 'All done. Everything is saved.'}</strong>{' '}
                {result.ok} saved{result.failed ? `, ${result.failed} not saved (marked in red above)` : ''}{result.skipped ? `, ${result.skipped} skipped because they were already saved or had no file` : ''}.
                {result.failed ? ' Try again later or tell Claude what the red message says.' : ' You don’t need to upload these again.'}
              </span>
            </div>
          )}
        </>
      )}
      {note && <div className="bo-small">{note}</div>}
    </section>
  );
}

// ─── "Start here" welcome message for one product ───────────────────────────
type WelcomeMsg = { greeting: string; steps: string[]; tip: string };
function WelcomeEditor({ slug, run }: { slug: string; run: Run }) {
  const [w, setW] = useState<WelcomeMsg | null>(null);
  const [on, setOn] = useState(true);
  const [edited, setEdited] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const blank: WelcomeMsg = { greeting: '', steps: ['', '', ''], tip: '' };
  const fill = (x: WelcomeMsg | null) => (x ? { ...x, steps: [...x.steps, '', '', ''].slice(0, Math.max(3, x.steps.length)) } : blank);

  useEffect(() => {
    run(() => api<{ welcome: WelcomeMsg | null; edited: boolean }>(`/api/admin/welcome?slug=${slug}`)).then(r => {
      if (!r) return;
      setW(fill(r.welcome)); setOn(!!r.welcome || !r.edited); setEdited(r.edited); setLoaded(true);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug, run]);

  async function save() {
    if (!w) return;
    setBusy(true);
    const r = await run(() => api<{ welcome: WelcomeMsg | null }>('/api/admin/welcome', { method: 'PUT', json: { slug, welcome: { ...w, steps: w.steps.filter(x => x.trim()) }, off: !on } }), on ? 'Welcome message saved.' : 'Welcome message switched off.');
    setBusy(false);
    if (r) { setEdited(true); if (r.welcome) setW(fill(r.welcome)); }
  }
  async function reset() {
    setBusy(true);
    const r = await run(() => api<{ welcome: WelcomeMsg | null }>(`/api/admin/welcome?slug=${slug}`, { method: 'DELETE' }), 'Back to the original draft.');
    setBusy(false);
    if (r) { setW(fill(r.welcome)); setOn(true); setEdited(false); }
  }

  if (!loaded || !w) return <section className="bo-card"><div className="bo-muted">Loading welcome message…</div></section>;
  return (
    <section className="bo-card bo-stack">
      <div className="bo-between">
        <div>
          <h2 style={{ margin: 0 }}>Welcome message</h2>
          <div className="bo-muted">A short “start here” that leads buyers into the product. It appears in their download email and on the thank-you page.</div>
        </div>
        <label className="bo-row" style={{ gap: 8, fontWeight: 600 }}>
          <input type="checkbox" checked={on} onChange={e => setOn(e.target.checked)} /> Show it
        </label>
      </div>
      {on && <>
        <Field label="Greeting"><textarea rows={2} maxLength={400} value={w.greeting} onChange={e => setW({ ...w, greeting: e.target.value })} /></Field>
        {w.steps.map((st, i) => (
          <Field key={i} label={`Step ${i + 1}`}><input maxLength={400} value={st} onChange={e => setW({ ...w, steps: w.steps.map((x, j) => (j === i ? e.target.value : x)) })} /></Field>
        ))}
        <Field label="Tip (optional)"><input maxLength={400} value={w.tip} onChange={e => setW({ ...w, tip: e.target.value })} /></Field>
      </>}
      <div className="bo-row">
        <button className="bo-btn primary" disabled={busy} onClick={save}>{busy ? 'Saving…' : 'Save welcome message'}</button>
        {edited && <button className="bo-btn" disabled={busy} onClick={reset}>Go back to the original draft</button>}
        <span className="bo-small">{edited ? 'Your version.' : 'This is a first draft written for you. Change anything you like.'}</span>
      </div>
    </section>
  );
}

// ─── One product ─────────────────────────────────────────────────────────────
type Draft = {
  name: string; tagline: string; description: string; features: string; seoTitle: string; seoDescription: string;
  image: string; gallery: string[]; price: string; salePrice: string; status: 'live' | 'coming-soon' | 'early';
};
const toDraft = (p: AdminProduct): Draft => ({
  name: p.name, tagline: p.tagline, description: p.description, features: p.features.join('\n'),
  seoTitle: p.seoTitle, seoDescription: p.seoDescription, image: p.image, gallery: p.gallery,
  price: p.basePrice != null ? String(p.basePrice) : '', salePrice: p.salePrice != null ? String(p.salePrice) : '', status: p.status,
});

function ProductView({ slug, go, run, say }: { slug: string; go: Go; run: Run; say: (m: string, ok?: boolean) => void }) {
  const [p, setP] = useState<AdminProduct | null>(null);
  const [d, setD] = useState<Draft | null>(null);
  const [saving, setSaving] = useState(false);
  const [upload, setUpload] = useState<{ what: string; pct: number } | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    run(() => api<{ product: AdminProduct }>(`/api/admin/catalog/${slug}`)).then(r => {
      if (r) { setP(r.product); setD(toDraft(r.product)); } else setNotFound(true);
    });
  }, [slug, run]);

  const dirty = useMemo(() => !!p && !!d && JSON.stringify(toDraft(p)) !== JSON.stringify(d), [p, d]);
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD(x => (x ? { ...x, [k]: v } : x));

  async function save() {
    if (!d) return;
    setSaving(true);
    const r = await run(() => api<{ product: AdminProduct }>(`/api/admin/catalog/${slug}`, {
      method: 'PATCH',
      json: {
        content: {
          name: d.name, tagline: d.tagline, description: d.description,
          features: d.features.split('\n').map(s => s.trim()).filter(Boolean),
          seoTitle: d.seoTitle, seoDescription: d.seoDescription, image: d.image, gallery: d.gallery,
        },
        price: d.price, salePrice: d.salePrice || null, status: d.status,
      },
    }), 'Saved. The shop updates within a minute.');
    setSaving(false);
    if (r) { setP(r.product); setD(toDraft(r.product)); }
  }

  async function uploadDownload(files: File[]) {
    const file = files[0];
    if (!file) return;
    setUpload({ what: file.name, pct: 0 });
    const ok = await run(async () => {
      const s = await api<{ uploadUrl: string; path: string }>('/api/admin/upload', { method: 'POST', json: { slug, kind: 'download', filename: file.name } });
      await uploadWithProgress(s.uploadUrl, file, pct => setUpload({ what: file.name, pct }));
      await api(`/api/admin/catalog/${slug}/file`, { method: 'POST', json: { path: s.path } });
      return true;
    }, 'Download file added. Every buyer now gets this file.');
    setUpload(null);
    if (ok) {
      const r = await run(() => api<{ product: AdminProduct }>(`/api/admin/catalog/${slug}`));
      if (r) setP(prev => (prev ? { ...prev, file: r.product.file, missing: r.product.missing, dbId: r.product.dbId } : r.product));
    }
  }

  async function uploadPhotos(files: File[]) {
    const urls: string[] = [];
    for (const file of files) {
      setUpload({ what: file.name, pct: 0 });
      const url = await run(async () => {
        const s = await api<{ uploadUrl: string; publicUrl: string }>('/api/admin/upload', { method: 'POST', json: { slug, kind: 'image', filename: file.name } });
        await uploadWithProgress(s.uploadUrl, file, pct => setUpload({ what: file.name, pct }));
        return s.publicUrl;
      });
      if (url) urls.push(url);
    }
    setUpload(null);
    if (!urls.length || !d) return;
    // Videos go in the video slot only via the catalogue for now; photos fill main + gallery.
    const all = [d.image, ...d.gallery].filter(src => src && !/coming-soon/i.test(src)).concat(urls);
    setD({ ...d, image: all[0], gallery: all.slice(1) });
    say(`${urls.length} photo${urls.length === 1 ? '' : 's'} added. Press Save to put ${urls.length === 1 ? 'it' : 'them'} on the shop.`);
  }

  function movePhoto(i: number, dir: -1 | 1 | 'remove') {
    if (!d) return;
    const all = [d.image, ...d.gallery].filter(Boolean);
    if (dir === 'remove') all.splice(i, 1);
    else { const j = i + dir; if (j < 0 || j >= all.length) return; [all[i], all[j]] = [all[j], all[i]]; }
    setD({ ...d, image: all[0] || '', gallery: all.slice(1) });
  }

  if (notFound) return <div className="bo-stack"><button className="bo-btn" onClick={() => go({ name: 'products' })}>← All products</button><div className="bo-empty">Product not found.</div></div>;
  if (!p || !d) return <div className="bo-empty">Loading…</div>;

  const photos = [d.image, ...d.gallery].filter(Boolean);
  const price = Number(d.price) || 0;
  const checklist: [boolean, string][] = [
    [!!d.name.trim() && !!d.description.trim(), 'Name and description'],
    [price > 0, 'Price'],
    [!!p.file, 'Download file'],
    [!!d.image && !/coming-soon/i.test(d.image), 'Main photo'],
  ];

  return (
    <div className="bo-stack" style={{ gap: 20 }}>
      <div className="bo-between" style={{ alignItems: 'center' }}>
        <div>
          <button className="bo-btn" style={{ minHeight: 0, padding: '4px 10px', border: 0, background: 'none' }} onClick={() => go({ name: 'products' })}>← All products</button>
          <h1>{p.name}</h1>
        </div>
        <div className="bo-row">
          <a className="bo-btn" href={`/products/${p.slug}`} target="_blank" rel="noreferrer">See it in the shop ↗</a>
          <button className="bo-btn primary" onClick={save} disabled={!dirty || saving}>{saving ? 'Saving…' : dirty ? 'Save changes' : 'Saved'}</button>
        </div>
      </div>

      <div className="bo-cols">
        <div className="wide bo-stack" style={{ gap: 20 }}>
          <section className="bo-card bo-stack">
            <h2 style={{ margin: 0 }}>The basics</h2>
            <Field label="Name"><input value={d.name} onChange={e => set('name', e.target.value)} /></Field>
            <Field label="One-line summary" hint="Shows on the product card in the shop."><input value={d.tagline} onChange={e => set('tagline', e.target.value)} /></Field>
            <Field label="Description"><textarea rows={6} value={d.description} onChange={e => set('description', e.target.value)} /></Field>
            <Field label="What’s included" hint="One per line. These show as the bullet list on the product page."><textarea rows={5} value={d.features} onChange={e => set('features', e.target.value)} /></Field>
            <div className="bo-small">Collection: <strong>{p.categoryLabel}</strong> · Type: <strong>{p.productType === 'template' ? 'Website template' : p.productType === 'planner' ? 'Planner / printable' : 'Mini app'}</strong></div>
          </section>

          <section className="bo-card bo-stack">
            <h2 style={{ margin: 0 }}>Photos</h2>
            {photos.length > 0 && (
              <div className="bo-photos">
                {photos.map((src, i) => (
                  <div key={src + i} className="bo-photo">
                    {/\.(mp4|webm)$/i.test(src) ? <video src={src} muted /> : <img src={src} alt={i === 0 ? 'Main photo' : `Photo ${i + 1}`} />}
                    {i === 0 && <span className="bo-tag" style={{ position: 'absolute', top: 6, left: 6, background: '#fff' }}>Main</span>}
                    <div className="bar">
                      <span style={{ display: 'flex', gap: 4 }}>
                        {i > 0 && <button aria-label="Move earlier" onClick={() => movePhoto(i, -1)}>←</button>}
                        {i < photos.length - 1 && <button aria-label="Move later" onClick={() => movePhoto(i, 1)}>→</button>}
                      </span>
                      <button onClick={() => movePhoto(i, 'remove')}>Remove</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <DropZone label="Drop photos here" accept="image/*" multiple onFiles={uploadPhotos} />
            <p className="bo-small" style={{ margin: 0 }}>The first photo is the one on the shop card and Google Shopping. Use the arrows to reorder. Press Save when you’re happy.</p>
          </section>

          <section className="bo-card bo-stack">
            <h2 style={{ margin: 0 }}>What the customer downloads</h2>
            {p.file ? (
              <div className="bo-file ok">
                <div style={{ flex: 1, minWidth: 200 }}>
                  <div style={{ fontWeight: 600 }}>{p.file}</div>
                  <div className="bo-small">Stored privately. Buyers get a personal link that works for a year.</div>
                </div>
                <a className="bo-btn" href={`/api/admin/catalog/${p.slug}/file`} target="_blank" rel="noreferrer">Download to check</a>
              </div>
            ) : (
              <div className="bo-file none">
                <div style={{ fontWeight: 600 }}>No file yet</div>
                <div className="bo-small" style={{ width: '100%' }}>{p.status !== 'coming-soon' ? 'Buyers are told their file is “on its way”. Add it below, then resend from their order.' : 'Add the file before you set this product live.'}</div>
              </div>
            )}
            <DropZone label={p.file ? 'Drop a new version here to replace it' : 'Drop the customer file here'} onFiles={uploadDownload} />
            <p className="bo-small" style={{ margin: 0 }}>Use the file from this product’s “Customer download” folder (Google Drive: KiTee Studio Products › 1 Live on store). Bundle several files into one .zip first. People who already bought get the newest version from their link.</p>
          </section>

          <WelcomeEditor slug={p.slug} run={run} />

          <details className="bo-card">
            <summary style={{ cursor: 'pointer', fontWeight: 600, fontSize: 18 }} className="serif">Google &amp; search (optional)</summary>
            <div className="bo-stack" style={{ marginTop: 14 }}>
              <p className="bo-muted" style={{ margin: 0 }}>Leave these empty and the shop writes them from the name and summary.</p>
              <Field label="Search title"><input value={d.seoTitle} onChange={e => set('seoTitle', e.target.value)} maxLength={70} /></Field>
              <Field label="Search description" hint={`${d.seoDescription.length}/160 characters`}><textarea rows={3} value={d.seoDescription} onChange={e => set('seoDescription', e.target.value)} maxLength={200} /></Field>
            </div>
          </details>
        </div>

        <aside className="narrow bo-stack" style={{ gap: 20 }}>
          <section className="bo-card bo-stack" style={{ gap: 10 }}>
            <h2 style={{ margin: 0 }}>In the shop</h2>
            <div role="radiogroup" aria-label="Who can see it" className="bo-stack" style={{ gap: 8 }}>
              {([['live', 'Live: people can buy it'], ['early', p.earlyUntil ? `${COMMITTEE} first: opens to everyone on ${new Date(p.earlyUntil).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}` : `${COMMITTEE} first: opens to everyone after a week`], ['coming-soon', 'Coming soon: shown, can’t buy']] as const).map(([v, l]) => (
                <label key={v} className={`bo-radio${d.status === v ? ' on' : ''}`}>
                  <input type="radio" name="status" checked={d.status === v} onChange={() => set('status', v)} /> {l}
                </label>
              ))}
            </div>
            {d.status !== 'coming-soon' && !p.file && <div className="bo-small" style={{ color: '#8A3A1A' }}>Heads up: this is live but has no download file yet.</div>}
          </section>

          <section className="bo-card bo-stack">
            <h2 style={{ margin: 0 }}>Price</h2>
            <Field label="Price (£)"><input inputMode="decimal" value={d.price} onChange={e => set('price', e.target.value.replace(/[^\d.]/g, ''))} /></Field>
            <Field label="Sale price (£), optional" hint="Leave empty for no sale."><input inputMode="decimal" value={d.salePrice} onChange={e => set('salePrice', e.target.value.replace(/[^\d.]/g, ''))} /></Field>
            <p className="bo-small" style={{ margin: 0 }}>Checkout and Google Shopping use this price automatically. Nothing to set up in Stripe.</p>
          </section>

          <section className="bo-card">
            <h2>Ready to sell?</h2>
            <ul className="bo-check" style={{ margin: 0, padding: 0 }}>
              {checklist.map(([ok, label]) => <li key={label} style={{ color: ok ? '#2F5A2A' : '#8A3A1A' }}>{ok ? '✓' : '○'} {label}{ok ? '' : ' missing'}</li>)}
            </ul>
          </section>
        </aside>
      </div>

      {upload && (
        <div className="bo-toast ok" role="status" style={{ minWidth: 280 }}>
          Uploading {upload.what}… {upload.pct}%
          <div className="bo-progress" style={{ marginTop: 8, background: 'rgba(255,255,255,.3)' }}><div style={{ width: `${upload.pct}%`, background: '#fff' }} /></div>
        </div>
      )}
    </div>
  );
}

// ─── Orders ──────────────────────────────────────────────────────────────────
type OrderGroup = { key: string; items: Order[]; email: string; name: string | null; created: string; total: number; refunded: boolean };
function groupOrders(orders: Order[]): OrderGroup[] {
  const map = new Map<string, OrderGroup>();
  for (const o of orders) {
    const k = orderKey(o);
    const g = map.get(k) || { key: k, items: [], email: o.customer_email, name: o.customer_name, created: o.created_at, total: 0, refunded: true };
    g.items.push(o);
    if (paid(o)) g.total += Number(o.amount_paid ?? o.amount ?? 0);
    if (o.status !== 'refunded') g.refunded = false;
    map.set(k, g);
  }
  return [...map.values()];
}

function OrdersView({ go, run }: { go: Go; run: Run }) {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [q, setQ] = useState('');
  const load = useCallback((search = '') => {
    run(() => api<{ orders: Order[] }>(`/api/admin/orders?search=${encodeURIComponent(search)}`)).then(r => r && setOrders(r.orders));
  }, [run]);
  useEffect(() => { load(); }, [load]);
  const groups = useMemo(() => groupOrders(orders || []), [orders]);

  return (
    <div className="bo-stack" style={{ gap: 20 }}>
      <div className="bo-between">
        <div><h1>Orders</h1><div className="bo-muted">Click an order to resend the download or refund it.</div></div>
        <form className="bo-row" onSubmit={e => { e.preventDefault(); load(q); }}>
          <input className="bo-input" style={{ maxWidth: 260 }} placeholder="Customer email" aria-label="Search by customer email" value={q} onChange={e => setQ(e.target.value)} />
          <button className="bo-btn" type="submit">Search</button>
        </form>
      </div>
      <section className="bo-card" style={{ padding: '8px 18px' }}>
        {!orders && <div className="bo-empty">Loading orders…</div>}
        {orders && groups.length === 0 && <div className="bo-empty">No orders found.</div>}
        <div className="bo-list">
          {groups.map(g => (
            <button key={g.key} className="bo-item" onClick={() => go({ name: 'order', key: g.key })}>
              <span style={{ flex: 1, minWidth: 0 }}>
                <span style={{ fontWeight: 600 }}>{g.name || g.email}</span><br />
                <span className="bo-small">{g.items.map(i => i.product_name).join(', ')} · {ago(g.created)}</span>
              </span>
              {g.refunded ? <span className="bo-tag grey">Refunded</span> : <span style={{ fontWeight: 600 }}>{money(g.total)}</span>}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

function OrderView({ orderKey: key, go, run }: { orderKey: string; go: Go; run: Run }) {
  const [items, setItems] = useState<Order[] | null>(null);
  const [others, setOthers] = useState<number>(0);
  const [busy, setBusy] = useState<string | null>(null);
  const [refund, setRefund] = useState<Order | null>(null);

  const load = useCallback(async () => {
    const r = await run(() => api<{ orders: Order[] }>(`/api/admin/orders?session=${encodeURIComponent(key)}`));
    if (!r) return;
    setItems(r.orders);
    const email = r.orders[0]?.customer_email;
    if (email) {
      const all = await run(() => api<{ orders: Order[] }>(`/api/admin/orders?email=${encodeURIComponent(email)}`));
      if (all) setOthers(groupOrders(all.orders).length);
    }
  }, [key, run]);
  useEffect(() => { load(); }, [load]);

  async function resend(o: Order, reset = false) {
    setBusy(o.id + (reset ? 'r' : ''));
    await run(() => api('/api/resend-download', { method: 'POST', json: { orderId: o.id, reset } }),
      reset ? 'Fresh link sent. Their download count is reset.' : 'Download email sent again.');
    setBusy(null);
  }
  async function doRefund() {
    if (!refund) return;
    setBusy('refund');
    const ok = await run(() => api('/api/admin/orders/refund', { method: 'POST', json: { orderId: refund.id } }), 'Refunded. The money goes back to their card in 5 to 10 days.');
    setBusy(null); setRefund(null);
    if (ok) load();
  }

  if (!items) return <div className="bo-empty">Loading…</div>;
  if (!items.length) return <div className="bo-stack"><button className="bo-btn" onClick={() => go({ name: 'orders' })}>← All orders</button><div className="bo-empty">Order not found.</div></div>;
  const first = items[0];

  return (
    <div className="bo-stack" style={{ gap: 20 }}>
      <div>
        <button className="bo-btn" style={{ minHeight: 0, padding: '4px 10px', border: 0, background: 'none' }} onClick={() => go({ name: 'orders' })}>← All orders</button>
        <h1>Order from {first.customer_name || first.customer_email}</h1>
        <div className="bo-muted">{first.customer_email} · Paid {when(first.created_at)}</div>
      </div>
      <div className="bo-cols">
        <section className="bo-card wide bo-stack">
          <h2 style={{ margin: 0 }}>What they bought</h2>
          {items.map(o => (
            <div key={o.id} className="bo-file" style={{ border: '1px solid #EADFD3', background: o.status === 'refunded' ? '#F6F3F0' : '#fff' }}>
              <div style={{ flex: 1, minWidth: 200 }}>
                <div style={{ fontWeight: 600 }}>{o.product_name}</div>
                <div className="bo-small">
                  {o.status === 'refunded' ? 'Refunded. Download link switched off.' : `Downloaded ${o.download_count || 0} time${o.download_count === 1 ? '' : 's'}`}
                </div>
              </div>
              <span style={{ fontWeight: 600 }}>{money(o.amount_paid ?? o.amount)}</span>
              {o.status !== 'refunded' && (
                <div className="bo-row" style={{ width: '100%', gap: 8 }}>
                  <button className="bo-btn primary" onClick={() => resend(o)} disabled={!!busy}>{busy === o.id ? 'Sending…' : 'Resend download email'}</button>
                  <button className="bo-btn" onClick={() => resend(o, true)} disabled={!!busy}>{busy === o.id + 'r' ? 'Sending…' : 'Send a fresh link'}</button>
                  <button className="bo-btn danger" onClick={() => setRefund(o)} disabled={!!busy}>Refund…</button>
                </div>
              )}
            </div>
          ))}
          <p className="bo-small" style={{ margin: 0 }}>“Send a fresh link” resets their download count, for when someone hits the 10-download limit.</p>
        </section>
        <aside className="bo-card narrow" style={{ fontSize: 14, lineHeight: 1.9 }}>
          <h2>Customer</h2>
          <div>{others} order{others === 1 ? '' : 's'} in total</div>
          <a href={`mailto:${first.customer_email}`}>Email them ↗</a><br />
          {first.stripe_session_id && <a href={`https://dashboard.stripe.com/search?query=${encodeURIComponent(first.customer_email)}`} target="_blank" rel="noreferrer">See payment in Stripe ↗</a>}
        </aside>
      </div>
      {refund && (
        <Confirm
          title="Refund this item?"
          body={<>This sends <strong>{money(refund.amount_paid ?? refund.amount)}</strong> back to {first.customer_name || first.customer_email} for <strong>{refund.product_name}</strong> and switches off their download link. It can’t be undone.</>}
          yes="Yes, refund" danger busy={busy === 'refund'} onYes={doRefund} onNo={() => setRefund(null)}
        />
      )}
    </div>
  );
}

// ─── Discount codes ──────────────────────────────────────────────────────────
function CodesView({ run }: { run: Run }) {
  const [codes, setCodes] = useState<Code[] | null>(null);
  const [form, setForm] = useState({ code: '', type: 'percent' as 'percent' | 'fixed', value: '20', max_uses: '', expires_at: '' });
  const [busy, setBusy] = useState(false);
  const [del, setDel] = useState<Code | null>(null);
  const load = useCallback(() => { run(() => api<{ codes: Code[] }>('/api/admin/discounts')).then(r => r && setCodes(r.codes)); }, [run]);
  useEffect(() => { load(); }, [load]);

  async function create(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    const ok = await run(() => api('/api/admin/discounts', {
      method: 'POST',
      json: {
        code: form.code.trim().toUpperCase(), type: form.type, value: Number(form.value), active: true,
        max_uses: form.max_uses ? Number(form.max_uses) : null, expires_at: form.expires_at || null,
      },
    }), `Code ${form.code.toUpperCase()} is ready to use.`);
    setBusy(false);
    if (ok) { setForm(f => ({ ...f, code: '', max_uses: '', expires_at: '' })); load(); }
  }
  async function patch(c: Code, updates: Partial<Code>, msg: string) {
    if (await run(() => api('/api/admin/discounts', { method: 'PATCH', json: { id: c.id, ...updates } }), msg)) load();
  }

  return (
    <div className="bo-stack" style={{ gap: 20 }}>
      <div><h1>Discount codes</h1><div className="bo-muted">Customers type these in their cart.</div></div>
      <form className="bo-card bo-stack" onSubmit={create}>
        <h2 style={{ margin: 0 }}>New code</h2>
        <div className="bo-grid2">
          <Field label="Code"><input required value={form.code} onChange={e => setForm(f => ({ ...f, code: e.target.value.toUpperCase().replace(/\s/g, '') }))} placeholder="e.g. WELCOME15" /></Field>
          <Field label="Discount">
            <span className="bo-row" style={{ gap: 8, flexWrap: 'nowrap' }}>
              <input required inputMode="decimal" value={form.value} onChange={e => setForm(f => ({ ...f, value: e.target.value.replace(/[^\d.]/g, '') }))} style={{ maxWidth: 110 }} />
              <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value as 'percent' | 'fixed' }))}>
                <option value="percent">% off</option><option value="fixed">£ off</option>
              </select>
            </span>
          </Field>
          <Field label="Ends on (optional)"><input type="date" value={form.expires_at} onChange={e => setForm(f => ({ ...f, expires_at: e.target.value }))} /></Field>
          <Field label="Most uses (optional)"><input inputMode="numeric" value={form.max_uses} onChange={e => setForm(f => ({ ...f, max_uses: e.target.value.replace(/\D/g, '') }))} placeholder="No limit" /></Field>
        </div>
        <div><button className="bo-btn primary" type="submit" disabled={busy || !form.code || !(Number(form.value) > 0)}>{busy ? 'Creating…' : 'Create code'}</button></div>
      </form>
      <section className="bo-card" style={{ padding: '8px 18px' }}>
        {!codes && <div className="bo-empty">Loading…</div>}
        {codes && codes.length === 0 && <div className="bo-empty">No codes yet.</div>}
        <div className="bo-list">
          {codes?.map(c => {
            const expired = !!c.expires_at && new Date(c.expires_at) < new Date();
            const usedUp = !!c.max_uses && (c.uses_count || 0) >= c.max_uses;
            return (
              <div key={c.id} className="bo-item" style={{ cursor: 'default', flexWrap: 'wrap' }}>
                <span style={{ flex: 1, minWidth: 180 }}>
                  <span style={{ fontWeight: 600, fontFamily: 'ui-monospace,monospace', letterSpacing: '.05em' }}>{c.code}</span>{' '}
                  {!c.active ? <span className="bo-tag grey">Off</span> : expired ? <span className="bo-tag grey">Ended</span> : usedUp ? <span className="bo-tag grey">Used up</span> : <span className="bo-tag ok">On</span>}<br />
                  <span className="bo-small">
                    {c.type === 'percent' ? `${c.value}% off` : `£${c.value} off`} · used {c.uses_count || 0}{c.max_uses ? ` of ${c.max_uses}` : ''} times
                    {c.expires_at ? ` · ${expired ? 'ended' : 'ends'} ${new Date(c.expires_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}` : ''}
                  </span>
                </span>
                <span className="bo-row" style={{ gap: 8 }}>
                  {c.expires_at && <button className="bo-btn" onClick={() => {
                    const base = Math.max(Date.now(), new Date(c.expires_at!).getTime());
                    patch(c, { expires_at: new Date(base + 7 * 86400_000).toISOString().slice(0, 10) }, `${c.code} now runs a week longer.`);
                  }}>+1 week</button>}
                  <button className="bo-btn" onClick={() => patch(c, { active: !c.active }, c.active ? `${c.code} switched off.` : `${c.code} switched on.`)}>{c.active ? 'Switch off' : 'Switch on'}</button>
                  <button className="bo-btn danger" onClick={() => setDel(c)}>Delete</button>
                </span>
              </div>
            );
          })}
        </div>
      </section>
      {del && <Confirm title={`Delete ${del.code}?`} body="Customers won’t be able to use it any more. Switching it off does the same but keeps it for later." yes="Delete" danger
        onNo={() => setDel(null)} onYes={async () => { const c = del; setDel(null); if (await run(() => api(`/api/admin/discounts?id=${c.id}`, { method: 'DELETE' }), `${c.code} deleted.`)) load(); }} />}
    </div>
  );
}

// ─── Subscribers ─────────────────────────────────────────────────────────────
// People who signed up for a freebie or the monthly email. Only "confirmed"
// people (they clicked the link in their email) get the monthly email.
type Sub = {
  id: string; email: string; firstName?: string; source: string; status: 'pending' | 'confirmed' | 'unsubscribed';
  createdAt: string; confirmedAt?: string; code?: string; codeUsed?: boolean; freebies: string[]; interests?: string[]; reasons: string[]; extras?: boolean;
};
const SUB_GROUPS: { id: ReasonId; label: string }[] = INTEREST_OPTIONS.map(o => ({ id: o.id, label: o.id === 'business' ? 'Business and creative work' : o.label }));

function SubscribersView({ run, say }: { run: Run; say: (m: string, ok?: boolean) => void }) {
  const [subs, setSubs] = useState<Sub[] | null>(null);
  const [last, setLast] = useState<{ subject: string; at: string; sent: number; failed: number } | null>(null);
  const [show, setShow] = useState<'confirmed' | 'all'>('confirmed');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [asking, setAsking] = useState<'send' | { remove: Sub } | null>(null);
  const [group, setGroup] = useState('all');
  const [addCode, setAddCode] = useState(true);
  const [extra, setExtra] = useState(false);
  const [addGuide, setAddGuide] = useState(true);
  const [parts, setParts] = useState<Record<string, string>>({});
  const [as, setAs] = useState('');

  const load = useCallback(() => {
    run(() => api<{ subscribers: Sub[]; lastSend: typeof last }>('/api/admin/subscribers')).then(r => { if (r) { setSubs(r.subscribers); setLast(r.lastSend); } });
  }, [run]);
  useEffect(() => { load(); }, [load]);

  const confirmed = (subs || []).filter(s => s.status === 'confirmed');
  const bought = confirmed.filter(s => s.codeUsed).length;
  const shown = (subs || []).filter(s => show === 'all' || s.status === 'confirmed');
  const inGroup = (s: Sub, g: string) => g === 'all' ? true : g === 'none' ? !s.reasons.length : s.reasons.includes(g);
  const audience = confirmed.filter(s => inGroup(s, group) && (!extra || s.extras));
  const groupLabel = group === 'all' ? 'everyone' : group === 'none' ? 'people who didn’t pick' : SUB_GROUPS.find(g => g.id === group)?.label;

  async function test() {
    setBusy(true);
    const r = await run(() => api<{ sentTo: string }>('/api/admin/subscribers', { method: 'POST', json: { action: 'test', subject, body, addCode, addGuide, parts, as } }));
    setBusy(false);
    if (r) say(`Test sent to ${r.sentTo}. Check how it looks.`);
  }
  async function sendAll() {
    setBusy(true);
    const r = await run(() => api<{ sent: number; failed: number }>('/api/admin/subscribers', { method: 'POST', json: { action: 'send', subject, body, group, addCode, extra, addGuide, parts } }));
    setBusy(false); setAsking(null);
    if (r) { say(r.failed ? `Sent to ${r.sent}. ${r.failed} didn’t go through.` : `Sent to ${r.sent} ${r.sent === 1 ? 'person' : 'people'}.`, !r.failed); setSubject(''); setBody(''); setParts({}); load(); }
  }
  async function remove(sub: Sub) {
    setBusy(true);
    const ok = await run(() => api(`/api/admin/subscribers?id=${sub.id}`, { method: 'DELETE' }), `${sub.email} removed.`);
    setBusy(false); setAsking(null);
    if (ok) load();
  }

  return (
    <div className="bo-stack" style={{ gap: 20 }}>
      <div className="bo-between" style={{ alignItems: 'center' }}>
        <div><h1>{COMMITTEE_NAME}</h1><div className="bo-muted">People who signed up for a freebie or your monthly email.</div></div>
        <a className="bo-btn" href="/api/admin/subscribers?format=csv">Download list (CSV)</a>
      </div>
      <div className="bo-row" style={{ gap: 12, flexWrap: 'wrap' }}>
        <section className="bo-card" style={{ flex: '1 1 160px' }}><div className="bo-small">Confirmed</div><div style={{ fontSize: 28, fontWeight: 600 }}>{confirmed.length}</div></section>
        <section className="bo-card" style={{ flex: '1 1 160px' }}><div className="bo-small">Waiting to confirm</div><div style={{ fontSize: 28, fontWeight: 600 }}>{(subs || []).filter(s => s.status === 'pending').length}</div></section>
        <section className="bo-card" style={{ flex: '1 1 160px' }}><div className="bo-small">Used their welcome code</div><div style={{ fontSize: 28, fontWeight: 600 }}>{bought}</div></section>
      </div>

      <section className="bo-card bo-stack">
        <h2 style={{ margin: 0 }}>Write an email</h2>
        <div className="bo-muted">Goes to confirmed subscribers in the group you pick. Leave a blank line between paragraphs. Links starting https:// become clickable. Every email ends with your name and a one-click unsubscribe link.{last && <> Last sent: “{last.subject}” on {new Date(last.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })} to {last.sent} people.</>}</div>
        <Field label="What kind" hint={extra ? 'Only goes to people who agreed to extras. Best kept for real news.' : undefined}><select value={extra ? 'extra' : 'monthly'} onChange={e => { const x = e.target.value === 'extra'; setExtra(x); setAddCode(!x); setAddGuide(!x); }}>
          <option value="monthly">This month’s email</option><option value="extra">A short extra (something new is out)</option>
        </select></Field>
        <Field label="Send to"><select value={group} onChange={e => setGroup(e.target.value)}>
          <option value="all">Everyone ({confirmed.length})</option>
          {SUB_GROUPS.map(g => <option key={g.id} value={g.id}>{g.label} ({confirmed.filter(s => inGroup(s, g.id)).length})</option>)}
          <option value="none">Didn’t pick a group ({confirmed.filter(s => inGroup(s, 'none')).length})</option>
        </select></Field>
        <Field label="Subject"><input value={subject} onChange={e => setSubject(e.target.value)} placeholder="e.g. A gentle December, and a new guide" /></Field>
        <Field label="Message"><textarea rows={10} value={body} onChange={e => setBody(e.target.value)} placeholder={'Hi! Here’s what’s new this month…\n\nNew guide: https://kiteestudio.com/guides/…'} /></Field>
        <details>
          <summary style={{ cursor: 'pointer', fontWeight: 600, minHeight: 44, display: 'flex', alignItems: 'center' }}>Add a part for each reason people joined (optional)</summary>
          <div className="bo-stack" style={{ gap: 12 }}>
            <div className="bo-muted">Everyone gets the message above. Under it, each person also gets the parts that match why they joined, all in the same email.</div>
            {SUB_GROUPS.map(g => <Field key={g.id} label={`${g.label} (${audience.filter(s => inGroup(s, g.id)).length})`}><textarea rows={3} value={parts[g.id] || ''} onChange={e => setParts({ ...parts, [g.id]: e.target.value })} /></Field>)}
          </div>
        </details>
        <label className="bo-row" style={{ gap: 10, alignItems: 'flex-start', cursor: 'pointer' }}>
          <input type="checkbox" checked={addGuide} onChange={e => setAddGuide(e.target.checked)} style={{ marginTop: 4 }} />
          <span>Add a guide picked for each person<br /><span className="bo-small">The newest guide on what brought them here that you haven’t already sent them.</span></span>
        </label>
        <label className="bo-row" style={{ gap: 10, alignItems: 'flex-start', cursor: 'pointer' }}>
          <input type="checkbox" checked={addCode} onChange={e => setAddCode(e.target.checked)} style={{ marginTop: 4 }} />
          <span>Add this month’s {COMMITTEE} code<br /><span className="bo-small">15% off, lasts 7 days. Each person gets their own code that works once, so it can’t be passed around. Made for you when you send.</span></span>
        </label>
        <div className="bo-row" style={{ gap: 10, flexWrap: 'wrap' }}>
          <select aria-label="Send the test as someone who came for" value={as} onChange={e => setAs(e.target.value)} style={{ width: 'auto' }}>
            <option value="">As someone who didn’t say why they joined</option>
            {SUB_GROUPS.map(g => <option key={g.id} value={g.id}>As someone here for: {g.label}</option>)}
          </select>
          <button className="bo-btn" onClick={test} disabled={busy || !subject || body.length < 10}>Send me a test</button>
          <button className="bo-btn primary" onClick={() => setAsking('send')} disabled={busy || !subject || body.length < 10 || !audience.length}>Send to {audience.length} {audience.length === 1 ? 'person' : 'people'}</button>
        </div>
      </section>

      <div className="bo-tabs" role="group" aria-label="Show">
        <button aria-pressed={show === 'confirmed'} onClick={() => setShow('confirmed')}>Confirmed ({confirmed.length})</button>
        <button aria-pressed={show === 'all'} onClick={() => setShow('all')}>Everyone ({subs?.length || 0})</button>
      </div>
      <section className="bo-card" style={{ padding: '8px 18px' }}>
        {!subs && <div className="bo-empty">Loading…</div>}
        {subs && shown.length === 0 && <div className="bo-empty">{show === 'confirmed' ? '✦ Nobody confirmed yet. They’ll appear here once someone signs up and confirms.' : 'Nobody has signed up yet.'}</div>}
        <div className="bo-list">
          {shown.map(s => (
            <div key={s.id} className="bo-item" style={{ cursor: 'default' }}>
              <span style={{ flex: 1, minWidth: 0 }}>
                <span style={{ fontWeight: 600 }}>{s.firstName ? `${s.firstName} · ` : ''}{s.email}</span><br />
                <span className="bo-small">From {s.source.replace(/-/g, ' ')}{s.interests?.length ? ` · ${s.interests.map(i => SUB_GROUPS.find(g => g.id === i)?.label || i).join(', ')}` : ''} · signed up {ago(s.createdAt)}{s.code ? ` · code ${s.code}${s.codeUsed ? ' (used)' : ''}` : ''}</span>
              </span>
              <span className="bo-row" style={{ gap: 8 }}>
                {s.status === 'confirmed' ? <span className="bo-tag ok">Confirmed</span> : s.status === 'pending' ? <span className="bo-tag soon">Not confirmed yet</span> : <span className="bo-tag grey">Unsubscribed</span>}
                <button className="bo-btn" style={{ minHeight: 0, padding: '4px 10px' }} onClick={() => setAsking({ remove: s })}>Remove</button>
              </span>
            </div>
          ))}
        </div>
      </section>

      {asking === 'send' && <Confirm title="Send this email?" yes={`Send to ${audience.length}`} busy={busy} onNo={() => setAsking(null)} onYes={sendAll}
        body={<>“{subject}” goes to {audience.length} confirmed {audience.length === 1 ? 'person' : 'people'} ({groupLabel}) now{addCode ? ', each with their own 15% code' : ''}. Emails can’t be unsent.</>} />}
      {asking && asking !== 'send' && <Confirm title="Remove this person?" yes="Remove" danger busy={busy} onNo={() => setAsking(null)} onYes={() => remove(asking.remove)}
        body={<>{asking.remove.email} is deleted from your list completely. Use this if someone asks you to delete their details.</>} />}
    </div>
  );
}

// ─── The Shelf ───────────────────────────────────────────────────────────────
// Books and links for /shelf, and the answers to "What do you wish existed?".
type Wish = { id: string; choice?: string; text?: string; email?: string; from?: 'finder'; at: string };
const NEW_PICK: Pick = { id: '', shelf: 'life', kind: 'book', title: '', by: '', url: '', note: '', live: false };

function ShelfView({ run }: { run: Run }) {
  const [picks, setPicks] = useState<Pick[] | null>(null);
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [edit, setEdit] = useState<Pick | null>(null);
  const [asking, setAsking] = useState<Pick | null>(null);
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    const r = await run(() => api<{ picks: Pick[]; wishes: Wish[] }>('/api/admin/shelf'));
    if (r) { setPicks(r.picks); setWishes(r.wishes); }
  }, [run]);
  useEffect(() => { load(); }, [load]);

  async function save(p: Pick, live: boolean) {
    setBusy(true);
    const ok = await run(() => api('/api/admin/shelf', { method: 'POST', json: { ...p, live } }), live ? 'On the shelf.' : 'Saved. It isn’t showing in the shop.');
    setBusy(false);
    if (ok) { setEdit(null); load(); }
  }
  async function remove(q: string, msg: string) {
    setBusy(true);
    const ok = await run(() => api(`/api/admin/shelf?${q}`, { method: 'DELETE' }), msg);
    setBusy(false); setAsking(null);
    if (ok) { setEdit(null); load(); }
  }
  const shelfName = (id: string) => SHELVES.find(s => s.id === id)?.name;
  const set = (x: Partial<Pick>) => setEdit(e => e && { ...e, ...x });
  const form = edit && (
    <section className="bo-card bo-stack">
      <h2 style={{ margin: 0 }}>{edit.id ? edit.title : 'Add a book or link'}</h2>
      <div className="bo-row" style={{ gap: 12, flexWrap: 'wrap' }}>
        <Field label="Shelf"><select value={edit.shelf} onChange={e => set({ shelf: e.target.value as Pick['shelf'] })}>{SHELVES.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></Field>
        <Field label="It’s a"><select value={edit.kind} onChange={e => set({ kind: e.target.value as Pick['kind'] })}><option value="book">Book</option><option value="link">Link</option></select></Field>
      </div>
      <Field label="Title"><input value={edit.title} onChange={e => set({ title: e.target.value })} /></Field>
      <Field label={edit.kind === 'book' ? 'Author' : 'What it is, e.g. YouTube channel'}><input value={edit.by} onChange={e => set({ by: e.target.value })} /></Field>
      <Field label={edit.kind === 'book' ? 'Web address (optional)' : 'Web address'}><input value={edit.url} onChange={e => set({ url: e.target.value })} placeholder="https://" /></Field>
      <label className="bo-row" style={{ gap: 10, alignItems: 'flex-start' }}><input type="checkbox" checked={!!edit.ad} onChange={e => set({ ad: e.target.checked })} style={{ marginTop: 4 }} /><span>This link earns us money (an affiliate link)<br /><span className="bo-small">It gets a clear “Ad” label, which the law asks for.</span></span></label>
      <Field label={edit.kind === 'link' ? 'Logo (leave it empty and we’ll find the site’s own logo and colours)' : 'Cover (leave it empty and we’ll find the real one)'}><input value={edit.picture || ''} onChange={e => set({ picture: e.target.value })} placeholder="https://" /></Field>
      <div><div style={{ fontWeight: 600, marginBottom: 8 }}>Also show it to</div><div className="bo-row" style={{ gap: 8, flexWrap: 'wrap' }}>{PEOPLE.map(p => { const on = !!edit.people?.includes(p.id); return <button key={p.id} type="button" className={`bo-btn${on ? ' primary' : ''}`} aria-pressed={on} onClick={() => set({ people: on ? edit.people!.filter(x => x !== p.id) : [...(edit.people || []), p.id] })}>{p.name}</button>; })}</div></div>
      <Field label="In your words: why it’s here, and who should skip it"><textarea rows={3} value={edit.note} onChange={e => set({ note: e.target.value })} /></Field>
      <div className="bo-row" style={{ gap: 10, flexWrap: 'wrap' }}>
        <button className="bo-btn primary" disabled={busy || !edit.title.trim() || !edit.note.trim()} onClick={() => save(edit, true)}>Put it on the shelf</button>
        <button className="bo-btn" disabled={busy || !edit.title.trim()} onClick={() => save(edit, false)}>{edit.live ? 'Take it off the shelf' : 'Save for later'}</button>
        {edit.id && <button className="bo-btn danger" disabled={busy} onClick={() => setAsking(edit)}>Delete</button>}
        <button className="bo-btn" onClick={() => setEdit(null)}>Cancel</button>
      </div>
    </section>
  );
  const list = (live: boolean) => (picks || []).filter(p => p.live === live).map(p => edit?.id === p.id ? <div key={p.id}>{form}</div> : (
    <div key={p.id} className="bo-item" style={{ cursor: 'default' }}>
      <span style={{ flex: 1, minWidth: 0 }}><span style={{ fontWeight: 600 }}>{p.title}</span><br /><span className="bo-small">{p.by} · {shelfName(p.shelf)}</span></span>
      <button className="bo-btn" onClick={() => setEdit(p)}>{live ? 'Change' : 'I rate this'}</button>
    </div>
  ));

  return (
    <div className="bo-stack" style={{ gap: 20 }}>
      <div className="bo-between" style={{ alignItems: 'center' }}>
        <div><h1>The Shelf</h1><div className="bo-muted">Your books and links, and what people wish existed.</div></div>
        <div className="bo-row" style={{ gap: 10, flexWrap: 'wrap' }}><a className="bo-btn" href="/shelf" target="_blank" rel="noopener noreferrer">See it ↗</a><button className="bo-btn primary" onClick={() => setEdit(NEW_PICK)}>Add a book or link</button></div>
      </div>
      {edit && !edit.id && form}
      <section className="bo-card bo-stack">
        <h2 style={{ margin: 0 }}>What people wish existed ({wishes.length})</h2>
        {wishes.length > 0 && <div className="bo-row" style={{ gap: 8, flexWrap: 'wrap' }}><span className="bo-tag">Couldn’t find it on Help me choose: {wishes.filter(w => w.from === 'finder').length}</span>{WISH_CHOICES.map(c => <span key={c.id} className="bo-tag grey">{c.label}: {wishes.filter(w => w.choice === c.id).length}</span>)}</div>}
        {picks && !wishes.length && <div className="bo-empty">No wishes yet. They’ll appear here as people send them.</div>}
        <div className="bo-list">{wishes.map(w => (
          <div key={w.id} className="bo-item" style={{ cursor: 'default' }}>
            <span style={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}><span style={{ fontWeight: 600 }}>{w.text || WISH_CHOICES.find(c => c.id === w.choice)?.label || w.choice}</span><br /><span className="bo-small">{ago(w.at)}{w.from === 'finder' ? ' · couldn’t find it on Help me choose' : ''}{w.text && w.choice ? ` · also picked “${WISH_CHOICES.find(c => c.id === w.choice)?.label || w.choice}”` : ''}{w.email ? ` · tell them if we make it: ${w.email}` : ''}</span></span>
            <button className="bo-btn" disabled={busy} onClick={() => remove(`wish=${w.id}`, 'Wish removed.')}>Remove</button>
          </div>
        ))}</div>
      </section>
      <DrawerCard run={run} />
      <section className="bo-card bo-stack"><h2 style={{ margin: 0 }}>On the shelf now</h2>{!picks && <div className="bo-empty">Loading…</div>}<div className="bo-list">{list(true)}</div></section>
      <section className="bo-card bo-stack"><h2 style={{ margin: 0 }}>Suggestions for you</h2><div className="bo-muted">Nobody sees these. If you know one and rate it, tap it and add a line in your own words.</div><div className="bo-list">{list(false)}</div></section>
      {asking && <Confirm title="Delete this?" yes="Delete" danger busy={busy} onNo={() => setAsking(null)} onYes={() => remove(`pick=${encodeURIComponent(asking.id)}`, 'Deleted.')} body={<>“{asking.title}” is removed from the shelf and from this list.</>} />}
    </div>
  );
}

// ─── Support ─────────────────────────────────────────────────────────────────
type Thread = {
  id: string; name: string; email: string; subject: string; status: 'open' | 'answered' | 'closed';
  createdAt: string; updatedAt: string; messages: { from: 'customer' | 'shop'; text: string; at: string }[];
};

function SupportView({ go, run }: { go: Go; run: Run }) {
  const [threads, setThreads] = useState<Thread[] | null>(null);
  const [show, setShow] = useState<'waiting' | 'all'>('waiting');
  useEffect(() => { run(() => api<{ threads: Thread[] }>('/api/admin/support')).then(r => r && setThreads(r.threads)); }, [run]);
  const shown = (threads || []).filter(t => show === 'all' || t.status === 'open');
  return (
    <div className="bo-stack" style={{ gap: 20 }}>
      <div><h1>Support</h1><div className="bo-muted">Messages from your Contact page. Customers get your reply by email.</div></div>
      <div className="bo-tabs" role="group" aria-label="Show">
        <button aria-pressed={show === 'waiting'} onClick={() => setShow('waiting')}>Waiting for you ({(threads || []).filter(t => t.status === 'open').length})</button>
        <button aria-pressed={show === 'all'} onClick={() => setShow('all')}>All ({threads?.length || 0})</button>
      </div>
      <section className="bo-card" style={{ padding: '8px 18px' }}>
        {!threads && <div className="bo-empty">Loading…</div>}
        {threads && shown.length === 0 && <div className="bo-empty">{show === 'waiting' ? '✦ Nobody is waiting on you.' : 'No messages yet.'}</div>}
        <div className="bo-list">
          {shown.map(t => {
            const last = t.messages[t.messages.length - 1];
            return (
              <button key={t.id} className="bo-item" onClick={() => go({ name: 'thread', id: t.id })}>
                <span style={{ flex: 1, minWidth: 0 }}>
                  <span style={{ fontWeight: 600 }}>{t.name}</span> <span className="bo-small">· {t.subject}</span><br />
                  <span className="bo-small" style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{last?.from === 'shop' ? 'You: ' : ''}{last?.text}</span>
                </span>
                <span className="bo-row" style={{ gap: 8 }}>
                  {t.status === 'open' ? <span className="bo-tag bad">Waiting</span> : t.status === 'answered' ? <span className="bo-tag ok">Answered</span> : <span className="bo-tag grey">Closed</span>}
                  <span className="bo-small">{ago(t.updatedAt)}</span>
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function ThreadView({ id, go, run, say }: { id: string; go: Go; run: Run; say: (m: string, ok?: boolean) => void }) {
  const [t, setT] = useState<Thread | null>(null);
  const [reply, setReply] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => { run(() => api<{ thread: Thread }>(`/api/admin/support?id=${id}`)).then(r => r && setT(r.thread)); }, [id, run]);

  async function send() {
    setBusy(true);
    const r = await run(() => api<{ thread: Thread; warning?: string }>('/api/admin/support', { method: 'POST', json: { id, text: reply } }));
    setBusy(false);
    if (r) { setT(r.thread); setReply(''); say(r.warning || `Reply sent to ${r.thread.email}.`, !r.warning); }
  }
  async function status(s: Thread['status']) {
    const r = await run(() => api<{ thread: Thread }>('/api/admin/support', { method: 'PATCH', json: { id, status: s } }), s === 'closed' ? 'Conversation closed.' : 'Marked as waiting.');
    if (r) setT(r.thread);
  }

  if (!t) return <div className="bo-empty">Loading…</div>;
  return (
    <div className="bo-stack" style={{ gap: 20 }}>
      <div className="bo-between" style={{ alignItems: 'center' }}>
        <div>
          <button className="bo-btn" style={{ minHeight: 0, padding: '4px 10px', border: 0, background: 'none' }} onClick={() => go({ name: 'support' })}>← All messages</button>
          <h1>{t.subject}</h1>
          <div className="bo-muted">{t.name} · {t.email}</div>
        </div>
        <div className="bo-row">
          <button className="bo-btn" onClick={() => go({ name: 'orders' })}>Find their order</button>
          {t.status !== 'closed' ? <button className="bo-btn" onClick={() => status('closed')}>Close</button> : <button className="bo-btn" onClick={() => status('open')}>Reopen</button>}
        </div>
      </div>
      <section className="bo-card bo-stack">
        {t.messages.map((m, i) => (
          <div key={i} style={{ alignSelf: m.from === 'shop' ? 'flex-end' : 'flex-start', maxWidth: '85%', background: m.from === 'shop' ? '#F1EAF3' : '#FBF7F0', border: '1px solid #EADFD3', borderRadius: 14, padding: '12px 16px' }}>
            <div className="bo-small" style={{ marginBottom: 4 }}>{m.from === 'shop' ? 'You' : t.name} · {when(m.at)}</div>
            <div style={{ whiteSpace: 'pre-wrap' }}>{m.text}</div>
          </div>
        ))}
      </section>
      <section className="bo-card bo-stack">
        <Field label="Your reply" hint="Sent to them by email, with a button to answer back here. Your own email address stays private.">
          <textarea rows={6} value={reply} onChange={e => setReply(e.target.value)} />
        </Field>
        <div><button className="bo-btn primary" onClick={send} disabled={busy || !reply.trim()}>{busy ? 'Sending…' : 'Send reply'}</button></div>
      </section>
    </div>
  );
}

// ─── Custom orders ───────────────────────────────────────────────────────────
// Enquiries from the public Custom work page (/custom): chat, quote, deposit
// and final payment through Stripe, all in one place.
type CStage = 'new' | 'quoted' | 'deposit' | 'progress' | 'delivered' | 'closed';
const CSTAGES: { id: CStage; label: string }[] = [
  { id: 'new', label: 'New' }, { id: 'quoted', label: 'Quoted' }, { id: 'deposit', label: 'Deposit paid' },
  { id: 'progress', label: 'In progress' }, { id: 'delivered', label: 'Delivered' }, { id: 'closed', label: 'Closed' },
];
type CPayment = { amount: number; sessionId: string | null; requestedAt: string; paidAt: string | null };
type CustomOrder = {
  id: string; name: string; email: string; kind: string; budget: string; timeline: string; link: string; description: string;
  files: { name: string; path: string; size: number; url?: string | null }[];
  stage: CStage; createdAt: string; updatedAt: string; waiting?: boolean;
  messages: { from: 'client' | 'shop'; text: string; at: string }[];
  quote: { items: string; total: number; depositPct: number; readyBy: string; carePlan: string; sentAt: string; currency?: string; kickoff?: string; fullTotal?: number; discountPct?: number } | null;
  deposit: CPayment | null; balance: CPayment | null; note: string;
  acceptance?: { name: string; email: string; buyer: 'business' | 'individual'; at: string; termsVersion: string; quote: string; ip: string } | null;
  referral?: { code: string; by: string; pct: number; at: string; reward?: { pct: number; amount: number; how: 'cash' | 'credit'; paidAt: string } };
};
const CUR_SYMBOL: Record<string, string> = { gbp: '£', usd: 'US$', cad: 'CA$', aud: 'A$', nzd: 'NZ$' };
const cmoney = (minor: number, cur?: string) => `${CUR_SYMBOL[cur || 'gbp'] || '£'}${(minor / 100).toLocaleString('en-GB', { minimumFractionDigits: minor % 100 ? 2 : 0, maximumFractionDigits: 2 })}`;
type CustomSettings = {
  open: boolean; depositPct: number;
  tiers: { id: string; name: string; from: number; blurb: string }[];
  care: { id: string; name: string; price: number; blurb: string }[];
};

function CustomOrdersView({ go, run }: { go: Go; run: Run }) {
  const [orders, setOrders] = useState<CustomOrder[] | null>(null);
  const [showClosed, setShowClosed] = useState(false);
  const [editing, setEditing] = useState(false);
  useEffect(() => { run(() => api<{ orders: CustomOrder[] }>('/api/admin/custom')).then(r => r && setOrders(r.orders)); }, [run]);
  const cols = CSTAGES.filter(s => s.id !== 'closed' || showClosed);
  const closedCount = (orders || []).filter(o => o.stage === 'closed').length;
  return (
    <div className="bo-stack" style={{ gap: 20 }}>
      <div className="bo-between">
        <div><h1>Custom orders</h1><div className="bo-muted">Enquiries from your Custom work page. Click one to reply, send a quote or move it along.</div></div>
        <div className="bo-row">
          <button className="bo-btn" onClick={() => window.open('/custom', '_blank')}>View your page ↗</button>
          <button className="bo-btn" aria-expanded={editing} onClick={() => setEditing(e => !e)}>{editing ? 'Close prices' : 'Prices on your page'}</button>
        </div>
      </div>
      {editing && <CustomSettingsCard run={run} />}
      <AddFinishedProject go={go} run={run} />
      {!orders ? <div className="bo-empty">Loading…</div> : orders.length === 0 ? (
        <section className="bo-card bo-empty">✦ No enquiries yet. They’ll appear here, and you’ll get an email for each one.</section>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 12, alignItems: 'start' }}>
          {cols.map(c => {
            const inCol = orders.filter(o => o.stage === c.id);
            return (
              <section key={c.id} aria-label={c.label} style={{ background: '#F3EADF', borderRadius: 14, padding: 12, display: 'flex', flexDirection: 'column', gap: 8, minHeight: 120 }}>
                <div className="bo-small" style={{ fontWeight: 600, display: 'flex', justifyContent: 'space-between', color: '#5E4630' }}>{c.label}<span>{inCol.length}</span></div>
                {inCol.map(o => (
                  <button key={o.id} className="bo-item" onClick={() => go({ name: 'project', id: o.id })}
                    style={{ background: '#fff', border: o.waiting ? '2px solid #B8893B' : '1px solid #EADFD3', borderRadius: 10, padding: '10px 12px', display: 'block', lineHeight: 1.35 }}>
                    <span style={{ fontWeight: 600, display: 'block' }}>{o.name}</span>
                    <span className="bo-small" style={{ display: 'block' }}>{o.kind} · {o.budget}</span>
                    <span className="bo-small" style={{ display: 'block', marginTop: 4 }}>
                      {o.waiting ? <span className="bo-tag bad">Waiting for you</span> : o.quote ? `Quote ${cmoney(o.quote.total, o.quote.currency)}` : ago(o.createdAt)}
                    </span>
                  </button>
                ))}
              </section>
            );
          })}
        </div>
      )}
      {closedCount > 0 && <div><button className="bo-btn" onClick={() => setShowClosed(s => !s)}>{showClosed ? 'Hide closed' : `Show closed (${closedCount})`}</button></div>}
    </div>
  );
}

// Reviews and portfolio. The client chooses on their private page; these
// switches can only go as far as they allowed, and their words can't be edited.
type SDetails = { title: string; summary: string; url: string; anonTitle: string; anonSummary: string };
type SPic = { url: string; anonSafe: boolean };
type SData = SDetails & {
  images: SPic[]; askedAt?: string; onPortfolio: boolean; onReview: boolean;
  answer?: { project: 'named' | 'anon' | 'no'; review: 'name' | 'role' | 'no'; words: string; name: string; business: string; role: string; at: string; seen: SDetails & { images: SPic[] } };
};
const sDetails = (s: SDetails) => ({ title: s.title, summary: s.summary, url: s.url, anonTitle: s.anonTitle, anonSummary: s.anonSummary });

// A plain list, so every choice is always visible, plus room to type your own.
// (A type-ahead box hid every option that didn't match what was already in it.)
const KIND_IDEAS = ['Website', 'Website and back office platform', 'Online shop', 'Booking system', 'Business app', 'Personal app', 'AI features', 'Business Kickstart'];
const OWN_KIND = '__own';
function KindField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [own, setOwn] = useState(() => !!value && !KIND_IDEAS.includes(value));
  return (
    <>
      <Field label="Type of project">
        <select required={!own} value={own ? OWN_KIND : value} onChange={e => { const v = e.target.value; setOwn(v === OWN_KIND); onChange(v === OWN_KIND ? '' : v); }}>
          <option value="" disabled>Choose one…</option>
          {KIND_IDEAS.map(k => <option key={k} value={k}>{k}</option>)}
          <option value={OWN_KIND}>Something else: type my own</option>
        </select>
      </Field>
      {own && <Field label="Your own wording"><input required autoFocus maxLength={60} value={value} onChange={e => onChange(e.target.value)} /></Field>}
    </>
  );
}

function ProjectKind({ id, kind, run, onSaved }: { id: string; kind: string; run: Run; onSaved: (kind: string) => void }) {
  const [draft, setDraft] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  if (draft === null) return <div><button type="button" className="bo-btn" style={{ minHeight: 0, padding: '4px 10px' }} onClick={() => setDraft(kind)}>Change type of project</button></div>;
  return (
    <form className="bo-row" style={{ alignItems: 'flex-end', marginTop: 8 }} onSubmit={async e => {
      e.preventDefault(); setBusy(true);
      const r = await run(() => api<{ kind: string }>('/api/admin/showcase', { method: 'POST', json: { id, action: 'kind', kind: draft } }), 'Type of project saved.');
      setBusy(false);
      if (r) { onSaved(r.kind); setDraft(null); }
    }}>
      <KindField value={draft} onChange={setDraft} />
      <button className="bo-btn primary" disabled={busy}>{busy ? 'Saving…' : 'Save type'}</button>
      <button type="button" className="bo-btn" onClick={() => setDraft(null)}>Cancel</button>
    </form>
  );
}

function AddFinishedProject({ go, run }: { go: Go; run: Run }) {
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ name: '', email: '', kind: '' });
  const [busy, setBusy] = useState(false);
  if (!open) return <div><button className="bo-btn" onClick={() => setOpen(true)}>Add a finished project</button></div>;
  return (
    <form className="bo-card bo-stack" onSubmit={async e => {
      e.preventDefault(); setBusy(true);
      const r = await run(() => api<{ id: string }>('/api/admin/showcase', { method: 'POST', json: { action: 'add-project', ...f } }));
      setBusy(false);
      if (r) go({ name: 'project', id: r.id });
    }}>
      <h2 style={{ margin: 0 }}>Add a finished project</h2>
      <div className="bo-muted">For work that didn’t come through your order form. You can then ask them for a review.</div>
      <div className="bo-grid2">
        <Field label="Their name"><input required value={f.name} onChange={e => setF({ ...f, name: e.target.value })} /></Field>
        <Field label="Their email"><input type="email" required value={f.email} onChange={e => setF({ ...f, email: e.target.value })} /></Field>
        <KindField value={f.kind} onChange={kind => setF({ ...f, kind })} />
      </div>
      <div className="bo-row"><button className="bo-btn primary" disabled={busy}>{busy ? 'Adding…' : 'Add project'}</button><button type="button" className="bo-btn" onClick={() => setOpen(false)}>Cancel</button></div>
    </form>
  );
}

function ShowcaseCard({ id, first, run, say }: { id: string; first: string; run: Run; say: (m: string, ok?: boolean) => void }) {
  const [s, setS] = useState<SData | null>(null);
  const [saved, setSaved] = useState('');
  const [link, setLink] = useState('');
  const [busy, setBusy] = useState('');
  const snap = (x: SData) => JSON.stringify([sDetails(x), x.images]);
  useEffect(() => {
    run(() => api<{ showcase: SData; link: string }>(`/api/admin/showcase?id=${id}`)).then(r => { if (r) { setS(r.showcase); setSaved(snap(r.showcase)); setLink(r.link); } });
  }, [id, run]);
  if (!s) return <section className="bo-card bo-empty">Loading…</section>;
  const dirty = snap(s) !== saved;
  const a = s.answer;
  const changedSince = a && JSON.stringify([sDetails(a.seen), a.seen.images]) !== saved;
  const ready = !!(s.title && s.summary && s.anonTitle);

  async function post(json: Record<string, unknown>, ok: string) {
    setBusy(String(json.action));
    const r = await run(() => api<{ showcase: SData; warning?: string }>('/api/admin/showcase', { method: 'POST', json: { id, ...json } }));
    setBusy('');
    if (!r) return false;
    // Switching something on keeps any wording still being typed.
    setS(prev => (json.action === 'publish' && prev ? { ...r.showcase, ...sDetails(prev), images: prev.images } : r.showcase));
    if (json.action !== 'publish') setSaved(snap(r.showcase));
    say(r.warning || ok, !r.warning);
    return true;
  }
  // One press: save anything still unsaved, then email the link.
  async function ask() {
    if (!s) return;
    if (dirty && !(await post({ action: 'save', details: sDetails(s), images: s.images }, 'Saved.'))) return;
    await post({ action: 'send' }, `Review request sent to ${first}.`);
  }
  const missing = [!s.title && 'Project name', !s.summary && 'What you built', !s.anonTitle && 'Title if they don’t want to be named'].filter(Boolean);
  async function addPictures(files: File[]) {
    setBusy('upload');
    for (const file of files) {
      const url = await run(async () => {
        const u = await api<{ uploadUrl: string; publicUrl: string }>('/api/admin/showcase', { method: 'POST', json: { id, action: 'upload', filename: file.name } });
        await uploadWithProgress(u.uploadUrl, file, () => {});
        return u.publicUrl;
      });
      if (url) setS(prev => (prev ? { ...prev, images: [...prev.images, { url, anonSafe: false }] } : prev));
    }
    setBusy('');
  }
  const field = (k: keyof SDetails) => ({ value: s[k], onChange: (e: { target: { value: string } }) => setS({ ...s, [k]: e.target.value }) });

  return (
    <section className="bo-card bo-stack">
      <h2 style={{ margin: 0 }}>Review and portfolio</h2>
      <div className="bo-muted">{first} chooses what’s shown on a private page. Nothing appears on your site until {first} says yes and you switch it on.</div>
      {!a && <div className="bo-need info">{s.askedAt ? <><strong>Request sent {when(s.askedAt)}.</strong>&nbsp;Waiting for {first} to answer.</> : <><strong>Nothing has been sent yet.</strong>&nbsp;Fill in the boxes, then press the email button at the bottom.</>}</div>}

      {a && (
        <div className="bo-need info" style={{ display: 'block' }}>
          <strong>{first} answered {when(a.at)}.</strong>{' '}
          Project: {a.project === 'named' ? 'show with their name' : a.project === 'anon' ? 'show without their name' : 'keep private'}. Review: {a.review === 'name' ? 'show with their name' : a.review === 'role' ? 'show without their name' : 'just for you'}.
          {a.words && <div style={{ whiteSpace: 'pre-wrap', marginTop: 8 }}>“{a.words}”</div>}
          <label className="bo-radio" style={{ marginTop: 10 }}>
            <input type="checkbox" checked={s.onPortfolio} disabled={!!busy || a.project === 'no'} onChange={e => post({ action: 'publish', portfolio: e.target.checked, review: s.onReview }, e.target.checked ? 'In your portfolio now.' : 'Taken off your portfolio.')} />
            In my portfolio{a.project === 'no' ? ' (locked: they said no)' : a.project === 'anon' ? ' (without their name)' : ''}
          </label>
          <label className="bo-radio">
            <input type="checkbox" checked={s.onReview} disabled={!!busy || a.review === 'no' || !a.words} onChange={e => post({ action: 'publish', portfolio: s.onPortfolio, review: e.target.checked }, e.target.checked ? 'Review is showing now.' : 'Review taken down.')} />
            Show the review{a.review === 'no' || !a.words ? ' (locked: private)' : ''}
          </label>
          {changedSince && <div style={{ marginTop: 8 }}>You’ve changed the details since {first} looked. The site still shows what they agreed to. Send the link again if you want them to approve the changes.</div>}
        </div>
      )}

      <Field label="Project name"><input {...field('title')} placeholder="e.g. the business name" /></Field>
      <Field label="What you built" hint="Shown under the name. Plain words."><textarea rows={3} {...field('summary')} /></Field>
      <Field label="Live website (optional)"><input {...field('url')} /></Field>
      <Field label="Title if they don’t want to be named" hint="e.g. A booking system for a small practice"><input {...field('anonTitle')} /></Field>
      <Field label="Description if unnamed (optional)" hint="Nothing that gives away who they are."><textarea rows={2} {...field('anonSummary')} /></Field>
      {s.images.length > 0 && <div className="bo-row" style={{ alignItems: 'flex-start' }}>
        {s.images.map((p, i) => (
          <div key={p.url} style={{ width: 170 }}>
            <img src={p.url} alt={`Picture ${i + 1}`} style={{ width: '100%', borderRadius: 8, border: '1px solid #EADFD3' }} />
            <label className="bo-small" style={{ display: 'flex', gap: 6 }}><input type="checkbox" checked={p.anonSafe} onChange={e => setS({ ...s, images: s.images.map((x, j) => (j === i ? { ...x, anonSafe: e.target.checked } : x)) })} />OK if unnamed</label>
            <button type="button" className="bo-btn" style={{ minHeight: 0, padding: '2px 8px' }} onClick={() => setS({ ...s, images: s.images.filter((_, j) => j !== i) })}>Remove</button>
          </div>
        ))}
      </div>}
      <DropZone label={busy === 'upload' ? 'Uploading…' : 'Add screenshots (made-up data only)'} accept="image/*" multiple onFiles={addPictures} />
      <div className="bo-row">
        <button className="bo-btn primary" disabled={!!busy || !ready} onClick={ask}>{busy === 'send' ? 'Sending…' : s.askedAt ? 'Email the link again' : `Email ${first} the review request`}</button>
        <button className="bo-btn" disabled={!!busy || !dirty} onClick={() => post({ action: 'save', details: sDetails(s), images: s.images }, 'Saved.')}>{dirty ? 'Save without sending' : 'Saved'}</button>
        <button className="bo-btn" disabled={dirty || !ready} onClick={() => { navigator.clipboard?.writeText(link); say('Link copied.'); }}>Copy their link</button>
      </div>
      {!ready && <div className="bo-small">To send, first fill in: {missing.join(', ')}. Screenshots and website are optional.</div>}
    </section>
  );
}

function CustomSettingsCard({ run }: { run: Run }) {
  const [s, setS] = useState<CustomSettings | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { run(() => api<{ settings: CustomSettings }>('/api/admin/custom?settings=1')).then(r => r && setS(r.settings)); }, [run]);
  if (!s) return <section className="bo-card bo-empty">Loading…</section>;
  async function save(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    const r = await run(() => api<{ settings: CustomSettings }>('/api/admin/custom', { method: 'PUT', json: { settings: s } }), 'Saved. Your Custom work page updates within a minute.');
    setBusy(false);
    if (r) setS(r.settings);
  }
  return (
    <form className="bo-card bo-stack" onSubmit={save}>
      <h2 style={{ margin: 0 }}>Prices on your Custom work page</h2>
      <label className="bo-radio" style={{ alignSelf: 'flex-start' }}>
        <input type="checkbox" checked={s.open} onChange={e => setS({ ...s, open: e.target.checked })} />
        Taking new projects (the page says “Now booking”; untick when you’re fully booked)
      </label>
      <div className="bo-grid2">
        <Field label="Usual deposit (%)" hint="Filled in for you on each new quote."><input type="number" min={10} max={100} value={s.depositPct} onChange={e => setS({ ...s, depositPct: Number(e.target.value) })} /></Field>
      </div>
      <div className="bo-small" style={{ fontWeight: 600 }}>Starting prices (£)</div>
      <div className="bo-grid2">
        {s.tiers.map((t, i) => (
          <Field key={t.id} label={t.name}><input type="number" min={0} value={t.from} onChange={e => setS({ ...s, tiers: s.tiers.map((x, j) => (j === i ? { ...x, from: Number(e.target.value) } : x)) })} /></Field>
        ))}
      </div>
      <div className="bo-small" style={{ fontWeight: 600 }}>Care plans (£ a month)</div>
      <div className="bo-grid2">
        {s.care.map((c, i) => (
          <Field key={c.id} label={c.name}><input type="number" min={0} value={c.price} onChange={e => setS({ ...s, care: s.care.map((x, j) => (j === i ? { ...x, price: Number(e.target.value) } : x)) })} /></Field>
        ))}
      </div>
      <div><button className="bo-btn primary" type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save prices'}</button></div>
    </form>
  );
}

function CustomOrderView({ id, go, run, say }: { id: string; go: Go; run: Run; say: (m: string, ok?: boolean) => void }) {
  const [o, setO] = useState<CustomOrder | null>(null);
  const [link, setLink] = useState('');
  const [reply, setReply] = useState('');
  const [note, setNote] = useState('');
  const [q, setQ] = useState({ items: '', total: '', depositPct: '50', readyBy: '', carePlan: '', currency: 'gbp', kickoff: '' });
  const [busy, setBusy] = useState('');
  const [confirmNo, setConfirmNo] = useState(false);

  useEffect(() => {
    run(() => api<{ order: CustomOrder; link: string }>(`/api/admin/custom?id=${id}`)).then(r => {
      if (!r) return;
      setO(r.order); setLink(r.link); setNote(r.order.note || '');
      if (r.order.quote) setQ({ items: r.order.quote.items, total: String((r.order.quote.fullTotal ?? r.order.quote.total) / 100), depositPct: String(r.order.quote.depositPct), readyBy: r.order.quote.readyBy, carePlan: r.order.quote.carePlan, currency: r.order.quote.currency || 'gbp', kickoff: r.order.quote.kickoff || '' });
      else api<{ settings: CustomSettings }>('/api/admin/custom?settings=1').then(x => setQ(v => ({ ...v, depositPct: String(x.settings.depositPct) }))).catch(() => {});
    });
  }, [id, run]);

  async function act(action: string, extra: Record<string, unknown>, okMsg: string, key = action) {
    setBusy(key);
    const r = await run(() => api<{ order: CustomOrder; warning?: string }>('/api/admin/custom', { method: 'POST', json: { id, action, ...extra } }));
    setBusy('');
    if (!r) return false;
    setO(prev => ({ ...r.order, files: prev?.files || r.order.files }));
    say(r.warning || okMsg, !r.warning);
    return true;
  }

  if (!o) return <div className="bo-empty">Loading…</div>;
  const gbp = (p: number) => cmoney(p, o.quote?.currency);
  const sym = CUR_SYMBOL[q.currency] || '£';
  const total = Number(String(q.total).replace(/[£$,\s]/g, '')) || 0;
  const off = o?.referral?.pct || 0;
  const pays = off ? Math.round(total * (100 - off)) / 100 : total;
  const dep = Math.round(pays * (Number(q.depositPct) || 0)) / 100;
  const stageLabel = CSTAGES.find(s => s.id === o.stage)?.label || o.stage;
  const first = o.name.split(' ')[0];
  // Added by hand as already done: nothing to quote, invoice or reply to, so
  // the page is just the review request (and their referral link).
  if (o.budget === 'Added by you' && !o.quote && o.messages.length === 0) return (
    <div className="bo-stack" style={{ gap: 20, maxWidth: 760 }}>
      <div>
        <button className="bo-btn" style={{ minHeight: 0, padding: '4px 10px', border: 0, background: 'none' }} onClick={() => go({ name: 'custom' })}>← All custom orders</button>
        <h1>{o.name} · {o.kind}</h1>
        <div className="bo-muted">{o.email} · Finished project, added {ago(o.createdAt)}</div>
        <ProjectKind id={id} kind={o.kind} run={run} onSaved={kind => setO(prev => (prev ? { ...prev, kind } : prev))} />
      </div>
      <ShowcaseCard id={id} first={first} run={run} say={say} />
      <ProjectReferralCard o={o} setO={setO} run={run} say={say} finished />
      <section className="bo-card bo-stack">
        <Field label="Private notes" hint="Only you see these."><textarea rows={3} value={note} onChange={e => setNote(e.target.value)} /></Field>
        <div><button className="bo-btn" disabled={!!busy || note === (o.note || '')} onClick={() => act('note', { text: note }, 'Notes saved.')}>Save notes</button></div>
      </section>
    </div>
  );

  return (
    <div className="bo-stack" style={{ gap: 20 }}>
      <div className="bo-between" style={{ alignItems: 'center' }}>
        <div>
          <button className="bo-btn" style={{ minHeight: 0, padding: '4px 10px', border: 0, background: 'none' }} onClick={() => go({ name: 'custom' })}>← All custom orders</button>
          <h1>{o.name} · {o.kind}</h1>
          <div className="bo-muted">{o.email} · {o.budget} · {o.timeline} · sent {ago(o.createdAt)}</div>
          <ProjectKind id={id} kind={o.kind} run={run} onSaved={kind => setO(prev => (prev ? { ...prev, kind } : prev))} />
          {o.referral && <div style={{ marginTop: 6 }}><span className="bo-tag soon">Referred by {o.referral.by} · {o.referral.pct ? `${o.referral.pct}% off` : 'January offer instead of 5%'}</span></div>}
        </div>
        <div className="bo-row">
          <span className="bo-tag grey" style={{ fontSize: 14, padding: '6px 12px' }}>{stageLabel}</span>
          <label className="bo-small">Move to{' '}
            <select className="bo-input" style={{ width: 'auto', display: 'inline-block', padding: '8px 10px' }} value={o.stage}
              onChange={e => act('stage', { stage: e.target.value }, `Moved to ${CSTAGES.find(s => s.id === e.target.value)?.label}.`)}>
              {CSTAGES.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </label>
        </div>
      </div>

      <div className="bo-cols">
        <div className="wide bo-stack">
          <section className="bo-card bo-stack">
            <h2 style={{ margin: 0 }}>Conversation</h2>
            {o.link && <div className="bo-small">Their link: <a href={/^https?:\/\//.test(o.link) ? o.link : `https://${o.link}`} target="_blank" rel="noreferrer noopener">{o.link}</a></div>}
            {o.files.length > 0 && <div className="bo-row" style={{ gap: 8 }}>
              {o.files.map((f, i) => f.url ? <a key={i} className="bo-btn" href={f.url} target="_blank" rel="noreferrer">📎 {f.name}</a> : <span key={i} className="bo-small">{f.name}</span>)}
            </div>}
            {o.messages.map((m, i) => (
              <div key={i} style={{ alignSelf: m.from === 'shop' ? 'flex-end' : 'flex-start', maxWidth: '85%', background: m.from === 'shop' ? '#F1EAF3' : '#FBF7F0', border: '1px solid #EADFD3', borderRadius: 14, padding: '12px 16px' }}>
                <div className="bo-small" style={{ marginBottom: 4 }}>{m.from === 'shop' ? 'You' : o.name} · {when(m.at)}</div>
                <div style={{ whiteSpace: 'pre-wrap' }}>{m.text}</div>
              </div>
            ))}
            {o.stage !== 'closed' && <>
              <Field label={`Reply to ${first}`} hint="Sent by email, with a button back to their private project page. Your own email stays private.">
                <textarea rows={5} value={reply} onChange={e => setReply(e.target.value)} />
              </Field>
              <div className="bo-row">
                <button className="bo-btn primary" disabled={!!busy || !reply.trim()} onClick={async () => { if (await act('reply', { text: reply }, `Reply sent to ${first}.`)) setReply(''); }}>{busy === 'reply' ? 'Sending…' : 'Send reply'}</button>
                {o.waiting && <button className="bo-btn" disabled={!!busy} onClick={() => act('done-waiting', {}, 'Marked as done. It won’t show as waiting.')}>Nothing to reply</button>}
                {['new', 'quoted'].includes(o.stage) && <button className="bo-btn danger" disabled={!!busy} onClick={() => setConfirmNo(true)}>Not a fit: send a kind no</button>}
              </div>
            </>}
          </section>
          <ShowcaseCard id={id} first={first} run={run} say={say} />
        </div>

        <div className="narrow bo-stack">
          <section className="bo-card bo-stack" style={{ border: '1.5px solid #B8893B' }}>
            <h2 style={{ margin: 0 }}>{o.quote ? 'Quote' : 'Send a quote'}</h2>
            {o.deposit?.paidAt ? (
              <div className="bo-stack" style={{ gap: 6 }}>
                <div style={{ whiteSpace: 'pre-wrap' }}>{o.quote?.items}</div>
                <div><strong>Total {gbp(o.quote!.total)}</strong>{o.quote?.discountPct ? ` (after ${o.quote.discountPct}% referral discount)` : ''}{o.quote?.readyBy ? ` · ready by ${o.quote.readyBy}` : ''}</div>
              </div>
            ) : <>
              <Field label="What’s included"><textarea rows={5} value={q.items} onChange={e => setQ({ ...q, items: e.target.value })} placeholder="e.g. 5-page website, booking form, setup guide, 2 rounds of changes" /></Field>
              <div className="bo-grid2" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))' }}>
                <Field label="Currency"><select value={q.currency} onChange={e => setQ({ ...q, currency: e.target.value })}>{Object.entries(CUR_SYMBOL).map(([c, x]) => <option key={c} value={c}>{c.toUpperCase()} ({x})</option>)}</select></Field>
                <Field label={`Total (${sym})`}><input inputMode="decimal" value={q.total} onChange={e => setQ({ ...q, total: e.target.value })} /></Field>
                <Field label="Deposit %"><input type="number" min={10} max={100} value={q.depositPct} onChange={e => setQ({ ...q, depositPct: e.target.value })} /></Field>
              </div>
              <Field label="Kickoff call" hint="The date work starts. Refunds after this follow the Client Agreement."><input value={q.kickoff} onChange={e => setQ({ ...q, kickoff: e.target.value })} placeholder="e.g. Mon 12 January" /></Field>
              <Field label="Ready by" hint="A date or “3 weeks after the deposit”."><input value={q.readyBy} onChange={e => setQ({ ...q, readyBy: e.target.value })} /></Field>
              <Field label="Care plan (optional)" hint="e.g. Growth, £95 a month after handover."><input value={q.carePlan} onChange={e => setQ({ ...q, carePlan: e.target.value })} /></Field>
              {total > 0 && off > 0 && <div className="bo-need info">Type your normal price. {o.referral!.by} referred {first}, so {off}% comes off automatically: {first} pays <strong>&nbsp;{sym}{pays.toLocaleString('en-GB')}</strong>.</div>}
              {total > 0 && <div className="bo-need info">{first} gets a quote page with an <strong>&nbsp;Accept and pay {sym}{dep.toLocaleString('en-GB')}&nbsp;</strong> button. They tick to accept the Client Agreement first. When they pay, this moves to Deposit paid by itself.</div>}
              <div><button className="bo-btn primary" disabled={!!busy || !q.items.trim() || total <= 0} onClick={() => act('quote', q, `Quote sent to ${first}.`)}>{busy === 'quote' ? 'Sending…' : o.quote ? 'Send updated quote' : `Send quote to ${first}`}</button></div>
            </>}
          </section>

          <section className="bo-card bo-stack">
            <h2 style={{ margin: 0 }}>Payments</h2>
            {o.acceptance ? (
              <div className="bo-need info" style={{ display: 'block' }}>
                <strong>Agreement accepted</strong> by {o.acceptance.name} ({o.acceptance.buyer === 'business' ? 'business' : 'individual'}) on {new Date(o.acceptance.at).toLocaleString('en-GB')}, terms v{o.acceptance.termsVersion}.
                <details><summary className="bo-small">Exact quote they accepted</summary><div className="bo-small" style={{ whiteSpace: 'pre-wrap' }}>{o.acceptance.quote}</div></details>
              </div>
            ) : o.quote && !o.deposit?.paidAt ? <div className="bo-muted">Agreement not accepted yet.</div> : null}
            {!o.quote ? <div className="bo-muted">Nothing yet. Payments appear here once you send a quote.</div> : <>
              <div>Deposit: {o.deposit ? <>{gbp(o.deposit.amount)} · {o.deposit.paidAt ? <span className="bo-tag ok">Paid {when(o.deposit.paidAt)}</span> : <span className="bo-tag grey">Waiting</span>}</> : '—'}</div>
              {o.deposit && !o.deposit.paidAt && <button className="bo-btn" style={{ alignSelf: 'flex-start' }} disabled={!!busy} onClick={() => act('paid', { part: 'deposit' }, 'Deposit marked as paid.', 'paid-d')}>They paid another way</button>}
              {o.quote.depositPct < 100 && <>
                <div>Final payment: {o.balance ? <>{gbp(o.balance.amount)} · {o.balance.paidAt ? <span className="bo-tag ok">Paid {when(o.balance.paidAt)}</span> : <span className="bo-tag grey">Requested</span>}</> : <span className="bo-muted">not requested yet</span>}</div>
                {o.deposit?.paidAt && !o.balance?.paidAt && <button className="bo-btn primary" style={{ alignSelf: 'flex-start' }} disabled={!!busy} onClick={() => act('balance', {}, `Final payment request sent to ${first}.`)}>{o.balance ? 'Send the payment request again' : 'It’s ready: request final payment'}</button>}
                {o.balance && !o.balance.paidAt && <button className="bo-btn" style={{ alignSelf: 'flex-start' }} disabled={!!busy} onClick={() => act('paid', { part: 'balance' }, 'Final payment marked as paid.', 'paid-b')}>They paid another way</button>}
              </>}
            </>}
            <div className="bo-small">Their private project page: <button className="bo-btn" style={{ minHeight: 0, padding: '2px 8px' }} onClick={() => { navigator.clipboard?.writeText(link); say('Link copied.'); }}>Copy link</button></div>
          </section>

          <ProjectReferralCard o={o} setO={setO} run={run} say={say} />

          <section className="bo-card bo-stack">
            <Field label="Private notes" hint="Only you see these."><textarea rows={4} value={note} onChange={e => setNote(e.target.value)} /></Field>
            <div><button className="bo-btn" disabled={!!busy || note === (o.note || '')} onClick={() => act('note', { text: note }, 'Notes saved.')}>Save notes</button></div>
          </section>
        </div>
      </div>

      {confirmNo && (
        <div className="bo-dialog" role="dialog" aria-modal="true" aria-label="Send a kind no">
          <div className="bo-stack">
            <h2 style={{ margin: 0 }}>Send {first} a kind no?</h2>
            <div className="bo-muted">They’ll get a short, friendly email saying it isn’t the right fit, and this moves to Closed. To write your own words, type them in the reply box first.</div>
            <div className="bo-row">
              <button className="bo-btn primary" onClick={async () => { setConfirmNo(false); if (await act('decline', { text: reply }, `Sent a kind no to ${first}.`)) setReply(''); }}>Send it</button>
              <button className="bo-btn" onClick={() => setConfirmNo(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Referrals ───────────────────────────────────────────────────────────────
type RLine = { orderId: string; client: string; kind: string; stage: CStage; total: number | null; currency?: string; status: 'waiting' | 'window' | 'due' | 'paid' | 'closed'; dueFrom: string | null; pct: number; cash: number; credit: number; reward?: { amount: number; how: 'cash' | 'credit'; paidAt: string } };
type RPartner = {
  code: string; name: string; email: string; status: 'pending' | 'active' | 'paused'; createdAt: string; source: string; about?: string; note?: string;
  link: string; lines: RLine[]; completed: number; partner: boolean; owed: number; soon: number; paidCash: number; credit: number;
};
const pence = (p: number) => `£${(p / 100).toLocaleString('en-GB', { minimumFractionDigits: p % 100 ? 2 : 0, maximumFractionDigits: 2 })}`;
const dayMonth = (d: string) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

function ProjectReferralCard({ o, setO, run, say, finished }: { finished?: boolean; o: CustomOrder; setO: (fn: (p: CustomOrder | null) => CustomOrder | null) => void; run: Run; say: (m: string, ok?: boolean) => void }) {
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState('');
  const first = o.name.split(' ')[0];
  async function post(json: Record<string, unknown>, ok: string) {
    setBusy(String(json.action));
    const r = await run(() => api<{ order?: CustomOrder; warning?: string }>('/api/admin/referrals', { method: 'POST', json }));
    setBusy('');
    if (!r) return;
    if (r.order) setO(prev => ({ ...r.order!, files: prev?.files || r.order!.files }));
    say(r.warning || ok, !r.warning);
  }
  return (
    <section className="bo-card bo-stack">
      <h2 style={{ margin: 0 }}>Referral</h2>
      {finished && !o.referral ? null : o.referral ? <>
        <div>Referred by <strong>{o.referral.by}</strong> (code {o.referral.code}). {o.referral.pct ? `${first} gets ${o.referral.pct}% off.` : `${first} took the January offer instead of the 5%, so nothing comes off the price.`}</div>
        <div className="bo-small">{o.referral.reward ? `Reward recorded: ${pence(o.referral.reward.amount)} ${o.referral.reward.how} on ${dayMonth(o.referral.reward.paidAt)}.` : 'Their reward shows in Referrals once this is paid in full.'}</div>
        {!o.quote && !o.referral.reward && <div><button className="bo-btn" disabled={!!busy} onClick={() => post({ action: 'detach', orderId: o.id }, 'Referral removed.')}>Remove referral</button></div>}
      </> : o.quote ? <div className="bo-muted">No referral. (A referral has to be added before the quote, so the discount is in it.)</div> : <>
        <div className="bo-small">Did someone send {first}? Add their code so {first} gets the discount and they get their reward.</div>
        <div className="bo-row"><input className="bo-input" style={{ maxWidth: 180 }} placeholder="Code" value={code} onChange={e => setCode(e.target.value.toUpperCase())} />
          <button className="bo-btn" disabled={!!busy || code.length < 4} onClick={() => post({ action: 'attach', orderId: o.id, code }, 'Referral added.')}>Add</button></div>
      </>}
      {(o.deposit?.paidAt || o.stage === 'delivered') && (
        <div className="bo-stack" style={{ gap: 6, ...(finished && !o.referral ? {} : { borderTop: '1px solid #EADFD3', paddingTop: 12 }) }}>
          <div className="bo-small">Happy clients are your best referrers. Give {first} their own link: friends get {o.referral?.pct || 5}% off and {first} earns 10%.</div>
          <div><button className="bo-btn primary" disabled={!!busy} onClick={() => post({ action: 'create', orderId: o.id }, `${first}’s referral link is on its way to them.`)}>{busy === 'create' ? 'Sending…' : `Give ${first} a referral link`}</button></div>
        </div>
      )}
    </section>
  );
}

function ReferralsView({ go, run, say }: { go: Go; run: Run; say: (m: string, ok?: boolean) => void }) {
  const [list, setList] = useState<RPartner[] | null>(null);
  const [f, setF] = useState({ name: '', email: '', code: '', note: '' });
  const [busy, setBusy] = useState('');
  const load = () => run(() => api<{ referrers: RPartner[] }>('/api/admin/referrals')).then(r => r && setList(r.referrers));
  useEffect(() => { load(); }, [run]); // eslint-disable-line react-hooks/exhaustive-deps
  async function post(json: Record<string, unknown>, ok: string) {
    setBusy(`${json.action}:${json.code || json.orderId || ''}`);
    const r = await run(() => api<{ warning?: string; message?: string }>('/api/admin/referrals', { method: 'POST', json }));
    setBusy('');
    if (!r) return false;
    say(r.warning || r.message || ok, !r.warning);
    await load();
    return true;
  }
  if (!list) return <div className="bo-empty">Loading…</div>;
  const pending = list.filter(r => r.status === 'pending');
  const partners = list.filter(r => r.status !== 'pending');
  const owed = partners.reduce((n, r) => n + r.owed, 0);
  const soon = partners.reduce((n, r) => n + r.soon, 0);
  const STATUS: Record<RLine['status'], string> = { waiting: 'Not fully paid yet', window: 'In refund window', due: 'Reward due', paid: 'Reward paid', closed: 'Didn’t go ahead' };

  return (
    <div className="bo-stack" style={{ gap: 20 }}>
      <div className="bo-between">
        <div><h1>Referrals</h1><div className="bo-muted">People who send clients your way, for custom work, services or Kickstart (not shop tools). Their friends get 5% off. You pay them 10% (15% once they’re a KiTee Partner) after the client has paid in full and 30 days have passed.</div></div>
        <div className="bo-row"><button className="bo-btn" onClick={() => window.open('/custom/referrals', '_blank')}>View partner page ↗</button></div>
      </div>

      <div className="bo-grid2">
        <section className="bo-card"><div className="bo-small">To pay now (pound projects)</div><div className="serif" style={{ fontSize: 30 }}>{pence(owed)}</div></section>
        <section className="bo-card"><div className="bo-small">Due after the refund window</div><div className="serif" style={{ fontSize: 30 }}>{pence(soon)}</div></section>
        <section className="bo-card"><div className="bo-small">Active partners</div><div className="serif" style={{ fontSize: 30 }}>{partners.filter(p => p.status === 'active').length}</div></section>
      </div>

      {pending.length > 0 && (
        <section className="bo-card bo-stack" style={{ border: '1.5px solid #B8893B' }}>
          <h2 style={{ margin: 0 }}>Waiting for you: {pending.length} application{pending.length > 1 ? 's' : ''}</h2>
          {pending.map(r => (
            <div key={r.code} className="bo-stack" style={{ gap: 6, borderTop: '1px solid #EADFD3', paddingTop: 12 }}>
              <div><strong>{r.name}</strong> <span className="bo-muted">· {r.email} · applied {ago(r.createdAt)}</span></div>
              {r.about && <div style={{ whiteSpace: 'pre-wrap' }}>{r.about}</div>}
              <div className="bo-row">
                <button className="bo-btn primary" disabled={!!busy} onClick={() => post({ action: 'approve', code: r.code }, `Approved. ${r.name.split(' ')[0]}’s link is on its way.`)}>Approve and send their link</button>
                <button className="bo-btn" disabled={!!busy} onClick={() => post({ action: 'decline', code: r.code }, 'Declined. No email is sent.')}>Decline</button>
              </div>
            </div>
          ))}
        </section>
      )}

      <form className="bo-card bo-stack" onSubmit={async e => { e.preventDefault(); if (await post({ action: 'create', ...f }, `Added. ${f.name.split(' ')[0]}’s link is on its way.`)) setF({ name: '', email: '', code: '', note: '' }); }}>
        <h2 style={{ margin: 0 }}>Add a partner</h2>
        <div className="bo-small">For someone you’ve asked yourself, like a friend or a past client. They get an email with their link and how it works.</div>
        <div className="bo-grid2">
          <Field label="Name"><input value={f.name} onChange={e => setF({ ...f, name: e.target.value })} /></Field>
          <Field label="Email"><input type="email" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} /></Field>
          <Field label="Code (optional)" hint="e.g. RENEWED. Left empty, one is made from their name."><input value={f.code} onChange={e => setF({ ...f, code: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '') })} /></Field>
          <Field label="Note (only you see it)"><input value={f.note} onChange={e => setF({ ...f, note: e.target.value })} /></Field>
        </div>
        <div><button className="bo-btn primary" type="submit" disabled={!!busy || !f.name.trim() || !f.email.trim()}>Add and email their link</button></div>
      </form>

      {partners.length === 0 ? <section className="bo-card bo-empty">✦ No partners yet. Add your first one above, or share kiteestudio.com/partners.</section> : partners.map(r => (
        <section key={r.code} className="bo-card bo-stack">
          <div className="bo-between" style={{ alignItems: 'center' }}>
            <div>
              <h2 style={{ margin: 0 }}>{r.name} {r.partner && <span className="bo-tag ok">KiTee Partner · 15%</span>} {r.status === 'paused' && <span className="bo-tag grey">Paused</span>}</h2>
              <div className="bo-muted">{r.email} · code <strong>{r.code}</strong> · {r.lines.length} referred · {r.completed} paid in full{r.credit ? ` · credit given ${pence(r.credit)}` : ''}{r.paidCash ? ` · cash paid ${pence(r.paidCash)}` : ''}</div>
              {r.note && <div className="bo-small">{r.note}</div>}
            </div>
            <div className="bo-row">
              <button className="bo-btn" onClick={() => { navigator.clipboard?.writeText(r.link); say('Link copied.'); }}>Copy link</button>
              <button className="bo-btn" disabled={!!busy} onClick={() => post({ action: 'resend', code: r.code }, 'Link sent again.')}>Email link again</button>
              <button className="bo-btn" disabled={!!busy} onClick={() => post({ action: r.status === 'paused' ? 'resume' : 'pause', code: r.code }, r.status === 'paused' ? 'Link works again.' : 'Paused. Their link stops giving the discount.')}>{r.status === 'paused' ? 'Resume' : 'Pause'}</button>
            </div>
          </div>
          {r.lines.length > 0 && <div className="bo-stack" style={{ gap: 8 }}>
            {r.lines.map(l => (
              <div key={l.orderId} className="bo-between" style={{ alignItems: 'center', borderTop: '1px solid #EADFD3', paddingTop: 10 }}>
                <div>
                  <button className="bo-btn" style={{ minHeight: 0, padding: 0, border: 0, background: 'none', fontWeight: 600 }} onClick={() => go({ name: 'project', id: l.orderId })}>{l.client} · {l.kind}</button>
                  <div className="bo-small">
                    <span className={`bo-tag ${l.status === 'due' ? 'bad' : l.status === 'paid' ? 'ok' : 'grey'}`}>{STATUS[l.status]}</span>{' '}
                    {l.total ? `Project ${cmoney(l.total, l.currency)} · reward ${l.pct}% = ${cmoney(l.cash, l.currency)} cash or ${cmoney(l.credit, l.currency)} credit` : 'No quote yet'}
                    {l.status === 'window' && l.dueFrom ? ` · due ${dayMonth(l.dueFrom)}` : ''}
                    {l.reward ? ` · ${cmoney(l.reward.amount, l.currency)} ${l.reward.how} on ${dayMonth(l.reward.paidAt)}` : ''}
                  </div>
                </div>
                {l.status === 'due' && <div className="bo-row">
                  <button className="bo-btn primary" disabled={!!busy} onClick={() => post({ action: 'pay', orderId: l.orderId, how: 'cash' }, 'Recorded.')}>I paid {cmoney(l.cash, l.currency)}</button>
                  <button className="bo-btn" disabled={!!busy} onClick={() => post({ action: 'pay', orderId: l.orderId, how: 'credit' }, 'Recorded.')}>They chose {cmoney(l.credit, l.currency)} credit</button>
                </div>}
              </div>
            ))}
          </div>}
        </section>
      ))}
    </div>
  );
}

// ─── Settings ────────────────────────────────────────────────────────────────
type PayCheck = { webhook: { ok: boolean; target: string; problem: string | null; found: { url: string; status: string }[]; livemode: boolean }; missed: { id: string; email: string | null }[] };

function SettingsView({ run }: { run: Run }) {
  const [s, setS] = useState<Record<string, string> | null>(null);
  const [owner, setOwner] = useState('');
  const [pay, setPay] = useState<PayCheck | null>(null);
  useEffect(() => { run(() => api<PayCheck>('/api/admin/payments')).then(r => r && setPay(r)); }, [run]);
  async function connectPay() {
    setBusy('w');
    const r = await run(() => api<{ webhook: PayCheck['webhook'] }>('/api/admin/payments', { method: 'PUT' }));
    setBusy('');
    if (r && pay) setPay({ ...pay, webhook: r.webhook });
  }
  const [pw, setPw] = useState({ current: '', next: '', confirm: '' });
  const [busy, setBusy] = useState('');
  useEffect(() => {
    run(() => api<{ settings: Record<string, string> }>('/api/admin/settings')).then(r => { if (r) setOwner(r.settings.owner_email || ''); return r; }).then(r => r && setS({
      gtm_id: r.settings.gtm_id || '', meta_pixel_id: r.settings.meta_pixel_id || '', meta_capi_token: r.settings.meta_capi_token || '',
    }));
  }, [run]);

  async function saveTracking(e: FormEvent) {
    e.preventDefault();
    if (!s) return;
    setBusy('t');
    await run(() => api('/api/admin/settings', { method: 'PATCH', json: { updates: s } }), 'Saved. Live on the shop within a minute.');
    setBusy('');
  }
  async function changePw(e: FormEvent) {
    e.preventDefault();
    if (pw.next.length < 8) return run(async () => { throw new Error('Your new password needs at least 8 characters.'); });
    if (pw.next !== pw.confirm) return run(async () => { throw new Error('The two new passwords don’t match.'); });
    setBusy('p');
    const ok = await run(() => api('/api/admin/change-password', { method: 'POST', json: { currentPassword: pw.current, newPassword: pw.next } }), 'Password changed.');
    setBusy('');
    if (ok) setPw({ current: '', next: '', confirm: '' });
  }

  return (
    <div className="bo-stack" style={{ gap: 20 }}>
      <div><h1>Shop settings</h1><div className="bo-muted">Things you set once and rarely touch.</div></div>
      <form className="bo-card bo-stack" onSubmit={async e => {
        e.preventDefault();
        if (owner && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(owner)) return run(async () => { throw new Error('Please check that email address.'); });
        setBusy('o');
        await run(() => api('/api/admin/settings', { method: 'PATCH', json: { updates: { owner_email: owner.trim() } } }), 'Saved. Password resets and customer message alerts go there now.');
        setBusy('');
      }}>
        <h2 style={{ margin: 0 }}>Your email</h2>
        <Field label="Where should the shop email you?" hint="For password reset links and alerts when a customer sends a message. Private: customers never see it.">
          <input type="email" value={owner} onChange={e => setOwner(e.target.value)} autoComplete="email" />
        </Field>
        <div><button className="bo-btn primary" type="submit" disabled={busy === 'o'}>{busy === 'o' ? 'Saving…' : 'Save'}</button></div>
      </form>

      <section className="bo-card bo-stack">
        <h2 style={{ margin: 0 }}>Payments connection</h2>
        {!pay ? <div className="bo-muted">Checking Stripe…</div> : pay.webhook.ok ? (
          <div className="bo-need info" style={{ background: '#EEF5EC' }}>✓ Stripe tells the shop about every payment, so download emails go out straight away.</div>
        ) : (
          <div className="bo-stack" style={{ gap: 8 }}>
            <div className="bo-need warn"><div><div style={{ fontWeight: 600 }}>{pay.webhook.problem}</div>
              <div className="bo-muted">Downloads still go out when the buyer reaches the thank-you page, and the Today page catches any that are missed. Fixing this makes it instant and automatic.</div></div></div>
            <div><button className="bo-btn primary" disabled={busy === 'w'} onClick={connectPay}>{busy === 'w' ? 'Connecting…' : 'Connect payments'}</button></div>
            <div className="bo-small">This sets up Stripe to tell the shop about every payment ({pay.webhook.target}). Nothing to copy or paste.</div>
            {pay.webhook.found.length > 0 && <div className="bo-small">Webhooks Stripe has now: {pay.webhook.found.map(w => `${w.url} (${w.status})`).join(', ')}</div>}
          </div>
        )}
      </section>

      <form className="bo-card bo-stack" onSubmit={saveTracking}>
        <h2 style={{ margin: 0 }}>Ads &amp; tracking</h2>
        {!s ? <div className="bo-muted">Loading…</div> : <>
          <Field label="Google Tag Manager ID" hint="From tagmanager.google.com. Add Google Ads, Pinterest or TikTok pixels inside Tag Manager."><input value={s.gtm_id} onChange={e => setS({ ...s, gtm_id: e.target.value.trim() })} placeholder="GTM-XXXXXXX" /></Field>
          <Field label="Meta Pixel ID"><input value={s.meta_pixel_id} onChange={e => setS({ ...s, meta_pixel_id: e.target.value.trim() })} /></Field>
          <Field label="Meta Conversions API token (optional)" hint="Counts sales even when someone uses an ad blocker."><input type="password" value={s.meta_capi_token} onChange={e => setS({ ...s, meta_capi_token: e.target.value.trim() })} /></Field>
          <div><button className="bo-btn primary" type="submit" disabled={busy === 't'}>{busy === 't' ? 'Saving…' : 'Save'}</button></div>
        </>}
      </form>
      <form className="bo-card bo-stack" onSubmit={changePw}>
        <h2 style={{ margin: 0 }}>Your password</h2>
        <div className="bo-grid2">
          <Field label="Current password"><input type="password" autoComplete="current-password" value={pw.current} onChange={e => setPw({ ...pw, current: e.target.value })} /></Field>
          <Field label="New password"><input type="password" autoComplete="new-password" value={pw.next} onChange={e => setPw({ ...pw, next: e.target.value })} /></Field>
          <Field label="New password again"><input type="password" autoComplete="new-password" value={pw.confirm} onChange={e => setPw({ ...pw, confirm: e.target.value })} /></Field>
        </div>
        <div><button className="bo-btn primary" type="submit" disabled={busy === 'p' || !pw.current || !pw.next}>{busy === 'p' ? 'Changing…' : 'Change password'}</button></div>
      </form>
      <section className="bo-card" style={{ fontSize: 14, lineHeight: 1.9 }}>
        <h2>Other places (you rarely need these)</h2>
        <a href="https://dashboard.stripe.com/payouts" target="_blank" rel="noreferrer">Stripe: payouts and tax ↗</a><br />
        <a href="https://merchants.google.com/" target="_blank" rel="noreferrer">Google Merchant Center ↗</a><br />
        <a href="https://search.google.com/search-console" target="_blank" rel="noreferrer">Google Search Console ↗</a><br />
        <a href="https://drive.google.com/drive/my-drive" target="_blank" rel="noreferrer">Google Drive: KiTee Studio Products ↗</a>
      </section>
    </div>
  );
}

// The subscriber drawer: freebies only subscribers get, and the current vote.
const NEW_DRAWER_ITEM: DrawerItem = { id: '', title: '', line: '', month: '', live: false };

function DrawerCard({ run }: { run: Run }) {
  const [d, setD] = useState<{ items: DrawerItem[]; vote: Vote | null; counts: Record<string, number> } | null>(null);
  const [edit, setEdit] = useState<DrawerItem | null>(null);
  const [upload, setUpload] = useState<number | null>(null);
  const [draft, setDraft] = useState<{ question: string; options: string } | null>(null);
  const [asking, setAsking] = useState<'end' | DrawerItem | null>(null);
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    const r = await run(() => api<NonNullable<typeof d>>('/api/admin/drawer'));
    if (r) setD(r);
  }, [run]);
  useEffect(() => { load(); }, [load]);

  async function act(fn: () => Promise<unknown>, msg: string) {
    setBusy(true);
    const ok = await run(async () => { await fn(); return true; }, msg);
    setBusy(false); setAsking(null);
    if (ok) { setEdit(null); setDraft(null); load(); }
  }
  const saveItem = (live: boolean) => act(() => api('/api/admin/drawer', { method: 'POST', json: { action: 'item', ...edit, live } }), live ? 'In the drawer.' : `Saved. The ${COMMITTEE} can’t see it.`);
  async function addFile(files: File[]) {
    const file = files[0];
    if (!file) return;
    setUpload(0);
    const path = await run(async () => {
      const s = await api<{ uploadUrl: string; path: string }>('/api/admin/drawer', { method: 'POST', json: { action: 'upload', filename: file.name } });
      await uploadWithProgress(s.uploadUrl, file, setUpload);
      return s.path;
    });
    setUpload(null);
    if (path) setEdit(e => e && { ...e, file: path, url: undefined });
  }
  const set = (x: Partial<DrawerItem>) => setEdit(e => e && { ...e, ...x });
  const options = (draft?.options || '').split('\n').map(s => s.trim()).filter(Boolean);
  const total = Object.values(d?.counts || {}).reduce((a, b) => a + b, 0);

  return (
    <>
      <section className="bo-card bo-stack">
        <div className="bo-between" style={{ alignItems: 'center' }}>
          <h2 style={{ margin: 0 }}>The {COMMITTEE} drawer</h2>
          <button className="bo-btn" onClick={() => setEdit({ ...NEW_DRAWER_ITEM, month: new Date().toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) })}>Add a freebie</button>
        </div>
        <div className="bo-muted">Free things only the {COMMITTEE} can open. Every free tool, printable and guide in the shop is in their drawer already, so only add what’s new and just for them. To give the {COMMITTEE} a product first, open it in Products and pick “{COMMITTEE} first”.</div>
        {edit && (
          <div className="bo-stack">
            <Field label="Title"><input value={edit.title} onChange={e => set({ title: e.target.value })} /></Field>
            <Field label="One line about it"><input value={edit.line} onChange={e => set({ line: e.target.value })} /></Field>
            <Field label="Month"><input value={edit.month} onChange={e => set({ month: e.target.value })} /></Field>
            <fieldset style={{ border: 0, padding: 0, margin: 0 }}><legend className="bo-small" style={{ marginBottom: 6 }}>Who is it for? They see it first. Pick none if it’s for everyone.</legend>
              <div className="bo-row" style={{ gap: 8, flexWrap: 'wrap' }}>{SUB_GROUPS.map(g => { const on = !!edit.for?.includes(g.id); return <button key={g.id} type="button" className={`bo-btn${on ? ' primary' : ''}`} aria-pressed={on} onClick={() => set({ for: on ? edit.for!.filter(x => x !== g.id) : [...(edit.for || []), g.id] })}>{g.label}</button>; })}</div>
            </fieldset>
            {edit.file ? <div className="bo-between"><span>File: {edit.file.split('/').pop()}</span><button className="bo-btn" onClick={() => set({ file: undefined })}>Use a different one</button></div> : <>
              {upload === null ? <DropZone label="Add the file" onFiles={addFile} /> : <div className="bo-empty">Uploading {upload}%</div>}
              <Field label="Or a web address"><input value={edit.url || ''} onChange={e => set({ url: e.target.value })} placeholder="https://" /></Field>
            </>}
            <div className="bo-row" style={{ gap: 10, flexWrap: 'wrap' }}>
              <button className="bo-btn primary" disabled={busy || upload !== null || !edit.title.trim() || !(edit.file || edit.url)} onClick={() => saveItem(true)}>Put it in the drawer</button>
              <button className="bo-btn" disabled={busy || upload !== null || !edit.title.trim()} onClick={() => saveItem(false)}>{edit.live ? 'Take it out' : 'Save for later'}</button>
              {edit.id && <button className="bo-btn danger" disabled={busy} onClick={() => setAsking(edit)}>Delete</button>}
              <button className="bo-btn" onClick={() => setEdit(null)}>Cancel</button>
            </div>
          </div>
        )}
        {!d && <div className="bo-empty">Loading…</div>}
        {d && !d.items.length && !edit && <div className="bo-empty">Empty so far.</div>}
        <div className="bo-list">{d?.items.filter(i => i.id !== edit?.id).map(i => (
          <div key={i.id} className="bo-item" style={{ cursor: 'default' }}>
            <span style={{ flex: 1, minWidth: 0 }}><span style={{ fontWeight: 600 }}>{i.title}</span><br /><span className="bo-small">{i.month}{i.live ? '' : ' · not showing yet'}</span></span>
            <button className="bo-btn" onClick={() => setEdit(i)}>Change</button>
          </div>
        ))}</div>
      </section>
      <section className="bo-card bo-stack">
        <h2 style={{ margin: 0 }}>What the {COMMITTEE} is voting on</h2>
        {d?.vote && <>
          <div><strong>{d.vote.question}</strong> <span className="bo-small">{d.vote.open ? 'Open now' : 'Ended'} · {total} vote{total === 1 ? '' : 's'}</span></div>
          <div className="bo-list">{d.vote.options.map(o => <div key={o.id} className="bo-item" style={{ cursor: 'default' }}><span style={{ flex: 1 }}>{o.label}</span><strong>{d.counts[o.id] || 0}</strong></div>)}</div>
        </>}
        {draft ? <>
          <Field label="Question"><input value={draft.question} onChange={e => setDraft({ ...draft, question: e.target.value })} /></Field>
          <Field label="Options" hint="One per line, 2 to 5."><textarea rows={5} value={draft.options} onChange={e => setDraft({ ...draft, options: e.target.value })} /></Field>
          <div className="bo-row" style={{ gap: 10, flexWrap: 'wrap' }}>
            <button className="bo-btn primary" disabled={busy || !draft.question.trim() || options.length < 2 || options.length > 5} onClick={() => act(() => api('/api/admin/drawer', { method: 'POST', json: { action: 'vote', question: draft.question, options } }), 'The vote is open.')}>Start this vote</button>
            <button className="bo-btn" onClick={() => setDraft(null)}>Cancel</button>
          </div>
        </> : d && <div className="bo-row" style={{ gap: 10, flexWrap: 'wrap' }}>
          {d.vote?.open ? <button className="bo-btn" onClick={() => setAsking('end')}>End this vote</button>
            : <button className="bo-btn primary" onClick={() => setDraft({ question: 'What should KiTee Studio make next?', options: '' })}>Start a new vote</button>}
        </div>}
      </section>
      {asking === 'end' && <Confirm title="End this vote?" yes="End it" busy={busy} onNo={() => setAsking(null)} onYes={() => act(() => api('/api/admin/drawer', { method: 'POST', json: { action: 'end-vote' } }), 'Vote ended.')} body={<>Nobody can vote after this. The result stays here until you start another.</>} />}
      {asking && asking !== 'end' && <Confirm title="Delete this?" yes="Delete" danger busy={busy} onNo={() => setAsking(null)} onYes={() => act(() => api(`/api/admin/drawer?id=${encodeURIComponent(asking.id)}`, { method: 'DELETE' }), 'Deleted.')} body={<>“{asking.title}” and its file are deleted from the drawer.</>} />}
    </>
  );
}
