import { expect, test } from '@playwright/test';

const base = 'http://127.0.0.1:5174';

test('shared header routes to implemented pages from the category directory', async ({ page }) => {
  await page.goto(`${base}/categories`);
  await page.getByRole('button', { name: 'Sign In', exact: true }).click();
  await expect(page).toHaveURL(`${base}/login`);
  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();

  await page.goto(`${base}/categories`);
  await page.getByRole('button', { name: 'Compare', exact: true }).click();
  await expect(page).toHaveURL(`${base}/compare`);
  await expect(page.getByRole('heading', { level: 1, name: /compare before you choose/i })).toBeVisible();
});

test('footer links open the implemented How it works and Contact Support routes', async ({ page }) => {
  await page.goto(`${base}/`);
  await page.getByRole('link', { name: 'How it works', exact: true }).click();
  await expect(page).toHaveURL(`${base}/how-it-works`);
  await expect(page.getByRole('heading', { level: 1, name: 'Better information. Better decisions.' })).toBeVisible();

  await page.getByRole('link', { name: 'Contact us', exact: true }).click();
  await expect(page).toHaveURL(`${base}/contact`);
  await expect(page.getByRole('heading', { name: 'Support contact is not connected yet.' })).toBeVisible();
});

test('review guidelines footer link opens the Trust Centre explanation', async ({ page }) => {
  await page.goto(`${base}/`);
  await page.getByRole('link', { name: 'Review guidelines', exact: true }).click();
  await expect(page).toHaveURL(`${base}/trust#moderation`);
  await expect(page.getByRole('heading', { name: 'What happens when someone submits a review?' })).toBeVisible();
});
