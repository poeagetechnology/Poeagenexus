// Vercel project configuration (plain JavaScript version of vercel.json).
// API_ORIGIN is the public address of the Express API, e.g. https://nexus-api.onrender.com
const apiOrigin = (process.env.API_ORIGIN ?? '').replace(/\/+$/, '');
if (process.env.VERCEL_ENV === 'production' && !apiOrigin.startsWith('https://')) {
  throw new Error('Set API_ORIGIN to the https:// address of the backend before deploying to production.');
}

const google = 'https://www.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com';
const csp = [
  "default-src 'self'",
  `script-src 'self' https://www.googletagmanager.com`,
  "style-src 'self' 'unsafe-inline'", // inline style attributes are used for motion
  `img-src 'self' data: ${google}`,
  `connect-src 'self' ${google}`,
  "font-src 'self' data:",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

export const config = {
  framework: 'vite',
  buildCommand: 'npm run build',
  outputDirectory: 'dist',
  cleanUrls: true,
  trailingSlash: false,
  rewrites: [
    ...(apiOrigin ? [{ source: '/api/:path*', destination: `${apiOrigin}/api/:path*` }] : []),
    // Pages that exist only in the database, or need no prerendering. Static files always win.
    ...['/admin', '/admin/:path*', '/careers/:slug', '/insights/:slug', '/unsubscribe'].map((source) => ({ source, destination: '/app-shell' })),
  ],
  headers: [
    {
      source: '/(.*)',
      headers: [
        { key: 'Content-Security-Policy', value: csp },
        { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
      ],
    },
    { source: '/admin/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
    { source: '/admin', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
    { source: '/assets/(.*)', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
    { source: '/:dir(globe|brand)/(.*)', headers: [{ key: 'Cache-Control', value: 'public, max-age=604800' }] },
  ],
};
