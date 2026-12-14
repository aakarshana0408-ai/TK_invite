import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const siteUrl = env.VITE_SITE_URL?.trim();
  return {
    plugins: [
      react(),
      {
        name: 'invitation-share-metadata',
        transformIndexHtml(html) {
          if (!siteUrl) return html;
          const site = new URL(siteUrl);
          if (site.protocol !== 'https:' && site.protocol !== 'http:') throw new Error('VITE_SITE_URL must be an HTTP(S) URL.');
          const safe = value => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
          const image = safe(new URL('/social-preview.png', site).href);
          return {
            html: html.replaceAll('content="/social-preview.png"', `content="${image}"`),
            tags: [
              { tag: 'link', attrs: { rel: 'canonical', href: site.href }, injectTo: 'head' },
              { tag: 'meta', attrs: { property: 'og:url', content: site.href }, injectTo: 'head' },
            ],
          };
        },
      },
    ],
  };
});
