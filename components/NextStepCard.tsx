import Image from 'next/image';
import Link from 'next/link';
import type { Product } from '@/lib/products';
import { money } from '@/lib/sale';
import LocalPrice from './LocalPrice';

/** Straight after a free tool: the paid product that takes it further (lib/afterTool.ts). */
export default function NextStepCard({ title, line, product: p }: { title: string; line: string; product: Product }) {
  return (
    <Link href={`/products/${p.slug}`} className="nexts">
      <span className="nexts-art"><Image src={p.image} alt="" fill sizes="(max-width: 700px) 92vw, 300px" /></span>
      <span className="nexts-text">
        <span className="nexts-tag">Your next step</span>
        <strong>{title}</strong>
        <span className="nexts-line"><b>{p.name}.</b> {line}</span>
        <span className="nexts-go"><span className="btn-gold">See what’s inside</span><span className="nexts-price">£{money(p.price)} <LocalPrice gbp={p.price} /></span></span>
      </span>
    </Link>
  );
}
