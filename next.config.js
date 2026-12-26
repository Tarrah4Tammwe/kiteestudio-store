/** @type {import('next').NextConfig} */

// The site had zero security headers configured (default Vercel headers
// only). This adds the standard defensive set. CSP is intentionally
// permissive on script-src/style-src ('unsafe-inline') rather than
// nonce-based — the app relies heavily on inline style objects and Next's
// own hydration script — but still restricts which *origins* can load
// script/frame/connect content, which is the part that actually stops a
// third-party-script XSS payload from doing anything useful.
// Admin uploads files straight to Supabase Storage from the browser.
const supabaseOrigin = (() => {
  try { return new URL(process.env.NEXT_PUBLIC_SUPABASE_URL || '').origin; } catch { return ''; }
})();

const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com https://js.stripe.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data: https:",
  "media-src 'self'",
  `connect-src 'self' ${supabaseOrigin} https://api.stripe.com https://www.googletagmanager.com https://www.google-analytics.com https://graph.facebook.com`,
  "frame-src https://js.stripe.com https://checkout.stripe.com https://www.googletagmanager.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
  "upgrade-insecure-requests",
].join('; ');

// Apps that open at /open/<slug> (lib/webApps.ts). They're our own files, but
// they need things the shop doesn't: the microphone for spoken notes, sound and
// pictures made on the device, web fonts, and the pictures, videos, booking
// pages and music players people link.
const openCsp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  "img-src 'self' data: blob: https:",
  "media-src 'self' data: blob: https:",
  `connect-src 'self' data: blob: ${supabaseOrigin}`,
  "frame-src 'self' data: blob: https://www.youtube.com https://www.youtube-nocookie.com https://player.vimeo.com https://calendly.com https://open.spotify.com https://embed.music.apple.com https://widget.deezer.com https://music.amazon.com https://w.soundcloud.com https://embed.tidal.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
  "upgrade-insecure-requests",
].join('; ');

const securityHeaders = [
  { key: 'Content-Security-Policy', value: csp },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
];

const nextConfig = {
  // Product photos uploaded from Admin are served from Supabase Storage.
  poweredByHeader: false,
  // Pictures are served from our own files (small WebP thumbnails for cards,
  // originals for big views) by lib/imageLoader.ts, not Vercel's paid image
  // optimiser, whose free allowance ran out and broke images store-wide.
  images: { loader: 'custom', loaderFile: './lib/imageLoader.ts', remotePatterns: [{ protocol: 'https', hostname: '*.supabase.co', pathname: '/storage/v1/object/public/**' }] },
  // kiteestudio.com/partners: the short address for the referral programme,
  // easy to say and send. The page itself stays at /custom/referrals.
  async redirects() {
    return [
      { source: '/partners', destination: '/custom/referrals', permanent: true },
      // The big planners moved from Apps to Planners.
      { source: '/shop/apps/life-planning', destination: '/shop/planners/life-planners', permanent: true },
      // The Shelf replaced the free downloads list. The pages under /free stay.
      { source: '/free', destination: '/shelf', permanent: true },
      { source: '/shelf/for/cleaners', destination: '/shelf/for/service-businesses', permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: securityHeaders,
      },
      // The back office and the API should never be cached by a browser or
      // proxy, or appear in search results.
      {
        source: '/admin/:path*',
        headers: [{ key: 'Cache-Control', value: 'private, no-store' }, { key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
      {
        source: '/admin',
        headers: [{ key: 'Cache-Control', value: 'private, no-store' }, { key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
      // Listed after the shop's own rules, so these win for /open.
      {
        source: '/open/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: openCsp },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(self), geolocation=()' },
        ],
      },
      { source: '/open-sw.js', headers: [{ key: 'Cache-Control', value: 'no-cache' }] },
      // Demo videos and listing images change only with a deploy.
      {
        source: '/videos/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=86400' }],
      },
      // Product pictures: browsers keep them for a day, then refresh in the
      // background, so returning visitors load nothing twice.
      {
        source: '/:dir(images|t)/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }],
      },
      {
        source: '/api/:path*',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
    ];
  },
};

module.exports = nextConfig;
