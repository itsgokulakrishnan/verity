import { getDatabase, initializeDatabase } from '../../../../lib/db.js';

export default async function handler(request, response) {
  if (request.method !== 'GET') return response.status(405).json({ error: 'Method not allowed.' });
  try {
    await initializeDatabase();
    const sql = getDatabase();
    const reviews = await sql`
      SELECT id, reviewer_name, rating, title, body, experience_type, verification_status,
             helpful_count, created_at
      FROM reviews
      WHERE company_slug = ${request.query.slug}
      ORDER BY created_at DESC
    `;
    return response.status(200).json(reviews);
  } catch (error) {
    return response.status(500).json({ error: 'Unable to load reviews.', detail: error.message });
  }
}
