'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { PARCELS, parcelMonth, waiting } from '@/lib/parcels';

/** This month's parcel in the drawer, by the reader's own calendar. */
export default function ParcelCard({ opened }: { opened: string[] }) {
  const [day, setDay] = useState('');
  useEffect(() => { const d = new Date(); setDay(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`); }, []);
  const left = day ? waiting(opened, day) : [], next = PARCELS.find(p => p.id > day.slice(0, 7)), last = PARCELS.filter(p => opened.includes(p.id)).at(-1);
  const [title, line, go] = left.length > 1 ? ['There are parcels for you', 'They’ve been stacking up by the door. Something new comes for your room on the first of every month, and they all wait for you.', 'Open them']
    : left.length ? [`${parcelMonth(left[0])}’s parcel is here`, 'Something new comes for your room on the first of every month. No rush, it waits for you.', 'Undo the ribbon']
    : last ? [last.name, `${parcelMonth(last)}’s parcel is up in your room.${next ? ` The next one comes on the first of ${parcelMonth(next)}.` : ''}`, 'Go and see it']
    : ['A parcel every month', 'Something new comes for your room on the first of every month. They wait for you if you’re away.', 'Go and look'];
  return (
    <Link href={`/shelf/drawer/room${left.length ? '?open=parcel' : ''}`} className="om">
      <span className="om-art om-gift" aria-hidden="true">
        {!left.length && last ? <svg viewBox="-20 -10 140 120" dangerouslySetInnerHTML={{ __html: last.art }} /> : (
          <svg viewBox="0 0 200 160"><ellipse cx="100" cy="150" rx="78" ry="8" fill="#0A0208" fillOpacity=".4" /><path d="M38 68h124v80H38z" fill="#B98752" /><path d="M38 68h124v14H38z" fill="#000" fillOpacity=".2" /><path d="M32 50h136v24H32z" fill="#D9AC75" /><path d="M32 50h136v4H32z" fill="#fff" fillOpacity=".25" /><path d="M90 50h20v98H90z" fill="#B8325A" /><path d="M100 50Q58 8 44 30q-4 20 56 20zM100 50q42-42 56-20 4 20-56 20z" fill="#D9476D" stroke="#8E2146" strokeWidth="2" /><path d="M100 50q-20 6-30 24M100 50q20 6 30 24" stroke="#B8325A" strokeWidth="8" fill="none" strokeLinecap="round" /><rect x="90" y="40" width="20" height="18" rx="6" fill="#D9476D" stroke="#8E2146" strokeWidth="2" /><path d="M120 106l34 5-3 22-34-5z" fill="#FBF1DA" /><path d="M125 114l22 3M124 121l15 2" stroke="#7A2A6B" strokeWidth="2.500" strokeLinecap="round" /></svg>
        )}
      </span>
      <span className="om-say"><strong>{title}</strong><span>{line}</span><b>{go}</b></span>
    </Link>
  );
}
