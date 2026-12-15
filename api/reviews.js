import { getDatabase, initializeDatabase } from '../lib/db.js';

export default async function handler(request, response) {
  if (request.method !== 'POST') return response.status(405).json({ error: 'Method not allowed.' });
  const body = request.body || {};
  const { companySlug, reviewerName = 'Anonymous reviewer', rating, title, reviewBody, experienceType = 'Purchase', verificationStatus = 'unverified' } = body;
  const detail = body.body || reviewBody;
  if (!companySlug || !Number.isInteger(rating) || rating < 1 || rating > 5 || !title?.trim() || !detail?.trim()) {
    return response.status(400).json({ error: 'Company, rating, title, and review details are required.' });
  }
  try {
    await initializeDatabase();
    const sql = getDatabase();
    const companies = await sql`SELECT slug FROM companies WHERE slug = ${companySlug}`;
    if (!companies.length) return response.status(404).json({ error: 'Company not found.' });
    const reviews = await sql`
      INSERT INTO reviews (company_slug, reviewer_name, rating, title, body, experience_type, verification_status)
      VALUES (${companySlug}, ${reviewerName}, ${rating}, ${title.trim()}, ${detail.trim()}, ${experienceType}, ${verificationStatus})
      RETURNING id, company_slug, rating, title, created_at
    `;
    return response.status(201).json(reviews[0]);
  } catch (error) {
    return response.status(500).json({ error: 'Unable to publish the review.', detail: error.message });
  }
}
