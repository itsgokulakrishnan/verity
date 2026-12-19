import { getDatabase, initializeDatabase } from '../lib/db.js';

function normalizeDomain(value) {
  if (!value) return '';
  try {
    const candidate = /^[a-z][a-z\d+.-]*:\/\//i.test(value) ? value : `https://${value}`;
    const url = new URL(candidate);
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) return null;
    const hostname = url.hostname.toLowerCase().replace(/^www\./, '');
    return hostname.includes('.') && hostname.length <= 253 ? hostname : null;
  } catch {
    return null;
  }
}

function validEmail(value) {
  return value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export default async function handler(request, response) {
  if (request.method !== 'POST') return response.status(405).json({ error: 'Method not allowed.' });

  const origin = request.headers?.origin;
  const host = request.headers?.host;
  if (origin && host) {
    try {
      if (new URL(origin).host.toLowerCase() !== host.toLowerCase()) {
        return response.status(403).json({ error: 'Cross-origin request rejected.' });
      }
    } catch {
      return response.status(403).json({ error: 'Invalid request origin.' });
    }
  }

  const body = request.body && typeof request.body === 'object' && !Array.isArray(request.body)
    ? request.body
    : {};
  if (typeof body.companyFax === 'string' && body.companyFax.trim()) {
    return response.status(400).json({ error: 'The listing request could not be accepted.' });
  }

  const businessName = typeof body.businessName === 'string' ? body.businessName.trim() : '';
  const website = typeof body.website === 'string' ? body.website.trim() : '';
  const category = typeof body.category === 'string' ? body.category.trim() : '';
  const location = typeof body.location === 'string' ? body.location.trim() : '';
  const contactEmail = typeof body.contactEmail === 'string' ? body.contactEmail.trim().toLowerCase() : '';
  const requesterName = typeof body.requesterName === 'string' ? body.requesterName.trim() : '';
  const requestDetails = typeof body.requestDetails === 'string' ? body.requestDetails.trim() : '';
  const normalizedDomain = normalizeDomain(website);

  if (businessName.length < 2 || businessName.length > 160
      || website.length > 500 || (website && normalizedDomain === null)
      || category.length > 160 || location.length > 200
      || !validEmail(contactEmail) || requesterName.length > 160 || requestDetails.length > 2000) {
    return response.status(400).json({ error: 'Check the business name, website, contact email, and field lengths.' });
  }

  try {
    await initializeDatabase();
    const sql = getDatabase();
    const duplicate = normalizedDomain
      ? await sql`
        SELECT id FROM companies
        WHERE is_sample = FALSE
          AND listing_status <> 'merged'
          AND (
            lower(regexp_replace(domain, '^www\\.', '')) = ${normalizedDomain}
            OR lower(name) = lower(${businessName})
          )
        ORDER BY id
        LIMIT 1
      `
      : await sql`
        SELECT id FROM companies
        WHERE is_sample = FALSE
          AND listing_status <> 'merged'
          AND lower(name) = lower(${businessName})
        ORDER BY id
        LIMIT 1
      `;
    const result = await sql`
      INSERT INTO company_listing_requests (
        business_name, website, normalized_domain, category, location,
        contact_email, requester_name, request_details, possible_duplicate_company_id
      )
      VALUES (
        ${businessName}, ${website}, ${normalizedDomain || ''}, ${category}, ${location},
        ${contactEmail}, ${requesterName}, ${requestDetails},
        ${duplicate[0]?.id ?? null}
      )
      RETURNING id, status, created_at
    `;
    return response.status(201).json({
      request: {
        id: result[0].id,
        status: result[0].status,
        createdAt: result[0].created_at,
      },
    });
  } catch (error) {
    if (error.code === '23505') {
      return response.status(409).json({
        error: 'A request for this website is already awaiting review.',
      });
    }
    console.error('Business listing request failed:', error.code || error.message);
    return response.status(503).json({ error: 'The listing request could not be saved.' });
  }
}
