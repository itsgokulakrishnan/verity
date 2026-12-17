import { expect, test } from '@playwright/test';

const base = 'http://127.0.0.1:5174';

test('Help Centre search supports keyboard autocomplete and shows the reserved article route honestly', async ({ page }) => {
  await page.goto(`${base}/help`);
  await expect(page.getByRole('heading', { level: 1, name: 'How can we help you?' })).toBeVisible();

  const search = page.getByRole('combobox', { name: 'Search Help Centre' });
  await search.fill('invoice');
  await expect(page.getByRole('option', { name: /receipt or order information public/ })).toBeVisible();
  await search.press('ArrowDown');
  await search.press('Enter');

  await expect(page).toHaveURL(`${base}/help/articles/purchase-evidence-privacy`);
  await expect(page.getByRole('heading', { level: 1, name: 'This help article is being prepared.' })).toBeVisible();
  await expect(page.getByText('the guide is not published in this preview')).toBeVisible();
});

test('Help Centre filters articles by category and expands current-state FAQs', async ({ page }) => {
  await page.goto(`${base}/help`);
  await page.getByRole('button', { name: /Purchase & Evidence Verification/ }).click();
  await expect(page.getByRole('heading', { level: 2, name: 'Purchase & Evidence Verification' })).toBeVisible();
  await expect(page.getByRole('link', { name: /What does “verified purchase” mean/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /Is my receipt or order information public/ })).toBeVisible();

  const faq = page.getByText('Does a verified-purchase label mean a review is accurate?');
  await faq.click();
  await expect(page.getByText('It cannot verify every opinion or factual claim.')).toBeVisible();
});

test('Help Centre shows no-result and contact states without claiming to send anything', async ({ page }) => {
  await page.goto(`${base}/help`);
  const search = page.getByRole('combobox', { name: 'Search Help Centre' });
  await search.fill('no matching topic xyz');
  await search.press('Enter');
  await expect(page.getByText(/No help articles found for/)).toBeVisible();

  await page.getByRole('button', { name: 'Contact Support' }).click();
  await expect(page).toHaveURL(`${base}/contact`);
  await expect(page.getByRole('heading', { level: 1, name: 'Support contact is not connected yet.' })).toBeVisible();
  await expect(page.getByText('No support message has been sent.')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Visit Trust Centre' })).toHaveAttribute('href', '/trust');
});

test('Help Centre report action points to the Trust Centre explanation', async ({ page }) => {
  await page.goto(`${base}/help`);
  await expect(page.getByRole('link', { name: /Report a Concern/ })).toHaveAttribute('href', '/trust#reporting');
});

for (const width of [320, 375, 768, 1440]) {
  test(`Help Centre fits ${width}px without horizontal overflow`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(`${base}/help`);
    await expect(page.getByRole('heading', { level: 1, name: 'How can we help you?' })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(errors).toEqual([]);
  });
}
