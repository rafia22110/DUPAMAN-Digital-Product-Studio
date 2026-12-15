import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import cloudflare from '@astrojs/cloudflare';
import node from '@astrojs/node';

const site = process.env.PUBLIC_SITE_URL || 'https://dupaman.com';
const localNodeBuild = process.env.ASTRO_ADAPTER === 'node';

export default defineConfig({
  site,
  devToolbar: { enabled: false },
  output: 'server',
  // Authentication sessions live in MotherDuck and the app's own HttpOnly
  // cookie. Astro's optional KV-backed session API is not used.
  session: false,
  adapter: localNodeBuild
    ? node({ mode: 'standalone' })
    : cloudflare({
        // Images are optimized through the Cloudflare Images binding both
        // during prerendering and for server-rendered pages.
        imageService: 'cloudflare-binding',
      }),
  integrations: [
    sitemap({
      filter: (page) =>
        !page.includes('/account') &&
        !page.includes('/login') &&
        !page.includes('/api/') &&
        !page.includes('/404'),
      serialize: (item) => ({
        ...item,
        changefreq: item.url === `${site}/` ? 'weekly' : 'monthly',
        priority: item.url === `${site}/` ? 1 : 0.7,
        lastmod: new Date().toISOString(),
      }),
    }),
  ],
  security: {
    checkOrigin: true,
  },
  vite: {
    resolve: {
      alias: localNodeBuild
        ? {
            'cloudflare:workers': fileURLToPath(
              new URL('./src/lib/local-contact.ts', import.meta.url),
            ),
          }
        : {},
    },
    tsconfig: fileURLToPath(new URL('./tsconfig.json', import.meta.url)),
  },
});
