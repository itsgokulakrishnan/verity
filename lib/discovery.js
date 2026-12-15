const industryAliases = [
  { category: 'Home & Living', pattern: /\b(interior design(?:ers?)?|home decor|furniture|home & living)\b/i },
  { category: 'Shopping & Fashion', pattern: /\b(e-?commerce|online shopping|fashion|shopping|retail)\b/i },
  { category: 'Travel & Hospitality', pattern: /\b(travel agencies|travel agency|travel agents?|travel|hospitality|hotels?)\b/i },
  { category: 'Financial Services', pattern: /\b(financial services|finance|banking|banks?)\b/i },
  { category: 'Electronics & Technology', pattern: /\b(electronics|technology|tech companies|audio)\b/i },
  { category: 'Food & Restaurants', pattern: /\b(food|restaurants?|coffee|roasters?)\b/i },
  { category: 'Education', pattern: /\b(education|schools?|universities)\b/i },
  { category: 'Health & Wellness', pattern: /\b(health|wellness|clinics?)\b/i },
  { category: 'Automotive', pattern: /\b(automotive|cars?|car dealerships)\b/i },
  { category: 'Professional Services', pattern: /\b(professional services|consultants?)\b/i }
];

export function parseDiscoveryQuery(query = '') {
  const normalized = query.normalize('NFKD').replace(/\p{Diacritic}/gu, '').trim();
  const trusted = /\b(trusted|trustworthy|reliable)\b/i.test(normalized);
  const highlyRated = /\b(best|top(?:[- ]rated)?|highest[- ]rated)\b/i.test(normalized);
  const locationMatch = normalized.match(/\b(?:in|near|around)\s+([\p{L}\p{N}][\p{L}\p{N} .,'-]*)$/iu);
  const location = locationMatch?.[1].trim().replace(/[.,]+$/, '') || '';
  const industry = industryAliases.find(({ pattern }) => pattern.test(normalized));
  let keywords = normalized
    .replace(/\b(?:in|near|around)\s+[\p{L}\p{N}][\p{L}\p{N} .,'-]*$/iu, ' ')
    .replace(/\b(?:most\s+trusted|top[- ]rated|highest[- ]rated|best|top|trusted|trustworthy|reliable|rated)\b/gi, ' ');

  if (industry) keywords = keywords.replace(new RegExp(industry.pattern.source, 'gi'), ' ');

  keywords = keywords
    .replace(/\b(?:companies?|businesses?|firms?|agencies|agency|services?|in|near|around|for|and|of|the|most)\b/gi, ' ')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
    .replace(/\s+/g, ' ');

  const locations = location
    ? [/^bangalore$/i.test(location) ? 'Bengaluru' : location]
    : [];
  if (/^bengaluru$/i.test(location)) locations.push('Bangalore');

  return {
    category: industry?.category || '',
    keywords,
    location,
    locations,
    sort: trusted ? 'trusted' : highlyRated ? 'highest' : 'relevance'
  };
}
