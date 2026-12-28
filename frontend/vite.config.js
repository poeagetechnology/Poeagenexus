import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// The public address of the site, used in canonical URLs, the sitemap and structured data.
export function resolveSiteUrl(env) {
  if (env.VITE_SITE_URL) return env.VITE_SITE_URL.replace(/\/+$/, '');
  if (env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return 'http://localhost:4173';
}

export default defineConfig(({ mode, isSsrBuild }) => {
  const env = { ...loadEnv(mode, process.cwd(), ''), ...process.env };
  const proxy = { '/api': { target: env.API_ORIGIN || 'http://localhost:4000', changeOrigin: false } };
  return {
    plugins: [react(), tailwindcss()],
    define: { __SITE_URL__: JSON.stringify(resolveSiteUrl(env)) },
    server: { port: 5173, strictPort: true, proxy },
    preview: { port: 4173, strictPort: true, proxy },
    build: { manifest: !isSsrBuild, chunkSizeWarningLimit: 900 },
  };
});
