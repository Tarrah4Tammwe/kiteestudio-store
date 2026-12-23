'use client';
import { useState } from 'react';

export default function CopyButton({ text, label = 'Copy it' }: { text: string; label?: string }) {
  const [said, setSaid] = useState('');
  async function copy() {
    try { await navigator.clipboard.writeText(text); setSaid('Copied'); }
    catch { setSaid('Select the words above to copy them'); }
    window.setTimeout(() => setSaid(''), 2500);
  }
  return <button type="button" className="btn-gold" onClick={copy}><span aria-live="polite">{said || label}</span></button>;
}
