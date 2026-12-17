// Serves product pictures straight from our own files instead of Vercel's
// image optimiser (the free plan's monthly allowance ran out on 17 Dec 2026,
// and every new size then came back as a broken image).
//
// Spots that show a picture at 640px wide or less get the small WebP made by
// scripts/make-thumbs.mjs; bigger spots get the original file. Anything else
// (Supabase uploads, SVGs, outside links) is used exactly as given.
export default function imageLoader({ src, width }: { src: string; width: number; quality?: number }): string {
  if (width <= 640 && src.startsWith('/images/') && /\.(jpe?g|png|webp)$/i.test(src)) {
    return `/t${src.replace(/\.(jpe?g|png|webp)$/i, '.webp')}`;
  }
  return src;
}
