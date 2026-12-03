import { test, expect } from '@playwright/test';

test.use({ javaScriptEnabled: false });

test.describe('No-JavaScript resilience', () => {
  test('primary navigation and every project remain available', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('[data-navigation]')).toBeVisible();
    await expect(page.locator('[data-navigation] a[href="/#work"]')).toBeVisible();
    await expect(page.locator('[data-menu-toggle]')).toBeHidden();
    await expect(page.locator('[data-project-card]:visible')).toHaveCount(12);
    await expect(page.locator('[data-enquiry-form]')).toHaveAttribute(
      'action',
      /\/api\/enquiries$/,
    );
    await expect(page.locator('[data-enquiry-form]')).toHaveAttribute('method', 'post');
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
