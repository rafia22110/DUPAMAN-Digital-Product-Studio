import { test, expect } from '@playwright/test';

test.use({ javaScriptEnabled: false });

test.describe('No-JavaScript resilience', () => {
  test('primary navigation and all product gates remain available', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('[data-navigation]')).toBeVisible();
    await expect(page.locator('[data-navigation] a[href="/#work"]')).toBeVisible();
    await expect(page.locator('[data-menu-toggle]')).toBeHidden();
    const targets = [
      ['Astra Jazz', 'https://pix-picture-nwjc.vercel.app/'],
      ['Dopamine Wine', 'https://rococo-unicorn-de81ea.netlify.app/'],
      ['Maestro + Emily', 'https://flpqnd3pcejr.run.agentplace.io/#10'],
      ['Sosana', 'https://sosana-mu.vercel.app/'],
      ['Beuofdbak', 'https://beuofdbak-e50q6ee6t-rafeals-projects-2598239a.vercel.app/app/'],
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
    await expect(page.locator('[data-project-card]')).toHaveCount(0);
    for (const path of ['/', '/quote/']) {
      await page.goto(path);
      await expect(page.locator('form noscript a[href^="mailto:"]')).toBeVisible();
      await expect(page.locator('[data-submit-button]')).toBeDisabled();
    }
  });

  test('DOPAMINT images remain directly accessible without a scripted lightbox', async ({
    page,
  }) => {
    await page.goto('/projects/dopamint/');
    const cards = page.locator('a.gallery-card');
    await expect(cards).toHaveCount(9);
    await expect(cards.first()).toHaveAttribute('href', /\.webp/);
    await expect(page.locator('[data-lightbox]')).toBeHidden();
    await expect(page.locator('.noscript-note')).toBeVisible();
    await expect(page.locator('.noscript-note')).toContainText('Select any image');
  });
});
