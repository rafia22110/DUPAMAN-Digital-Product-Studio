import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

async function settleIntro(page: Page) {
  const loader = page.locator('[data-wave-loader]');
  if (await loader.count()) {
    await loader.waitFor({ state: 'detached', timeout: 12_000 }).catch(() => undefined);
  }
}

test.describe('DUPAMAN production experience', () => {
  test('homepage has valid section hierarchy and no third-party iframes', async ({ page }) => {
    await page.goto('/');
    await settleIntro(page);

    await expect(page).toHaveTitle(/DUPAMAN/);
    await expect(page.locator('h1')).toContainText('Digital');
    await expect(page.locator('iframe')).toHaveCount(0);
    await expect(page.locator('main > section')).toHaveCount(7);
    await expect(page.locator('main > #projects')).toHaveCount(1);
    await expect(page.locator('main > #atelier')).toHaveCount(1);
    await expect(page.locator('#projects #atelier')).toHaveCount(0);
    await expect(page.locator('#home')).toHaveCount(1);
  });

  test('core pages have no nested interactive content or duplicate ids', async ({ page }) => {
    for (const path of ['/', '/projects/dopamint/', '/quote/', '/work/sukkah-geometry/']) {
      await page.goto(path);
      await expect(
        page.locator('a a, button button, a button, button a, iframe'),
        path,
      ).toHaveCount(0);
      const duplicateIds = await page.locator('[id]').evaluateAll((elements) => {
        const ids = elements.map((element) => element.id);
        return ids.filter((id, index) => id && ids.indexOf(id) !== index);
      });
      expect(duplicateIds, `${path} duplicate ids`).toEqual([]);
    }
  });

  test('desktop navigation uses real destinations and accessible controls', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/');
    await settleIntro(page);

    const navigation = page.locator('[data-navigation]');
    await expect(navigation).toBeVisible();
    await expect(navigation.locator('a[href="/#studio"]')).toHaveCount(1);
    await expect(navigation.locator('a[href="/#work"]')).toHaveCount(1);
    await expect(navigation.locator('a[href="/account"]')).toHaveCount(1);
    await expect(page.locator('[data-menu-toggle]')).toBeHidden();

    await page.locator('a[href="#work"]').first().click();
    await expect(page).toHaveURL(/#work$/);
    await expect(page.locator('#work')).toBeInViewport();
  });

  test('mobile navigation opens, closes with Escape and restores focus', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await settleIntro(page);

    const toggle = page.locator('[data-menu-toggle]');
    const navigation = page.locator('[data-navigation]');
    await expect(toggle).toBeVisible();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(navigation).toBeHidden();

    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(navigation).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(navigation).toBeHidden();
    await expect(toggle).toBeFocused();
  });

  test('Yam LaChaim remains featured as a live project', async ({ page }) => {
    await page.goto('/');
    await settleIntro(page);

    const featured = page.locator('#projects .featured-project');
    await expect(featured.locator('.sea-orbit svg')).toBeVisible();
    await expect(featured.locator('a.project-visit')).toHaveAttribute(
      'href',
      'https://yam-lachaim.vercel.app/',
    );
  });

  test('the six gallery gateways lead to their selected collections', async ({ page }) => {
    await page.goto('/');
    await settleIntro(page);

    const names = [
      'Digital Experiences',
      'AI Products',
      'Brand Worlds',
      'Motion & Visual Art',
      'Immersive Worlds',
      'Experimental Lab',
    ];
    const gates = page.locator('.gallery-gate');
    await expect(gates).toHaveCount(6);
    for (const name of names) {
      await expect(gates.filter({ has: page.getByRole('heading', { name }) })).toHaveCount(1);
    }
    await expect(page.locator('#collection-experiences')).toContainText('Yam LaChaim');
    await expect(page.locator('#collection-brand-worlds')).toContainText('DOPAMINT');
    await expect(page.locator('#collection-lab')).toContainText('REVEAL');
    await expect(page.locator('[data-project-card]')).toHaveCount(0);
  });

  test('REVEAL 2028 keeps the matte artwork discoverable by pointer, keyboard and control', async ({
    page,
  }) => {
    await page.goto('/work/reveal/');
    await settleIntro(page);

    const stage = page.locator('.reveal-stage');
    const matte = page.locator('.matte');
    const toggle = page.locator('[data-reveal-toggle]');
    const size = page.locator('[data-reveal-size]');
    await expect(page.getByRole('heading', { name: /REVEAL 2028/ })).toBeVisible();
    await expect(stage).toHaveAttribute('tabindex', '0');
    await expect(page.locator('.reveal-stage img')).toHaveAttribute(
      'alt',
      /Original landscape artwork/,
    );

    await stage.hover({ position: { x: 120, y: 110 } });
    const pointerPosition = await stage.evaluate((element) => {
      const styles = getComputedStyle(element);
      return {
        x: Number.parseFloat(styles.getPropertyValue('--x')),
        y: Number.parseFloat(styles.getPropertyValue('--y')),
      };
    });
    expect(pointerPosition.x).toBeCloseTo(120, 0);
    expect(pointerPosition.y).toBeCloseTo(110, 0);
    await stage.focus();
    await page.keyboard.press('ArrowRight');
    const keyboardX = await stage.evaluate((element) => element.clientWidth / 2 + 24);
    const actualKeyboardX = await stage.evaluate((element) =>
      Number.parseFloat(getComputedStyle(element).getPropertyValue('--x')),
    );
    expect(actualKeyboardX).toBeCloseTo(keyboardX, 0);
    await size.evaluate((input: HTMLInputElement) => {
      input.value = '160';
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await expect(stage).toHaveCSS('--r', '160px');

    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await expect(toggle).toHaveText('Hide artwork');
    await expect(stage).toHaveClass(/full/);
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await expect(stage).not.toHaveClass(/full/);
    await expect(matte).toBeAttached();
  });

  test('enquiry form validates and delivers a structured payload', async ({ page }) => {
    await page.goto('/');
    await settleIntro(page);

    const form = page.locator('[data-enquiry-form]');
    await expect(form).toHaveAttribute('action', /\/api\/enquiries$/);
    await form.locator('[type="submit"]').click();
    await expect(form.locator('[name="name"]')).toBeFocused();

    let submitted: Record<string, unknown> = {};
    await page.route('**/api/enquiries', async (route) => {
      submitted = route.request().postDataJSON() as Record<string, unknown>;
      await route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify({ ok: true, message: 'Test enquiry received.' }),
      });
    });

    await form.locator('[name="name"]').fill('Test Partner');
    await form.locator('[name="email"]').fill('partner@example.com');
    await form.locator('[name="interest"]').selectOption('AI agents and systems');
    await form
      .locator('[name="message"]')
      .fill('We need a rigorous AI product with clear human oversight and a measured launch.');
    await form.locator('[name="consent"]').check();
    await form.locator('[type="submit"]').click();

    await expect(form.locator('[data-form-status]')).toContainText('Test enquiry received.');
    expect(submitted.email).toBe('partner@example.com');
    expect(submitted.interest).toBe('AI agents and systems');
    expect(submitted.consent).toBe('yes');
  });

  test('work-order form returns a reference and planning range', async ({ page }) => {
    await page.goto('/quote/');
    const form = page.locator('[data-work-order-form]');
    let submitted: Record<string, unknown> = {};
    await page.route('**/api/work-orders', async (route) => {
      submitted = route.request().postDataJSON() as Record<string, unknown>;
      await route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify({
          ok: true,
          message: 'Test work order registered.',
          reference: 'DP-261203-TEST01',
          estimate: { formatted: '$12,000–$32,000', note: 'Indicative only.' },
        }),
      });
    });

    await form.locator('[name="name"]').fill('Product Lead');
    await form.locator('[name="email"]').fill('lead@example.com');
    await form.locator('[name="projectType"]').selectOption('AI product or agent system');
    await form.locator('[name="budget"]').selectOption('$15k–$40k');
    await form.locator('[name="timeline"]').selectOption('1–2 months');
    await form
      .locator('[name="goals"]')
      .fill('Reduce response time while preserving a clear human review path.');
    await form
      .locator('[name="scope"]')
      .fill('A responsive product workspace, an orchestration API and an evaluation dashboard.');
    await form.locator('[name="consent"]').check();
    await form.locator('[type="submit"]').click();

    await expect(page.locator('[data-quote-result]')).toBeVisible();
    await expect(page.locator('[data-quote-reference]')).toHaveText('DP-261203-TEST01');
    await expect(page.locator('[data-quote-estimate]')).toHaveText('$12,000–$32,000');
    expect(submitted.projectType).toBe('AI product or agent system');
    expect(submitted.consent).toBe('yes');
  });

  test('login requests a single-use secure link without a password', async ({ page }) => {
    await page.goto('/login');
    let submitted: Record<string, unknown> = {};
    await page.route('**/api/auth/request-link', async (route) => {
      submitted = route.request().postDataJSON() as Record<string, unknown>;
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ ok: true, message: 'Test secure link sent.' }),
      });
    });

    const form = page.locator('[data-login-form]');
    await expect(form.locator('[type="password"]')).toHaveCount(0);
    await form.locator('[name="email"]').fill('client@example.com');
    await form.locator('[type="submit"]').click();
    await expect(page.locator('[data-login-status]')).toContainText('Test secure link sent.');
    expect(submitted.email).toBe('client@example.com');
  });

  test('server APIs validate input and protect downloads', async ({ request }) => {
    const enquiry = await request.post('/api/enquiries', { data: {} });
    expect(enquiry.status()).toBe(400);
    expect((await enquiry.json()).fields).toHaveProperty('email');

    const workOrder = await request.post('/api/work-orders', { data: {} });
    expect(workOrder.status()).toBe(400);
    expect((await workOrder.json()).fields).toHaveProperty('projectType');

    const invalidLogin = await request.post('/api/auth/request-link', {
      data: { email: 'not-an-email' },
    });
    expect(invalidLogin.status()).toBe(400);

    const method = await request.get('/api/enquiries');
    expect(method.status()).toBe(405);

    const session = await request.get('/api/auth/session');
    expect(session.ok()).toBe(true);
    expect(await session.json()).toEqual({ authenticated: false, email: null });

    const protectedDownload = await request.get('/api/downloads/project-brief', {
      headers: { accept: 'application/json' },
    });
    expect(protectedDownload.status()).toBe(401);

    const missingDownload = await request.get('/api/downloads/not-a-resource', {
      headers: { accept: 'application/json' },
    });
    expect(missingDownload.status()).toBe(404);
  });

  test('DOPAMINT publishes originals, filters and a keyboard-accessible lightbox', async ({
    page,
  }) => {
    await page.goto('/projects/dopamint/');
    await settleIntro(page);

    const cards = page.locator('.gallery-card');
    await expect(cards).toHaveCount(9);
    await expect(page.locator('.origin-badge').first()).toContainText('DUPAMAN ORIGINAL');
    await expect(page.locator('body')).toContainText(
      '24 supplied research references remain outside',
    );

    const packaging = page.locator('[data-filter="packaging"]');
    await packaging.click();
    await expect(packaging).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.gallery-card:visible')).toHaveCount(2);
    await expect(page.locator('[data-filter-status]')).toContainText('2 concepts');

    await page.locator('[data-filter="all"]').click();
    const first = page.locator('.gallery-card').first();
    const firstTitle = await first.getAttribute('data-title');
    await first.click();
    const dialog = page.locator('[data-lightbox]');
    await expect(dialog).toHaveAttribute('open', '');
    await expect(page.locator('[data-lightbox-title]')).toHaveText(firstTitle || '');
    await expect(page.locator('[data-lightbox-image]')).toHaveAttribute('alt', /.+/);

    const previousTitle = await page.locator('[data-lightbox-title]').textContent();
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('[data-lightbox-title]')).not.toHaveText(previousTitle || '');
    await page.keyboard.press('Escape');
    await expect(dialog).not.toHaveAttribute('open', '');
    await expect(first).toBeFocused();
  });

  test('reduced motion removes the intro and reveals content immediately', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page.locator('[data-wave-loader]')).toBeHidden();
    await expect(page.locator('.reveal').first()).toHaveCSS('opacity', '1');
    await expect(page.locator('.reveal').first()).toHaveCSS('transform', 'none');
  });

  test('supporting pages and metadata are reachable', async ({ page, request }) => {
    for (const path of [
      '/privacy/',
      '/quote/',
      '/login',
      '/work/sukkah-geometry/',
      '/work/babka/',
    ]) {
      const response = await page.goto(path);
      expect(response?.status(), path).toBeLessThan(400);
      await expect(page.locator('h1')).toBeVisible();
    }

    const notFound = await page.goto('/this-page-does-not-exist');
    expect(notFound?.status()).toBe(404);
    await expect(page.locator('.not-found h1')).toContainText('moved elsewhere');

    const robots = await request.get('/robots.txt');
    expect(robots.ok()).toBe(true);
    expect(await robots.text()).toContain('Sitemap:');
    const sitemap = await request.get('/sitemap-index.xml');
    expect(sitemap.ok()).toBe(true);
    await page.goto('/');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /https?:\/\//);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      'content',
      /og-dupaman\.jpg/,
    );
  });

  test('core pages reflow without horizontal overflow at 320px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    for (const path of ['/', '/projects/dopamint/', '/quote/', '/work/babka/']) {
      await page.goto(path);
      const widths = await page.evaluate(() => ({
        viewport: document.documentElement.clientWidth,
        content: document.documentElement.scrollWidth,
      }));
      expect(widths.content, `${path} horizontal overflow`).toBeLessThanOrEqual(widths.viewport);
    }
  });

  test('serious accessibility violations are absent from core pages', async ({ page }) => {
    for (const path of ['/', '/projects/dopamint/', '/login', '/quote/', '/privacy/']) {
      await page.goto(path);
      await settleIntro(page);
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
      const serious = results.violations.filter(
        (violation) => violation.impact === 'serious' || violation.impact === 'critical',
      );
      expect(
        serious.map(
          (violation) =>
            `${violation.id}: ${violation.help} — ${violation.nodes
              .map((node) => `${node.target.join(' ')} (${node.failureSummary || 'no details'})`)
              .join('; ')}`,
        ),
        `${path} accessibility`,
      ).toEqual([]);
    }
  });
});
