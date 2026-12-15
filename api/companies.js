import { getDatabase, initializeDatabase } from '../lib/db.js';

export default async function handler(request, response) {
  if (request.method !== 'GET') return response.status(405).json({ error: 'Method not allowed.' });
  try {
    await initializeDatabase();
    const sql = getDatabase();
    const companies = await sql`
      SELECT c.name, c.slug, c.domain, c.category, c.location, c.city, c.rating, c.review_count,
             c.claimed, c.verified, c.mark, c.description,
             (SELECT COUNT(*) FROM reviews r
              WHERE r.company_slug = c.slug AND r.verification_status = 'verified') AS verified_review_count
      FROM companies c
      WHERE c.is_sample = FALSE
      ORDER BY review_count DESC
    `;
    return response.status(200).json(companies);
  } catch (error) {
    return response.status(500).json({ error: 'Unable to load companies.', detail: error.message });
  }
}
