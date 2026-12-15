import { getDatabase, initializeDatabase } from '../../../lib/db.js';

export default async function handler(request, response) {
  if (request.method !== 'GET') return response.status(405).json({ error: 'Method not allowed.' });
  try {
    await initializeDatabase();
    const sql = getDatabase();
    const companies = await sql`
      SELECT name, slug, domain, category, location, city, rating, review_count,
             claimed, verified, mark, description
      FROM companies
      WHERE slug = ${request.query.slug}
    `;
    if (!companies.length) return response.status(404).json({ error: 'Company not found.' });
    return response.status(200).json(companies[0]);
  } catch (error) {
    return response.status(500).json({ error: 'Unable to load the company.', detail: error.message });
  }
}
