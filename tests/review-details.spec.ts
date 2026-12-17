import { expect, test, type Page } from '@playwright/test';

const base = 'http://127.0.0.1:5174';
const slug = 'northwind-studio';

const company = {
  slug,
  name: 'Northwind Studio',
  domain: 'northwind.example',
  category: 'Home & Living',
  city: 'Pune',
  mark: 'NS',
  rating: 4.2,
  review_count: 34,
  claimed: true,
  description: 'A local home and living business.'
};

const review = {
  id: 17,
  reviewer_name: 'Riya Sharma',
  rating: 4,
  title: 'Delivery that matched expectations',
  body: 'The item matched the description.\n\nSupport answered my question clearly.',
  experience_type: 'Product',
  verification_status: 'verified',
  helpful_count: 2,
  created_at: '2026-12-12T10:00:00.000Z',
  experience_date: '2026-12-10',
  purchase_channel: 'online',
  aspect_ratings: { quality: 5, value: 4, delivery: 4, support: 5, refund: null },
  strengths: ['Clear product information'],
  concerns: ['Delivery updates could be faster']
};

const relatedReview = {
  ...review,
  id: 18,
  reviewer_name: 'Asha Rao',
  rating: 3,
  title: 'A mixed first experience',
  body: 'The product was useful.'
};

async function mockReviewApi(page: Page, reviews = [review, relatedReview]) {
  await page.route(`**/api/companies/${slug}`, route => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify(company)
  }));
  await page.route(`**/api/companies/${slug}/reviews`, route => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify(reviews)
  }));
}

test('business profile review opens its detail page with evidence and unavailable data clearly explained', async ({ page }) => {
  await mockReviewApi(page);
  await page.addInitScript(() => Object.defineProperty(navigator, 'share', { configurable: true, value: undefined }));
  const posts: string[] = [];
  page.on('request', request => {
    if (request.method() === 'POST') posts.push(request.url());
  });

  await page.goto(`${base}/company/${slug}`);
  await page.getByRole('link', { name: 'Delivery that matched expectations' }).click();

  await expect(page).toHaveURL(new RegExp(`/company/${slug}/reviews/17$`));
  await expect(page.getByRole('heading', { name: review.title })).toBeVisible();
  await expect(page.getByText('Riya Sharma')).toBeVisible();
  await expect(page.getByText('10 December 2026')).toBeVisible();
  await expect(page.getByText('Purchase verification supports a customer relationship.')).toBeVisible();
  await expect(page.getByText('No customer photos or videos are attached to this review.')).toBeVisible();
  await expect(page.getByText('No follow-up experiences or rating changes are available for this review.')).toBeVisible();
  await expect(page.getByText('No official business response is recorded for this review.')).toBeVisible();
  await expect(page.getByText('Reviewer profiles and public contribution histories are not available in this preview.')).toBeVisible();
  await expect(page.getByRole('link', { name: 'View Business Profile' })).toHaveAttribute('href', `/company/${slug}`);

  const helpful = page.getByRole('button', { name: 'Helpful (2)' });
  await helpful.click();
  await expect(page.getByRole('button', { name: 'Helpful (3)' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Helpful (3)' }).click();
  await expect(page.getByRole('button', { name: 'Helpful (2)' })).toHaveAttribute('aria-pressed', 'false');
  await page.getByRole('button', { name: 'Share' }).click();
  await expect(page.getByRole('dialog', { name: 'Share this review' })).toBeVisible();
  await expect(page.getByLabel('Review link')).toHaveValue(new RegExp(`/company/${slug}/reviews/17$`));
  await page.getByRole('button', { name: 'Close' }).click();

  await page.getByRole('button', { name: 'Report' }).click();
  await page.getByLabel('Reason').selectOption('personal-information');
  await page.getByRole('button', { name: 'Prepare report' }).click();
  await expect(page.getByRole('dialog', { name: 'Report prepared' })).toContainText('has not been sent');
  expect(posts).toEqual([]);
});

test('only explicitly public media is displayed and the gallery navigation works', async ({ page }) => {
  await mockReviewApi(page, [{
    ...review,
    public_media: [
      { url: 'https://media.example/photo.jpg', type: 'image', alt: 'Customer photo', visibility: 'public' },
      { url: 'https://media.example/clip.mp4', type: 'video', alt: 'Customer video', visibility: 'public' }
    ],
    media: [{ url: 'https://private.example/receipt.pdf', type: 'image', visibility: 'private' }]
  }]);

  await page.goto(`${base}/company/${slug}/reviews/17`);
  await expect(page.getByRole('img', { name: 'Customer photo' })).toBeVisible();
  await expect(page.getByText('1 of 2 customer-shared items')).toBeVisible();
  await expect(page.getByText('receipt.pdf')).toHaveCount(0);
  await page.getByRole('button', { name: 'Open customer photo' }).click();
  await expect(page.getByRole('dialog', { name: 'Customer photo viewer' })).toBeVisible();
  await page.getByRole('button', { name: 'Next photo' }).click();
  await expect(page.locator('.review-media-stage video')).toHaveAttribute('src', 'https://media.example/clip.mp4');
});

test('missing review ids show a recoverable not-found state', async ({ page }) => {
  await mockReviewApi(page);
  await page.goto(`${base}/company/${slug}/reviews/missing`);
  await expect(page.getByRole('heading', { name: 'Review not found' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'View business profile' })).toHaveAttribute('href', `/company/${slug}`);
});

test('unverified reviews distinguish missing verification and experience data from poor ratings', async ({ page }) => {
  await mockReviewApi(page, [{
    ...review,
    verification_status: 'unverified',
    experience_date: null,
    purchase_channel: null,
    aspect_ratings: {},
    strengths: null,
    concerns: null
  }]);

  await page.goto(`${base}/company/${slug}/reviews/17`);
  await expect(page.getByText('Customer relationship not verified')).toBeVisible();
  await expect(page.getByText('Not verified').first()).toBeVisible();
  await expect(page.getByText('Not available publicly')).toBeVisible();
  await expect(page.getByText('No category-specific ratings were provided for this review.')).toBeVisible();
  await expect(page.getByText('Not provided').first()).toBeVisible();
  await expect(page.getByText('The item matched the description.')).toBeVisible();
});

for (const width of [320, 390, 768, 1024, 1440]) {
  test(`review details fit ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await mockReviewApi(page);
    await page.goto(`${base}/company/${slug}/reviews/17`);
    await expect(page.getByRole('heading', { name: review.title })).toBeVisible();
    expect(await page.locator('body').evaluate(element => element.scrollWidth <= window.innerWidth)).toBe(true);
  });
}
