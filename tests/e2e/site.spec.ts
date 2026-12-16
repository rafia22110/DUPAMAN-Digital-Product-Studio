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
    await expect(navigation.locator('a[href="/account"]')).toHaveCount(0);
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

  test('every product gate leads directly to its exhibit', async ({ page }) => {
    await page.goto('/');
    await settleIntro(page);

    const targets = [
      ['Pixel Photo', 'https://pix-picture-nwjc.vercel.app/'],
      ['Dopamine Wine', 'https://rococo-unicorn-de81ea.netlify.app/'],
      ['Maestro + Emily', 'https://flpqnd3pcejr.run.agentplace.io/#10'],
      ['Sosana', 'https://sosana-mu.vercel.app/'],
      ['Pier 15 · Glass Concept', 'https://01a1e821-b203-74c6-aa1f-a2d8b5450f44.arena.site/'],
      ['Exploratorium · Glass Hub', 'https://01a1e821-b203-702f-b75d-d4343021d98e.arena.site/'],
    ] as const;
    await expect(page.locator('.gallery-gate')).toHaveCount(targets.length);
    for (const [name, href] of targets) {
      const link = page
        .locator('.gallery-gate a')
        .filter({ has: page.getByRole('heading', { name, exact: true }) });
      await expect(link).toBeVisible();
      await expect(link).toHaveAttribute('href', href);
    }
    await expect(page.locator('[href="/projects/dopamint/"]').first()).toBeVisible();
    await expect(page.locator('#home [href="/work/lab/living-interface/"]')).toBeVisible();
    await expect(page.locator('#collection-beuofdbak, a[href*=beuofdbak]')).toHaveCount(0);
    await expect(page.locator('[data-project-card]')).toHaveCount(0);
  });

  test('REVEAL 2028 optical laboratory supports modes, pairs, pointer, keyboard and reset', async ({
    page,
  }) => {
    await page.goto('/work/reveal/');
    await settleIntro(page);

    const stage = page.locator('[data-reveal-stage]');
    const canvas = page.locator('[data-reveal-canvas]');
    const toggle = page.locator('[data-reveal-toggle]');
    const reset = page.locator('[data-reveal-reset]');
    const size = page.locator('[data-reveal-size]');
    const pair = page.locator('[data-reveal-pair]');
    const status = page.locator('[data-reveal-status]');

    await expect(page.getByRole('heading', { name: /REVEAL 2028/ })).toBeVisible();
    await expect(canvas).toHaveAttribute('tabindex', '0');
    await expect(status).toContainText(/Ready/i);

    // Pointer hover updates stage coordinates
    await canvas.hover({ position: { x: 140, y: 120 } });
    const pointerPosition = await stage.evaluate((element) => {
      const styles = getComputedStyle(element);
      return {
        x: Number.parseFloat(styles.getPropertyValue('--x')),
        y: Number.parseFloat(styles.getPropertyValue('--y')),
      };
    });
    expect(pointerPosition.x).toBeCloseTo(140, 0);
    expect(pointerPosition.y).toBeCloseTo(120, 0);

    // Keyboard navigation and size slider
    await canvas.focus();
    await page.keyboard.press('ArrowRight');
    await size.evaluate((input: HTMLInputElement) => {
      input.value = '160';
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await expect(stage).toHaveCSS('--r', '160px');

    // Mode switching (Erase, Amber, Frost)
    await page.locator('[data-reveal-mode="erase"]').click();
    await expect(page.locator('[data-reveal-mode="erase"]')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await canvas.focus();
    await page.keyboard.press('Space');
    await expect(status).toContainText(/Painted/i);

    await page.locator('[data-reveal-mode="amber"]').click();
    await expect(page.locator('[data-reveal-mode="amber"]')).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    // Show all / Hide toggle and Reset
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await expect(toggle).toHaveText('Hide artwork');
    await expect(stage).toHaveClass(/is-full/);
    await reset.click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await expect(stage).not.toHaveClass(/is-full/);

    // Pair switcher
    await pair.selectOption('eyes');
    await expect(status).toContainText(/Eyes/i);
  });

  test('bilingual English/Hebrew toggle switches RTL direction and persists', async ({ page }) => {
    await page.goto('/');
    await settleIntro(page);

    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    const langToggle = page.locator('[data-lang-toggle]').first();
    await langToggle.click();

    await expect(page.locator('html')).toHaveAttribute('lang', 'he');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await expect(page.locator('#collection-pix')).toContainText('פסל תלת־ממדי');

    // Reload preserves Hebrew preference
    await page.reload();
    await settleIntro(page);
    await expect(page.locator('html')).toHaveAttribute('lang', 'he');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');

    // Switch back to English
    await page.locator('[data-lang-toggle]').first().click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
  });

  test('new curated exhibition routes render with disclosures and controls', async ({ page }) => {
    await page.goto('/work/experiences/');
    await expect(page.getByRole('heading', { name: /Websites That Invite/i })).toBeVisible();
    await expect(page.locator('.gallery-gate')).toHaveCount(6);

    await page.goto('/work/maestro/');
    await expect(page.getByRole('heading', { name: /Maestro AI/i })).toBeVisible();
    await expect(page.locator('body')).toContainText(
      'Concept demo built for Agent Games · Not affiliated with Exploratorium',
    );
    await expect(page.locator('video')).toHaveAttribute('preload', 'none');
    await expect(page.locator('.story')).toContainText('118');
    await expect(page.locator('#credentials a[href$=".pdf"]')).toHaveCount(2);
    await expect(page.locator('#credentials')).toContainText('AG-MS-111');
    await expect(page.locator('.choices button')).toHaveCount(3);
    await expect(page.locator('#view-0 .button')).toHaveAttribute(
      'data-embed',
      'https://01a1e821-b203-74c6-aa1f-a2d8b5450f44.arena.site/?embed=true',
    );
    await expect(page.locator('#view-1')).toBeVisible();
    await expect(page.locator('figure:visible .button')).toHaveAttribute(
      'href',
      'https://flpqnd3pcejr.run.agentplace.io/#10',
    );

    await page.goto('/work/motion/');
    await expect(page.getByRole('heading', { name: /Images Beyond/i })).toBeVisible();
    await page.locator('[data-next]').click();
    await expect(page.locator('[data-carousel-status]')).toContainText('Item 2 of 3');
    await page.locator('[data-open-lightbox]').click();
    await expect(page.locator('[data-motion-lightbox]')).toHaveAttribute('open', '');
    await page.keyboard.press('Escape');

    await page.goto('/work/immersive/');
    await expect(page.getByRole('heading', { name: /Glass Terrarium/i })).toBeVisible();
    await expect(page.locator('[data-terrarium-canvas]')).toBeVisible();
    await page.locator('[data-terrarium-focus="conservatory"]').click();
    await expect(page.locator('[data-inspect-title]')).toContainText(/Glass Conservatory/i);
    await page.locator('[data-terrarium-reset]').click();
    await expect(page.locator('[data-terrarium-status]')).toContainText(/Camera reset/i);
  });

  test('only Emily tells the hackathon story and both sites lead to a personal brief', async ({
    page,
  }) => {
    await page.goto('/');
    await settleIntro(page);
    await expect(page.locator('.gallery-gates a[href^="/work/maestro/"]')).toHaveCount(1);
    await expect(page.locator('[data-gate=maestro] .more')).toHaveText(/hackathon/);
    for (const key of ['glass', 'hub'])
      await expect(page.locator('[data-gate=' + key + '] .more')).toHaveAttribute(
        'href',
        '/?example=' + key + '#contact',
      );
  });
  test('one click sends a validated enquiry to our server without opening mail', async ({
    page,
  }) => {
    await page.goto('/?example=glass#contact');
    await settleIntro(page);
    const sent: Record<string, string>[] = [];
    await page.route('**/api/contact', (route) => {
      sent.push(route.request().postDataJSON());
      return route.fulfill({ json: { ok: true } });
    });
    const form = page.locator('[data-enquiry-form]');
    await form.locator('[type=submit]').click();
    await expect(form.locator('[name=name]')).toBeFocused();
    expect(sent).toHaveLength(0);
    await form.locator('[name=name]').fill('Test Partner');
    await form.locator('[name=email]').fill('partner+one@example.com');
    await form.locator('[name=interest]').selectOption('AI agents and systems');
    const message = 'Inspired by Pier 15 — מידע & רעיון' + 'א'.repeat(4500);
    await form.locator('[name=message]').fill(message);
    await form.locator('[name=consent]').check();
    await form.locator('[type=submit]').click();
    await expect(form.locator('[data-result]')).toContainText('sent to Rafael');
    await expect(form.locator('[data-result]')).toBeInViewport();
    expect(sent).toHaveLength(1);
    expect(sent[0].message).toBe(message);
    await expect(form.locator('[type=submit]')).toBeDisabled();
    await expect(form.locator('a[href*="google.com"]')).toHaveCount(0);
    await page.locator('[data-lang-toggle]').click();
    await expect(form.locator('[data-result]')).toContainText('נשלחה לרפאל');
  });
  test('estimate stays local until send and a failed send preserves the brief', async ({
    page,
  }) => {
    await page.goto('/quote/');
    const form = page.locator('[data-work-order-form]');
    let calls = 0;
    await page.route('**/api/contact', (route) => {
      calls++;
      return route.fulfill({ status: calls === 1 ? 502 : 200, json: { ok: calls > 1 } });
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
    await expect(page.locator('[data-quote-estimate]')).toHaveText('$12,000–$32,000');
    expect(calls).toBe(0);
    await form.locator('[type=submit]').click();
    await expect(form.locator('[data-result]')).toContainText('couldn’t confirm');
    await expect(form.locator('[name=scope]')).toHaveValue(/responsive/);
    await expect(form.locator('[data-fallback]')).toBeVisible();
    await form.locator('[type=submit]').click();
    await expect(form.locator('[data-result]')).toContainText('sent to Rafael');
    expect(calls).toBe(2);
  });
  test('unconfigured account entry points return to contact', async ({ page }) => {
    for (const path of ['/login', '/account']) {
      await page.goto(path);
      await expect(page).toHaveURL(/\/#contact$/);
      await expect(page.locator('[data-enquiry-form]')).toBeVisible();
    }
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
    for (const path of [
      '/',
      '/projects/dopamint/',
      '/quote/',
      '/work/babka/',
      '/work/demos/wine/',
      '/work/maestro/',
      '/work/experiences/',
      '/work/lab/living-interface/',
    ]) {
      await page.goto(path);
      const widths = await page.evaluate(() => ({
        viewport: document.documentElement.clientWidth,
        content: document.documentElement.scrollWidth,
      }));
      expect(widths.content, `${path} horizontal overflow`).toBeLessThanOrEqual(widths.viewport);
    }
  });

  test('serious accessibility violations are absent from core pages', async ({ page }) => {
    test.slow();
    for (const path of ['/', '/projects/dopamint/', '/login', '/quote/', '/privacy/']) {
      await page.goto(path);
      await settleIntro(page);
      if (path === '/login') await expect(page.locator('#contact-title')).toHaveCSS('opacity', '1');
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

test('REVEAL keeps covered controls inert and opens real packaging navigation', async ({
  page,
}) => {
  await page.goto('/work/lab/living-interface/');
  const cover = page.locator('.stage canvas');
  await expect(page.locator('#viewer')).toHaveAttribute('inert', '');
  await page.locator('[data-mode=Explore]').click();
  const alpha = () =>
    cover.evaluate(
      (el: HTMLCanvasElement) =>
        el.getContext('2d')!.getImageData(el.width * 0.44, el.height / 2, 1, 1).data[3],
    );
  await cover.press('ArrowLeft');
  await expect.poll(alpha).toBe(0);
  await page.locator('[data-mode=Erase]').click();
  await cover.press('Space');
  await cover.press('ArrowRight');
  await expect.poll(alpha).toBe(0);
  await page.locator('[data-mode=Open]').click();
  await expect(page.locator('#prev')).toBeFocused();
  await page.locator('#next').click();
  await expect(page.locator('figcaption:visible')).toContainText('Mint Infusion');
  await page.keyboard.press('Escape');
  await expect(cover).toBeFocused();
  await expect.poll(alpha).toBe(255);
  await expect(page.locator('#viewer')).toHaveAttribute('inert', '');
});

test('skill filters expose the matching examples and the full collection', async ({ page }) => {
  await page.goto('/');
  await settleIntro(page);
  await page.locator('[data-skill=agents]').click();
  await expect(page.locator('[data-gate]:visible h3')).toHaveText(['Maestro + Emily']);
  await page.locator('[data-skill=apps]').click();
  await expect(page.locator('[data-gate]:visible h3')).toHaveText(['Pixel Photo', 'Sosana']);
  await page.locator('[data-skill=sites]').click();
  await expect(page.locator('[data-gate]:visible h3')).toHaveText([
    'Dopamine Wine',
    'Pier 15 · Glass Concept',
    'Exploratorium · Glass Hub',
  ]);
  await page.locator('[data-skill=all]').click();
  await expect(page.locator('[data-gate]:visible')).toHaveCount(6);
});
test('retired pages cannot be opened, including with a saved selection', async ({ request }) => {
  for (const slug of ['reelmark', 'skyelite', 'aurelia']) {
    const response = await request.get('/work/demos/' + slug + '/?demo=view-3');
    expect(response.status()).toBe(404);
  }
});
test('single winery and Hebrew enquiry handoff', async ({ page }) => {
  await page.goto('/work/demos/wine/');
  await settleIntro(page);
  await expect(page.locator('.choices button')).toHaveCount(0);
  await expect(page.locator('figure:visible .button')).toHaveAttribute(
    'href',
    'https://rococo-unicorn-de81ea.netlify.app/',
  );
  await page.locator('[data-lang-toggle]').first().click();
  await page.locator('.adapt .button').click();
  await expect(page.locator('[data-example]')).toContainText('Dopamine Wine');
  await expect(page.locator('#enquiry-message')).toHaveValue(/בהשראת Dopamine Wine/);
  await page.locator('#enquiry-message').fill('רעיון משלי');
  await page.locator('[data-lang-toggle]').first().click();
  await expect(page.locator('#enquiry-message')).toHaveValue('רעיון משלי');
});

test('both museum apps load only when requested and stop on close', async ({ page }) => {
  await page.route('https://*.arena.site/**', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<main>Ready</main>' }),
  );
  for (const path of ['/', '/work/maestro/']) {
    await page.goto(path);
    await settleIntro(page);
    const frame = page.locator('.player iframe');
    await expect(frame).toHaveCount(0);
    await expect(page.locator('[data-embed]')).toHaveCount(2);
    for (const [i, link] of [
      'https://01a1e821-b203-74c6-aa1f-a2d8b5450f44.arena.site/',
      'https://01a1e821-b203-702f-b75d-d4343021d98e.arena.site/',
    ].entries()) {
      if (path !== '/') {
        await page
          .locator('.choices button')
          .nth(i * 2)
          .click();
        await page.reload();
        await expect(page.locator('#view-' + i * 2)).toBeVisible();
      }
      const trigger = page.locator('[data-embed]').nth(i);
      await trigger.click();
      await expect(frame).toHaveAttribute('src', link + '?embed=true');
      await expect(frame.contentFrame().locator('main')).toHaveText('Ready');
      await page.locator('.player button').click();
      await expect(frame).toHaveCount(0);
    }
  }
});

test('social links preserve the selected destinations in both languages', async ({ page }) => {
  const destinations = [
    'https://www.youtube.com/@Dupaman-l9e',
    'https://www.linkedin.com/in/rafael-arganti-a073841aa/',
    'https://www.instagram.com/p/DgnnPE_R7jW/',
    'https://x.com/R_Arganti',
    'https://www.facebook.com/profile.php?id=61597337874719',
    'https://www.pinterest.com/rafiargsnti221169/_pins/',
  ];
  for (const path of ['/', '/quote/', '/projects/dopamint/']) {
    await page.goto(path);
    await settleIntro(page);
    const links = page.locator('.site-footer .social-links a');
    await expect(links).toHaveCount(destinations.length);
    for (const href of destinations) {
      const link = page.locator('.site-footer .social-links a[href="' + href + '"]');
      await expect(link).toBeVisible();
      await expect(link).toHaveAttribute('target', '_blank');
      await expect(link).toHaveAttribute('rel', /noreferrer/);
      await expect(link).toHaveAccessibleName(/\S/);
    }
    await expect(
      page.locator('.site-footer a[href="https://github.com/rafia22110"]'),
    ).toBeVisible();
    await page.locator('[data-lang-toggle]').click();
    await expect(links).toHaveCount(destinations.length);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBeTruthy();
  }
});

test('Emily leads to the live agent, signed PDFs and an editable bot enquiry', async ({
  page,
  request,
}) => {
  await page.goto('/work/maestro/');
  for (const link of ['.speak', '#view-1 .screen', '#view-1 .button']) {
    await expect(page.locator(link)).toHaveAttribute(
      'href',
      'https://flpqnd3pcejr.run.agentplace.io/#10',
    );
  }
  for (const doc of ['certificate', 'recommendation']) {
    const path = '/visuals/agent-games/' + doc + '-AG-MS-111.pdf';
    await expect(page.locator('#credentials a[href="' + path + '"]')).toBeVisible();
    const pdf = await request.get(path);
    expect(pdf.headers()['content-type']).toContain('application/pdf');
    expect((await pdf.body()).subarray(0, 5).toString()).toBe('%PDF-');
  }
  await page.locator('.actions a[href*="example=maestro"]').click();
  await settleIntro(page);
  await expect(page.locator('#enquiry-interest')).toHaveValue('AI agents and systems');
  const field = page.locator('#enquiry-message');
  await expect(field).toHaveValue(/Emily/);
  await field.fill('Please build a bot to help my guests plan their visit.');
  await page.locator('[data-lang-toggle]:visible').first().click();
  await expect(field).toHaveValue('Please build a bot to help my guests plan their visit.');
  await expect(page.locator('.talk span')).toHaveText(/דברו עם אמילי/);
});

test('Pixel Photo has both films on demand and a full-size PNG', async ({ page, request }) => {
  await page.goto('/');
  await settleIntro(page);
  const gate = page.locator('#collection-pix');
  for (const [index, format] of ['landscape', 'portrait'].entries()) {
    await gate.locator('button').nth(index).click();
    const video = gate.locator('video:visible');
    await expect(video).toHaveAttribute('preload', 'none');
    const src = '/visuals/pixel-photo/emily-' + format + '.mp4';
    await expect(video).toHaveAttribute('src', src);
    const response = await request.head(src);
    expect(response.headers()['content-type']).toContain('video/mp4');
  }
  await expect(gate.locator('.rose')).toHaveAttribute('href', '/visuals/pixel-photo/rose.png');
  await page.locator('[data-skill=agents]').click();
  await expect(gate).toBeHidden();
});
