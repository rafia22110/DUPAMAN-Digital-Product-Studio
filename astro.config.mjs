import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';
import node from '@astrojs/node';

const site = process.env.PUBLIC_SITE_URL || 'https://dupaman.vercel.app';
const localNodeBuild = process.env.ASTRO_ADAPTER === 'node';

export default defineConfig({
  site,
  output: 'server',
  adapter: localNodeBuild
    ? node({ mode: 'standalone' })
    : vercel({
        webAnalytics: {
          enabled: false,
        },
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
});
