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
               r.verification_status, r.helpful_count, r.created_at,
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
  const { companySlug, reviewerName = 'Anonymous reviewer', rating, title, reviewBody, experienceType = 'Purchase' } = body;
  const detail = body.body || reviewBody;
  if (!companySlug || !Number.isInteger(rating) || rating < 1 || rating > 5 || !title?.trim() || !detail?.trim()) {
    return response.status(400).json({ error: 'Company, rating, title, and review details are required.' });
  }
  try {
    await initializeDatabase();
    const sql = getDatabase();
    const companies = await sql`SELECT slug FROM companies WHERE slug = ${companySlug} AND is_sample = FALSE`;
    if (!companies.length) return response.status(404).json({ error: 'Company not found.' });
    const reviews = await sql`
      INSERT INTO reviews (company_slug, reviewer_name, rating, title, body, experience_type, verification_status)
      VALUES (${companySlug}, ${reviewerName}, ${rating}, ${title.trim()}, ${detail.trim()}, ${experienceType}, 'unverified')
      RETURNING id, company_slug, rating, title, created_at
    `;
    return response.status(201).json(reviews[0]);
  } catch (error) {
    return response.status(500).json({ error: 'Unable to publish the review.', detail: error.message });
  }
}
