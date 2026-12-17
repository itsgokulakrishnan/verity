import { expect, test } from '@playwright/test';

const base = 'http://127.0.0.1:5174';

test('About page explains VERITY’s purpose and accurately labels product direction', async ({ page }) => {
  const apiRequests: string[] = [];
  page.on('request', request => {
    if (request.url().includes('/api/')) apiRequests.push(request.url());
  });

  await page.goto(`${base}/about`);
  await expect(page.getByRole('heading', { level: 1, name: 'Building a more informed world.' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Make reliable customer experiences accessible to everyone.' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Build an independent platform where transparency helps consumers and businesses make better decisions.' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Evidence-supported reviews' })).toBeVisible();
  await expect(page.getByText('Evidence upload and verification are not connected in this preview.')).toBeVisible();
  await expect(page.getByText('The current experience is English-first')).toBeVisible();
  expect(apiRequests).toEqual([]);
});

test('footer and calls to action navigate to existing VERITY pages', async ({ page }) => {
  await page.goto(`${base}/how-it-works`);
  await page.getByRole('link', { name: 'About VERITY', exact: true }).click();
  await expect(page).toHaveURL(`${base}/about`);
  await expect(page.getByRole('heading', { level: 1, name: 'Building a more informed world.' })).toBeInViewport();

  await page.getByRole('link', { name: 'Explore VERITY' }).click();
  await expect(page).toHaveURL(`${base}/businesses`);

  await page.goto(`${base}/about`);
  await page.getByRole('link', { name: 'Share Your Experience' }).click();
  await expect(page).toHaveURL(`${base}/write-a-review`);
});

for (const width of [320, 375, 390, 768, 1024, 1440, 1920]) {
  test(`About page fits ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(`${base}/about`);
    await expect(page.getByRole('heading', { level: 1, name: 'Building a more informed world.' })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(errors).toEqual([]);
  });
}
