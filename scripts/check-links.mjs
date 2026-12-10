import { setTimeout as delay } from 'node:timers/promises';

const base = new URL(process.env.BASE_URL || 'http://127.0.0.1:4321');
const checkExternal = process.argv.includes('--external');
const queue = [
  '/',
  '/projects/dopamint/',
  '/work/experiences/',
  '/work/reveal/',
  '/work/maestro/',
  '/work/motion/',
  '/work/immersive/',
  '/work/sukkah-geometry/',
  '/work/babka/',
  '/privacy/',
  '/quote/',
  '/login',
  '/account',
  '/robots.txt',
  '/sitemap-index.xml',
];
const visited = new Set();
const htmlCache = new Map();
const failures = [];
const external = new Set();

function normalize(reference, fromPath) {
  if (!reference || /^(mailto:|tel:|data:|javascript:)/i.test(reference)) return null;
  if (reference === '#') return { error: 'empty fragment' };
  const url = new URL(reference, new URL(fromPath, base));
  if (url.origin !== base.origin) {
    if (url.protocol === 'http:' || url.protocol === 'https:') external.add(url.toString());
    return null;
  }
  return url;
}

function attributes(html, name) {
  const values = [];
  const pattern = new RegExp(`${name}\\s*=\\s*["']([^"']+)["']`, 'gi');
  for (const match of html.matchAll(pattern)) values.push(match[1]);
  return values;
}

async function fetchWithRetry(url, attempts = 2) {
  let lastError;
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      const response = await fetch(url, {
        redirect: 'follow',
        headers: { 'user-agent': 'DUPAMAN-link-check/1.0' },
        signal: AbortSignal.timeout(20_000),
      });
      return response;
    } catch (error) {
      lastError = error;
      await delay(300 * (attempt + 1));
    }
  }
  throw lastError;
}

while (queue.length) {
  const path = queue.shift();
  if (!path || visited.has(path)) continue;
  visited.add(path);
  const url = new URL(path, base);

  try {
    const response = await fetchWithRetry(url);
    if (!response.ok) {
      failures.push(`${path} → HTTP ${response.status}`);
      continue;
    }
    const contentType = response.headers.get('content-type') || '';
    if (!contentType.includes('text/html')) continue;

    const html = await response.text();
    htmlCache.set(url.pathname, html);
    const references = [
      ...attributes(html, 'href'),
      ...attributes(html, 'src'),
      ...attributes(html, 'action'),
    ];

    for (const reference of references) {
      const normalized = normalize(reference, url.pathname);
      if (!normalized) continue;
      if ('error' in normalized) {
        failures.push(`${path} → ${reference}: ${normalized.error}`);
        continue;
      }
      if (normalized.pathname.startsWith('/api/')) continue;
      const next = `${normalized.pathname}${normalized.search}`;
      if (!visited.has(next) && !queue.includes(next)) queue.push(next);
    }
  } catch (error) {
    failures.push(`${path} → ${error instanceof Error ? error.message : String(error)}`);
  }
}

for (const [pathname, html] of htmlCache) {
  for (const href of attributes(html, 'href')) {
    const url = normalize(href, pathname);
    if (!url || 'error' in url || !url.hash || url.pathname.startsWith('/api/')) continue;
    const targetPath = url.pathname || pathname;
    const targetHtml =
      htmlCache.get(targetPath) ||
      (await fetchWithRetry(new URL(targetPath, base)).then((response) =>
        response.ok ? response.text() : '',
      ));
    const id = decodeURIComponent(url.hash.slice(1));
    if (
      targetHtml &&
      !new RegExp(`\\sid=["']${id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["']`).test(targetHtml)
    ) {
      failures.push(`${pathname} → ${href}: missing fragment #${id}`);
    }
  }
}

if (checkExternal) {
  const urls = [...external];
  const concurrency = 6;
  for (let index = 0; index < urls.length; index += concurrency) {
    const batch = urls.slice(index, index + concurrency);
    await Promise.all(
      batch.map(async (url) => {
        try {
          const response = await fetchWithRetry(url, 1);
          if (response.status >= 400) failures.push(`${url} → HTTP ${response.status}`);
        } catch (error) {
          failures.push(`${url} → ${error instanceof Error ? error.message : String(error)}`);
        }
      }),
    );
  }
}

console.log(
  `Checked ${visited.size} internal resources and ${htmlCache.size} HTML documents${checkExternal ? ` plus ${external.size} external links` : ''}.`,
);

if (failures.length) {
  console.error(`\n${failures.length} link issue(s):`);
  for (const failure of failures) console.error(`  ✗ ${failure}`);
  process.exit(1);
}
console.log('All checked links resolved successfully.');
