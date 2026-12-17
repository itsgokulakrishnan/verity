import { getDatabase, initializeDatabase } from '../../../lib/db.js';

export default async function handler(request, response) {
  if (request.method !== 'GET') return response.status(405).json({ error: 'Method not allowed.' });
  try {
    await initializeDatabase();
    const sql = getDatabase();
    const reviews = await sql`
      SELECT r.id, r.reviewer_name, r.rating, r.title, r.body, r.experience_type,
             r.verification_status, r.helpful_count, r.created_at, r.experience_date,
             r.purchase_channel, r.aspect_ratings, r.strengths, r.concerns
      FROM reviews r
      JOIN companies c ON c.slug = r.company_slug
      WHERE r.company_slug = ${request.query.slug} AND c.is_sample = FALSE
      ORDER BY r.created_at DESC
    `;
    return response.status(200).json(reviews);
  } catch (error) {
    return response.status(500).json({ error: 'Unable to load reviews.', detail: error.message });
  }
}
