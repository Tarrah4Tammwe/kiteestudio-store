// Serves product pictures straight from our own files instead of Vercel's
// image optimiser (the free plan's monthly allowance ran out on 17 Dec 2026,
// and every new size then came back as a broken image).
//
// Spots that show a picture at 640px wide or less get the small WebP made by
// scripts/make-thumbs.mjs. Product cards on sharp (retina) screens ask for a
// little more than that, so "-main" pictures also have a 960px copy: without
// it they came out soft, or had to load the full-size original. Bigger spots
// get the original file. Anything else (Supabase uploads, SVGs, outside links)
// is used exactly as given.
export default function imageLoader({ src, width }: { src: string; width: number; quality?: number }): string {
  if (width <= 640 && src.startsWith('/images/') && /\.(jpe?g|png|webp)$/i.test(src)) {
    return `/t${src.replace(/\.(jpe?g|png|webp)$/i, '.webp')}`;
  }
  if (width <= 1080 && src.startsWith('/images/') && /-main\.(jpe?g|png|webp)$/i.test(src)) {
    return `/t${src.replace(/\.(jpe?g|png|webp)$/i, '-960.webp')}`;
  }
  return src;
}
