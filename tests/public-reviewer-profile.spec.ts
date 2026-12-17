import { expect, test } from '@playwright/test';

const base = 'http://127.0.0.1:5174';

test('sample public reviewer profile shows only transparent contribution data', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'share', { configurable: true, value: undefined }));
  const posts: string[] = [];
  page.on('request', request => {
    if (request.method() === 'POST') posts.push(request.url());
  });

  await page.goto(`${base}/reviewer/demo-jamie-r`);
  await expect(page.getByRole('heading', { name: 'Jamie R.' })).toBeVisible();
  await expect(page.getByText('Fictional local profile · Not connected to a reviewer account')).toBeVisible();
  await expect(page.getByText('Reviews in this sample')).toBeVisible();
  await expect(page.getByText('Member date unavailable')).toBeVisible();
  await expect(page.getByText('Location not provided')).toBeVisible();
  await expect(page.getByText('Not provided').first()).toBeVisible();
  await expect(page.getByText(/No credibility score or popularity ranking is calculated/)).toBeVisible();
  await expect(page.getByText(/email|phone number|receipt/i)).toHaveCount(0);

  await page.getByRole('tab', { name: /Reviews/ }).click();
  await expect(page.getByRole('heading', { name: 'Reviews by Jamie R.' })).toBeVisible();
  await expect(page.getByRole('article')).toContainText('Kestrel Audio Works');
  await expect(page.getByRole('article')).toContainText('Verification not available in sample');
  await expect(page.getByRole('article')).toContainText('Experience date not provided');
  await expect(page.getByRole('article')).toContainText('Update history not available in this sample');
  await expect(page.getByRole('button', { name: 'Next page' })).toBeDisabled();

  await page.getByLabel('Verification').selectOption('unknown');
  await expect(page.getByText('1 found')).toBeVisible();
  await page.getByLabel('Search reviews').fill('does not match');
  await expect(page.getByRole('heading', { name: 'No matching reviews' })).toBeVisible();
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await expect(page.getByRole('article')).toHaveCount(1);

  await page.getByRole('button', { name: 'Share Profile' }).click();
  await expect(page.getByRole('dialog', { name: 'Share reviewer profile' })).toBeVisible();
  await expect(page.getByLabel('Profile link')).toHaveValue(new RegExp('/reviewer/demo-jamie-r$'));
  await page.getByRole('button', { name: 'Close share dialog' }).click();
  await page.getByRole('button', { name: 'Report Profile' }).click();
  await page.getByLabel('Reason').selectOption('privacy');
  await page.getByRole('button', { name: 'Prepare report' }).click();
  await expect(page.getByRole('dialog', { name: 'Report prepared' })).toContainText('has not been sent');
  expect(posts).toEqual([]);
});

test('reviewer routes resolve only the explicit sample IDs', async ({ page }) => {
  await page.goto(`${base}/reviewer/demo-priya-s`);
  await expect(page.getByRole('heading', { name: 'Priya S.' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Home & Living' })).toBeVisible();

  await page.goto(`${base}/reviewer/unknown-person`);
  await expect(page.getByRole('heading', { name: 'Sample profile not found' })).toBeVisible();
});

for (const width of [320, 390, 768, 1024, 1440]) {
  test(`public reviewer profile fits ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto(`${base}/reviewer/demo-morgan-t`);
    await expect(page.getByRole('heading', { name: 'Morgan T.' })).toBeVisible();
    expect(await page.locator('body').evaluate(element => element.scrollWidth <= window.innerWidth)).toBe(true);
  });
}
