import { expect, test } from '@playwright/test';

test.describe('homepage and discovery', () => {
  test('renders the home page and opens the command palette', async ({ page }) => {
    await page.goto('/en');
    await expect(page).toHaveTitle(/OmniTools/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Everything you need');
    await expect(page.getByRole('heading', { name: 'Popular tools' })).toBeVisible();

    await page.keyboard.press('Control+K');
    const dialog = page.getByRole('dialog', { name: 'Search' });
    await expect(dialog).toBeVisible();
    await dialog.getByRole('textbox').fill('image compressor');
    await expect(dialog.getByText('Image Compressor', { exact: true })).toBeVisible();
    await dialog.getByText('Image Compressor', { exact: true }).click();
    await expect(page).toHaveURL(/\/en\/tools\/image-compressor$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Image Compressor');
  });

  test('switches to Arabic and applies RTL direction', async ({ page }) => {
    await page.goto('/en');
    await page.getByRole('button', { name: 'ar', exact: true }).click();
    await expect(page).toHaveURL(/\/ar/);
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('كل ما تحتاجه');
    await expect(page.getByRole('link', { name: 'كل الأدوات' }).first()).toBeVisible();
  });

  test('captures documentation screenshots', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto('/en');
    await page.screenshot({ path: 'docs/screenshots/homepage.png', fullPage: true });
    await page.goto('/en/tools/word-counter');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.screenshot({ path: 'docs/screenshots/tool-page.png', fullPage: true });
  });
});
