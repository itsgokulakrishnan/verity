import { getDatabase, initializeDatabase } from '../lib/db.js';

export default async function handler(_request, response) {
  try {
    await initializeDatabase();
    const sql = getDatabase();
    const result = await sql`SELECT 1 AS ok, NOW() AS database_time`;
    return response.status(200).json({ status: 'ok', postgres: true, databaseTime: result[0].database_time });
  } catch (error) {
    return response.status(503).json({ status: 'error', postgres: false, error: error.message });
  }
}
