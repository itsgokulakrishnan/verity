import { getDatabase, initializeDatabase, syncBusinessWorkspacesToCompanies } from '../lib/db.js';
import { parseDiscoveryQuery } from '../lib/discovery.js';

function valueOf(value) {
  return Array.isArray(value) ? value[0] || '' : value || '';
}

function booleanValue(value) {
  return value === 'true';
}

export default async function handler(request, response) {
  if (request.method !== 'GET') return response.status(405).json({ error: 'Method not allowed.' });

  try {
    await initializeDatabase();
    await syncBusinessWorkspacesToCompanies();
    const sql = getDatabase();
    const query = valueOf(request.query.q).trim();
    const scope = valueOf(request.query.scope).toLowerCase();
    const intent = parseDiscoveryQuery(query);
    const requestedCategory = valueOf(request.query.category);
    const requestedLocation = valueOf(request.query.location);
    const category = requestedCategory === 'all' ? '' : requestedCategory || intent.category;
    const location = requestedLocation === 'all' ? '' : requestedLocation || intent.location;
    const locations = location ? (/^bangalore$/i.test(location) ? [location, 'Bengaluru'] : /^bengaluru$/i.test(location) ? [location, 'Bangalore'] : [location]) : [];
    const locationPattern = locations[0] ? `%${locations[0]}%` : '%%';
    const locationAliasPattern = locations[1] ? `%${locations[1]}%` : locationPattern;
    const keywords = scope === 'businesses'
      ? query
      : scope === 'categories' && !intent.category ? query : intent.keywords;
    const searchPattern = `%${keywords}%`;
    const minimumRating = Number(valueOf(request.query.minRating));
    const minimumReviews = Number(valueOf(request.query.minReviews));
    const minRating = Number.isFinite(minimumRating) ? Math.min(5, Math.max(0, minimumRating)) : 0;
    const minReviews = Number.isFinite(minimumReviews) ? Math.max(0, Math.floor(minimumReviews)) : 0;
    const verifiedOnly = booleanValue(valueOf(request.query.verifiedOnly));
    const claimedOnly = booleanValue(valueOf(request.query.claimedOnly));
    const requestedSort = valueOf(request.query.sort);
    const sort = ['relevance', 'highest', 'most', 'trusted'].includes(requestedSort) ? requestedSort : intent.sort;
    const requestedLimit = Number(valueOf(request.query.limit));
    const limit = Number.isFinite(requestedLimit) ? Math.min(100, Math.max(1, Math.floor(requestedLimit))) : 50;

    const companies = await sql`
      SELECT c.name, c.slug, c.domain, c.category, c.location, c.city, c.rating, c.review_count,
             c.claimed,
             (c.verified AND (c.verification_expires_at IS NULL OR c.verification_expires_at > NOW())) AS verified,
             c.mark, c.description,
             COALESCE(verified.verified_review_count, 0) AS verified_review_count,
             COUNT(*) OVER () AS total_count
      FROM companies c
      LEFT JOIN (
        SELECT company_slug,
               COUNT(*) FILTER (WHERE verification_status = 'verified') AS verified_review_count
        FROM reviews
        WHERE moderation_status = 'published'
        GROUP BY company_slug
      ) verified ON verified.company_slug = c.slug
      WHERE c.is_sample = FALSE
        AND c.listing_status = 'published'
        AND (${category} = '' OR LOWER(c.category) = LOWER(${category}))
        AND (${location} = '' OR c.location ILIKE ${locationPattern} OR c.city ILIKE ${locationPattern}
             OR c.location ILIKE ${locationAliasPattern} OR c.city ILIKE ${locationAliasPattern})
        AND (${keywords} = '' OR c.name ILIKE ${searchPattern} OR c.domain ILIKE ${searchPattern}
             OR c.category ILIKE ${searchPattern} OR c.location ILIKE ${searchPattern}
             OR c.city ILIKE ${searchPattern} OR c.description ILIKE ${searchPattern}
             OR (${scope} = 'reviews' AND EXISTS (
               SELECT 1 FROM reviews matching
               WHERE matching.company_slug = c.slug
                 AND matching.moderation_status = 'published'
                 AND (matching.title ILIKE ${searchPattern} OR matching.body ILIKE ${searchPattern})
             )))
        AND c.rating >= ${minRating}
        AND c.review_count >= ${minReviews}
        AND (NOT ${verifiedOnly} OR COALESCE(verified.verified_review_count, 0) > 0)
        AND (NOT ${claimedOnly} OR c.claimed = TRUE)
      ORDER BY
        CASE WHEN ${sort} = 'trusted' THEN COALESCE(verified.verified_review_count, 0) END DESC,
        CASE WHEN ${sort} = 'highest' THEN c.rating END DESC,
        CASE WHEN ${sort} = 'most' THEN c.review_count END DESC,
        CASE WHEN ${sort} = 'relevance' AND ${keywords} <> '' AND c.name ILIKE ${searchPattern} THEN 0 ELSE 1 END,
        c.rating DESC,
        c.review_count DESC
      LIMIT ${limit}
    `;
    const categories = await sql`
      SELECT category, COUNT(*) AS company_count
      FROM companies
      WHERE is_sample = FALSE AND listing_status = 'published'
      GROUP BY category
      ORDER BY company_count DESC, category ASC
    `;
    const categorySuggestions = categories.filter(({ category: name }) => (
      !query || name.toLowerCase().includes(query.toLowerCase()) || name === intent.category
    )).slice(0, 6);
    const locationsResult = await sql`
      SELECT location AS name FROM companies WHERE is_sample = FALSE AND listing_status = 'published'
      UNION
      SELECT city AS name FROM companies WHERE is_sample = FALSE AND listing_status = 'published'
      ORDER BY name ASC
    `;
    const matchingLocations = intent.location
      ? [intent.location.toLowerCase(), /^bangalore$/i.test(intent.location) ? 'bengaluru' : /^bengaluru$/i.test(intent.location) ? 'bangalore' : '']
      : [query.toLowerCase()];
    const locationSuggestions = locationsResult
      .map(item => item.name)
      .filter(name => matchingLocations.some(match => match && name.toLowerCase().includes(match)))
      .slice(0, 5);

    return response.status(200).json({
      companies,
      categories: categories.map(item => ({ category: item.category, company_count: Number(item.company_count) })),
      categorySuggestions: categorySuggestions.map(item => ({ category: item.category, company_count: Number(item.company_count) })),
      locations: locationsResult.map(item => item.name),
      locationSuggestions,
      intent: { ...intent, sort, category, location }
    });
  } catch (error) {
    return response.status(500).json({ error: 'Unable to search companies.', detail: error.message });
  }
}
