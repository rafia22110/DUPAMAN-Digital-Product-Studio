import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { clientKey } from '../../src/lib/http.ts';

const root = new URL('../../', import.meta.url);

function read(path: string): string {
  return readFileSync(new URL(path, root), 'utf8');
}

function readJsonc(path: string): Record<string, unknown> {
  const source = read(path)
    .replace(/^\s*\/\/.*$/gm, '')
    .replace(/,\s*([}\]])/g, '$1');
  return JSON.parse(source) as Record<string, unknown>;
}

test('the repository targets Cloudflare Workers instead of Vercel', () => {
  const pkg = JSON.parse(read('package.json')) as {
    dependencies?: Record<string, string>;
    devDependencies?: Record<string, string>;
  };
  const dependencies = { ...pkg.dependencies, ...pkg.devDependencies };

  assert.ok(dependencies['@astrojs/cloudflare']);
  assert.ok(dependencies.wrangler);
  assert.equal(dependencies['@astrojs/vercel'], undefined);
  assert.equal(existsSync(new URL('vercel.json', root)), false);

  const astroConfig = read('astro.config.mjs');
  assert.match(astroConfig, /@astrojs\/cloudflare/);
  assert.doesNotMatch(astroConfig, /@astrojs\/vercel/);
  assert.match(astroConfig, /session:\s*false/);
});

test('Wrangler binds Astro static assets and the Worker entrypoint', () => {
  const config = readJsonc('wrangler.jsonc');
  assert.equal(config.name, 'dupaman-digital-product-studio');
  assert.equal(config.main, '@astrojs/cloudflare/entrypoints/server');
  assert.deepEqual(config.compatibility_flags, ['global_fetch_strictly_public', 'nodejs_compat']);
  assert.deepEqual(config.assets, { binding: 'ASSETS', directory: './dist' });
  assert.deepEqual(config.routes, [{ pattern: 'dupaman.com', custom_domain: true }]);
  assert.match(String(config.compatibility_date), /^\d{4}-\d{2}-\d{2}$/);

  const assetsIgnore = read('public/.assetsignore');
  assert.match(assetsIgnore, /_worker\.js/);
});

test('security headers cover static assets and Worker responses', () => {
  assert.match(read('public/_headers'), /Content-Security-Policy:/);
  const middleware = read('src/middleware.ts');
  assert.match(middleware, /Content-Security-Policy/);
  assert.match(middleware, /X-Frame-Options/);
});

test('rate-limit identity uses the Cloudflare visitor address first', () => {
  const request = new Request('https://dupaman.com/api/enquiries', {
    headers: {
      'cf-connecting-ip': '203.0.113.10',
      'x-forwarded-for': '198.51.100.8',
    },
  });
  assert.equal(clientKey(request), '203.0.113.10');

  const fallback = new Request('https://dupaman.com/api/enquiries', {
    headers: { 'x-forwarded-for': '198.51.100.8, 10.0.0.1' },
  });
  assert.equal(clientKey(fallback), '198.51.100.8');
});
