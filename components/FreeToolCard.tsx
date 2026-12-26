import Image from 'next/image';
import Link from 'next/link';
import type { TryFree } from '@/lib/tryFree';

// Solid gold, like the free cards on the burnout tools page, so it can't be missed.
export default function FreeToolCard({ tool, why, art }: TryFree) {
  return (
    <Link href={tool.href} className="freet">
      <span className="freet-art" aria-hidden="true">
        {art
          ? <Image src={art} alt="" fill sizes="230px" />
          : tool.face && <span className="freet-screen">{tool.face.map(f => <span key={f}>{f}</span>)}</span>}
      </span>
      <span className="freet-text">
        <span className="freet-tag">Try this free first</span>
        <strong>{tool.name}</strong>
        <span>{why}</span>
        <span className="freet-go">Use it free, no sign-up →</span>
      </span>
    </Link>
  );
}
