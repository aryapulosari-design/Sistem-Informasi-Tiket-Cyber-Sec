import { test, expect } from '@playwright/test';
test('anonymous sees login without demo access in real mode', async ({ page }) => {
  await page.goto('/login');
  await expect(page.getByRole('heading', { name: 'Masuk ke Akun Anda' })).toBeVisible();
  await expect(page.getByText('Demo Login')).toHaveCount(0);
});
