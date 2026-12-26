'use client';
import { useState } from 'react';
import { parcelMonth, type Parcel as P } from '@/lib/parcels';
import { pluck } from './sound';

/** Opening the monthly parcel. `more` is how many are still wrapped after this one. */
export default function Parcel({ parcel, more, sound, onOpen, onNext, onClose }: { parcel: P; more: number; sound: boolean; onOpen: () => void; onNext: () => void; onClose: () => void }) {
  const [open, setOpen] = useState(false);
  const pull = () => { setOpen(true); onOpen(); if (sound) [0, 2, 4, 7].forEach((n, i) => setTimeout(() => pluck(n), 260 + i * 140)); };
  return (
    <div className={`rm-parcel${open ? ' is-open' : ''}`}>
      <button type="button" onClick={pull} disabled={open} aria-label="Undo the ribbon">
        <svg viewBox="0 0 400 330" aria-hidden="true">
          <defs>
            <linearGradient id="pc-a" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#CF9D64" /><stop offset="1" stopColor="#99683A" /></linearGradient><linearGradient id="pc-b" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#E5BD89" /><stop offset="1" stopColor="#C18E56" /></linearGradient>
            <linearGradient id="pc-r" x1="0" y1="0" x2="1" y2="0"><stop stopColor="#D9476D" /><stop offset="1" stopColor="#8E2146" /></linearGradient><radialGradient id="pc-g"><stop stopColor="#FFE9B5" stopOpacity=".9" /><stop offset=".5" stopColor="#FFC46B" stopOpacity=".3" /><stop offset="1" stopColor="#FFC46B" stopOpacity="0" /></radialGradient>
          </defs>
          <ellipse cx="200" cy="312" rx="150" ry="14" fill="#0A0208" fillOpacity=".5" />
          <circle className="pc-glow" cx="200" cy="150" r="170" fill="url(#pc-g)" />
          <path d="M82 168h236v26H82z" fill="#5E3A1C" />
          <g className="pc-gift"><svg x="120" y="118" width="160" height="160" viewBox="0 0 100 100" dangerouslySetInnerHTML={{ __html: parcel.art }} /></g>
          <path d="M82 180h236v130H82z" fill="url(#pc-a)" /><path d="M82 226h236M82 268h236" stroke="#7E5228" strokeOpacity=".35" strokeWidth="2" /><path d="M184 180h32v130h-32z" fill="url(#pc-r)" />
          <g transform="rotate(6 280 262)"><path d="M230 239h80v44h-80z" fill="#FBF1DA" /><circle cx="237" cy="261" r="3" fill="#99683A" /><text x="274" y="258" textAnchor="middle" fontSize="13" fontWeight="600" fill="#7A2A6B" fontFamily="var(--font-body, sans-serif)">Open in</text><text x="274" y="274" textAnchor="middle" fontSize="13" fontWeight="600" fill="#7A2A6B" fontFamily="var(--font-body, sans-serif)">{parcelMonth(parcel)}</text></g>
          <g className="pc-lid"><path d="M70 146h260v40H70z" fill="url(#pc-b)" /><path d="M70 146h260v7H70z" fill="#fff" fillOpacity=".22" /><path d="M184 146h32v40h-32z" fill="url(#pc-r)" /></g>
          <g className="pc-bow"><path d="M200 146q-70-68-94-32-8 34 94 32zM200 146q70-68 94-32 8 34-94 32z" fill="url(#pc-r)" stroke="#7E1C3B" strokeWidth="3" /><path d="M200 146q-36 10-52 40M200 146q36 10 52 40" fill="none" stroke="#B8325A" strokeWidth="13" strokeLinecap="round" /><rect x="184" y="130" width="32" height="28" rx="9" fill="#D9476D" stroke="#7E1C3B" strokeWidth="3" /></g>
        </svg>
      </button>
      <div role="status">
        {open ? <><h3>{parcel.name}</h3><p>{parcel.line}</p><p className="rm-how">{parcel.where}</p></> : <><h3>{parcelMonth(parcel)}’s parcel</h3><p>There’s something new for your room on the first of every month. Come when you like, it waits for you.</p></>}
      </div>
      <div className="rm-row is-mid">
        {!open ? <button type="button" className="rm-btn is-main" onClick={pull}>Undo the ribbon</button> : <>
          <button type="button" className={`rm-btn${more ? '' : ' is-main'}`} onClick={onClose}>Go and see</button>
          {more > 0 && <button type="button" className="rm-btn is-main" onClick={onNext}>There’s another one</button>}
        </>}
      </div>
    </div>
  );
}
