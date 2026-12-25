import Image from 'next/image';
import Link from 'next/link';
import type { Product } from '@/lib/products';
import { DEPARTMENTS, countLive, sectionsIn } from '@/lib/catalog';

// Every department with all its sections listed, so the whole range can be
// seen in one look. Used on the home page and the shop page.
export default function DeptTiles({ products }: { products: Product[] }) {
  return (
    <div className="dept-grid">
      {DEPARTMENTS.map(d => (
        <div key={d.id} className="dept-tile">
          <div>
            <h3><Link href={`/shop/${d.id}`}>{d.label}</Link></h3>
            <ul className="dept-sections">
              {sectionsIn(d, products).filter(c => c.n > 0).map(c => (
                <li key={c.id}><Link href={c.href}><span>{c.label}</span> <span className="n">{c.n}</span></Link></li>
              ))}
            </ul>
            <Link href={`/shop/${d.id}`} className="count">See all {countLive(products.filter(d.has))} →</Link>
          </div>
          <Link href={`/shop/${d.id}`} className="thumb" tabIndex={-1} aria-hidden="true"><Image src={d.image} alt="" fill sizes="(min-width:1200px) 320px, 112px" style={{ objectFit: 'cover' }} /></Link>
        </div>
      ))}
    </div>
  );
}
