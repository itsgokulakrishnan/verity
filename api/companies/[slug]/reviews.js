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
      WHERE r.company_slug = ${request.query.slug}
        AND c.is_sample = FALSE AND c.listing_status = 'published'
        AND r.moderation_status = 'published'
      ORDER BY r.created_at DESC
    `;
    const mediaTable = await sql`SELECT to_regclass('public.platform_public_review_media')::text AS table_name`;
    if (!mediaTable[0]?.table_name || !reviews.length) return response.status(200).json(reviews);
    const media = await sql`
      SELECT media.consumer_review_id, media.public_url, media.media_type, media.content_type
      FROM platform_public_review_media media
      JOIN reviews r ON r.id = media.consumer_review_id
      WHERE media.status = 'published' AND media.scan_status = 'clean'
        AND r.company_slug = ${request.query.slug}
        AND r.moderation_status = 'published'
      ORDER BY media.created_at
    `;
    const byReview = new Map();
    for (const item of media) {
      const key = String(item.consumer_review_id);
      byReview.set(key, [...(byReview.get(key) || []), {
        url: item.public_url,
        mediaType: item.media_type,
        contentType: item.content_type,
      }]);
    }
    return response.status(200).json(reviews.map(review => ({
      ...review,
      media: byReview.get(String(review.id)) || [],
    })));
  } catch (error) {
    return response.status(500).json({ error: 'Unable to load reviews.', detail: error.message });
  }
}
