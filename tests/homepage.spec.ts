import { test, expect } from '@playwright/test';

const base = 'http://127.0.0.1:5174';

for (const width of [320, 375, 390, 768, 1024, 1440, 1920]) {
  test(`active homepage fits ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    const pageErrors: string[] = [];
    page.on('pageerror', error => pageErrors.push(error.message));

    await page.goto(base);

    await expect(page.getByRole('heading', { level: 1 })).toContainText('See beyond');
    await expect(page.getByRole('heading', { name: 'Explore by category' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Find businesses worth a closer look' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Latest customer experiences' })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    expect(pageErrors).toEqual([]);

    if ([390, 1440].includes(width)) {
      await page.evaluate(() => scrollTo(0, 0));
      await page.screenshot({ path: `/tmp/verity-homepage-${width}.png`, fullPage: true });
    }
  });
}

test('homepage search supports suggestions and submitted searches', async ({ page }) => {
  await page.goto(base);

  const input = page.getByRole('combobox', {
    name: 'Search businesses, products, services, or websites',
  });
  await input.fill('Kaaru');

  await expect(page.getByRole('listbox', { name: 'Search suggestions' })).toBeVisible();
  await expect(page.getByRole('option', { name: /Kaaru Market/ })).toBeVisible();

  await input.press('Enter');
  await expect(page).toHaveURL(/#\/search\?q=Kaaru/);
});

test('homepage business cards show illustrative brand logos', async ({ page }) => {
  await page.goto(base);

  const discovery = page.getByRole('heading', { name: 'Find businesses worth a closer look' }).locator('xpath=../../..');
  for (const business of ['Kaaru Market', 'Loom Lane', 'Mitti & More', 'Gul Studio']) {
    const logo = discovery.getByRole('img', { name: `Illustrative logo for ${business}` });
    await expect(logo).toBeVisible();
    await expect(logo.locator('svg path').first()).toBeVisible();
  }
});

test('homepage collections and website comparison links work', async ({ page }) => {
  await page.goto(base);

  await page.getByRole('button', { name: 'Highly rated' }).click();
  await expect(page.getByRole('button', { name: 'Highly rated' })).toHaveAttribute('aria-pressed', 'true');

  await page.getByRole('button', { name: 'Recently reviewed' }).click();
  await expect(page.getByRole('button', { name: 'Recently reviewed' })).toHaveAttribute('aria-pressed', 'true');

  await page.getByRole('link', { name: /Check a website/i }).last().click();
  await expect(page).toHaveURL(/#\/checker$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('website');
});

test('homepage mobile menu opens, navigates and closes', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(base);

  const menuButton = page.getByRole('button', { name: 'Menu' });
  await menuButton.click();
  await expect(page.getByRole('dialog', { name: 'Menu' })).toBeVisible();

  await page.getByRole('link', { name: 'Browse categories', exact: true }).click();
  await expect(page).toHaveURL(/#\/categories$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Explore categories');
});
