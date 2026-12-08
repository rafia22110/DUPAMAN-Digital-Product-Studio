import { test, expect } from '@playwright/test';

test.use({ javaScriptEnabled: false });

test.describe('No-JavaScript resilience', () => {
  test('primary navigation and all six gallery gateways remain available', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('[data-navigation]')).toBeVisible();
    await expect(page.locator('[data-navigation] a[href="/#work"]')).toBeVisible();
    await expect(page.locator('[data-menu-toggle]')).toBeHidden();
    await expect(page.locator('.gallery-gate')).toHaveCount(6);
    await expect(page.getByRole('heading', { name: 'Digital Experiences' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'AI Products' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Brand Worlds' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Motion & Visual Art' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Immersive Worlds' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Experimental Lab' })).toBeVisible();
    await expect(page.locator('[data-project-card]')).toHaveCount(0);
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
