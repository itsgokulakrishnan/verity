import { getDatabase, initializeDatabase } from '../lib/db.js';

export default async function handler(request, response) {
  if (request.method === 'GET') {
    try {
      await initializeDatabase();
      const sql = getDatabase();
      const requestedLimit = Number(request.query.limit);
      const limit = Number.isFinite(requestedLimit) ? Math.min(50, Math.max(1, Math.floor(requestedLimit))) : 8;
      const reviews = await sql`
        SELECT r.id, r.reviewer_name, r.rating, r.title, r.body, r.experience_type,
               r.verification_status, r.helpful_count, r.created_at, r.experience_date,
               r.purchase_channel, r.aspect_ratings, r.strengths, r.concerns,
               c.name AS company_name, c.slug AS company_slug, c.mark AS company_mark
        FROM reviews r
        JOIN companies c ON c.slug = r.company_slug
        WHERE c.is_sample = FALSE
        ORDER BY r.created_at DESC
        LIMIT ${limit}
      `;
      return response.status(200).json(reviews);
    } catch (error) {
      return response.status(500).json({ error: 'Unable to load recent reviews.', detail: error.message });
    }
  }
  if (request.method !== 'POST') return response.status(405).json({ error: 'Method not allowed.' });
  const body = request.body || {};
  const companySlug = typeof body.companySlug === 'string' ? body.companySlug.trim() : '';
  const rating = body.rating;
  const experienceType = typeof body.experienceType === 'string' && body.experienceType ? body.experienceType : 'Purchase';
  const reviewerName = typeof body.reviewerName === 'string' && body.reviewerName.trim()
    ? body.reviewerName.trim()
    : 'Anonymous reviewer';
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const detail = typeof body.body === 'string' ? body.body.trim() : typeof body.reviewBody === 'string' ? body.reviewBody.trim() : '';
  const experienceDate = typeof body.experienceDate === 'string' && body.experienceDate ? body.experienceDate : null;
  const purchaseChannel = typeof body.purchaseChannel === 'string' && body.purchaseChannel ? body.purchaseChannel : null;
  const strengths = typeof body.strengths === 'string' ? body.strengths.trim() : '';
  const concerns = typeof body.concerns === 'string' ? body.concerns.trim() : '';
  const submittedAspects = body.aspectRatings && typeof body.aspectRatings === 'object' && !Array.isArray(body.aspectRatings)
    ? body.aspectRatings
    : {};
  const aspectRatings = {};
  for (const key of ['quality', 'value', 'delivery', 'support', 'refund']) {
    const value = submittedAspects[key];
    if (value === null || value === undefined) continue;
    if (!Number.isInteger(value) || value < 1 || value > 5) {
      return response.status(400).json({ error: `The ${key} rating must be between 1 and 5.` });
    }
    aspectRatings[key] = value;
  }
  const validDate = !experienceDate || (/^\d{4}-\d{2}-\d{2}$/.test(experienceDate)
    && !Number.isNaN(Date.parse(`${experienceDate}T00:00:00Z`))
    && new Date(`${experienceDate}T00:00:00Z`).toISOString().slice(0, 10) === experienceDate);
  if (!companySlug || !Number.isInteger(rating) || rating < 1 || rating > 5 || !title || !detail) {
    return response.status(400).json({ error: 'Company, rating, title, and review details are required.' });
  }
  if (title.length > 100 || detail.length > 2000 || reviewerName.length > 80
      || strengths.length > 500 || concerns.length > 500 || experienceType.length > 40) {
    return response.status(400).json({ error: 'One or more review fields exceed the allowed length.' });
  }
  if (!validDate) return response.status(400).json({ error: 'Enter a valid experience date.' });
  if (purchaseChannel && !['online', 'offline'].includes(purchaseChannel)) {
    return response.status(400).json({ error: 'Purchase channel must be online or offline.' });
  }
  try {
    await initializeDatabase();
    const sql = getDatabase();
    const companies = await sql`SELECT slug FROM companies WHERE slug = ${companySlug} AND is_sample = FALSE`;
    if (!companies.length) return response.status(404).json({ error: 'Company not found.' });
    const reviews = await sql`
      INSERT INTO reviews (
        company_slug, reviewer_name, rating, title, body, experience_type, verification_status,
        experience_date, purchase_channel, aspect_ratings, strengths, concerns
      )
      VALUES (
        ${companySlug}, ${reviewerName}, ${rating}, ${title}, ${detail}, ${experienceType}, 'unverified',
        ${experienceDate}, ${purchaseChannel}, ${JSON.stringify(aspectRatings)}::jsonb, ${strengths}, ${concerns}
      )
      RETURNING id, company_slug, rating, title, created_at
    `;
    return response.status(201).json(reviews[0]);
  } catch (error) {
    return response.status(500).json({ error: 'Unable to publish the review.', detail: error.message });
  }
}
