import { expect, test } from '@playwright/test';

test('landing page has an accessible primary action', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Techinator', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Play', exact: true })).toBeEnabled();
});
