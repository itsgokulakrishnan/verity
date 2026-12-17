import { expect, test } from '@playwright/test';

const base = 'http://127.0.0.1:5174';

test('Trust Centre explains current safeguards and unavailable workflows accurately', async ({ page }) => {
  const apiRequests: string[] = [];
  page.on('request', request => {
    if (request.url().includes('/api/')) apiRequests.push(request.url());
  });

  await page.goto(`${base}/trust`);
  await expect(page.getByRole('heading', { level: 1, name: 'Trust begins with transparency.' })).toBeVisible();
  await expect(page.getByText('Some public review APIs are connected; verification, moderation and reporting workflows are not.')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'A verification label should say exactly what was checked.' })).toBeVisible();
  await expect(page.getByText('new API submissions are stored as', { exact: false })).toBeVisible();
  await expect(page.getByText('There is no connected moderation queue, fact-checking service or automatic screening in this build.')).toBeVisible();
  await expect(page.getByText('Report controls on individual review pages only prepare a local demonstration report.')).toBeVisible();
  await expect(page.getByText('This build does not recalculate a score from individual reviews or apply verified-purchase weighting.')).toBeVisible();
  expect(apiRequests).toEqual([]);

  await page.getByText('What the input checks do—and do not do').click();
  await expect(page.locator('.tc-details').first()).toHaveAttribute('open', '');
  await expect(page.locator('.tc-details').first()).toContainText('Structural validation is not content moderation.');
});

test('sticky section navigation and footer links open the Trust Centre', async ({ page }) => {
  await page.goto(`${base}/how-it-works`);
  await page.getByRole('link', { name: 'Trust Centre', exact: true }).click();
  await expect(page).toHaveURL(`${base}/trust`);

  await page.getByRole('link', { name: 'What labels mean' }).click();
  await expect(page).toHaveURL(/\/trust#verification-labels$/);
  await expect(page.getByRole('heading', { name: 'A badge is useful only when its limits are clear.' })).toBeInViewport();
});

test('verification badges in discovery link to their explanations', async ({ page }) => {
  await page.goto(`${base}/businesses`);
  await page.locator('.db-evidence-line').first().click();
  await expect(page).toHaveURL(/\/trust#verification-labels$/);

  await page.goto(`${base}/businesses`);
  await page.locator('.db-inline-verified').first().click();
  await expect(page).toHaveURL(/\/trust#identity-verification$/);
});

for (const width of [320, 375, 390, 768, 1024, 1440, 1920]) {
  test(`Trust Centre fits ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(`${base}/trust`);
    await expect(page.getByRole('heading', { level: 1, name: 'Trust begins with transparency.' })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(errors).toEqual([]);
  });
}
