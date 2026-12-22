import { categoryNodes, businessMemberships } from '../categories/data';
import { directory, type DiscoveryBusiness } from './data';

const ignoredTerms = new Set([
  'a', 'an', 'and', 'are', 'best', 'business', 'businesses', 'company', 'companies',
  'for', 'in', 'india', 'most', 'of', 'rated', 'the', 'top', 'trusted', 'with'
]);

function normalizedText(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('en-IN')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9.]+/g, ' ')
    .trim();
}

function canonicalTerm(term: string) {
  if (term === 'bangalore') return 'bengaluru';
  if (term === 'designer' || term === 'designers') return 'design';
  if (term === 'agencies' || term === 'agency') return '';
  return term.endsWith('s') && term.length > 4 ? term.slice(0, -1) : term;
}

export function searchTerms(query: string) {
  let value = query.trim();
  if (/^(https?:\/\/|www\.)/i.test(value)) {
    try {
      value = new URL(value.startsWith('www.') ? `https://${value}` : value).hostname;
    } catch {
      value = value.replace(/^https?:\/\//i, '');
    }
  }
  value = value
    .replace(/\be[-\s]?commerce\b/gi, 'online shopping')
    .replace(/\binterior designers?\b/gi, 'interior design');

  return [...new Set(normalizedText(value)
    .split(/\s+/)
    .filter(term => !ignoredTerms.has(term))
    .map(canonicalTerm)
    .filter(Boolean))];
}

export function isInvalidWebsiteQuery(query: string) {
  const value = query.trim();
  if (!/^(https?:\/\/|www\.)/i.test(value)) return false;
  try {
    const url = new URL(value.startsWith('www.') ? `https://${value}` : value);
    return !url.hostname.includes('.') || !url.hostname.split('.').at(-1);
  } catch {
    return true;
  }
}

function businessSearchText(business: DiscoveryBusiness) {
  const membershipNames = (businessMemberships[business.id] || [])
    .flatMap(id => categoryNodes.filter(node => node.id === id || node.id === id.split('/')[0]))
    .map(node => node.name);
  const locationAliases = business.location?.toLowerCase() === 'bengaluru' ? 'Bangalore Bengaluru' : '';

  return normalizedText([
    business.name,
    business.category,
    business.domain,
    business.location,
    locationAliases,
    'India',
    business.strength,
    business.concern,
    ...membershipNames
  ].filter(Boolean).join(' '));
}

function matchesTerms(text: string, terms: string[]) {
  return terms.every(term => containsTerm(text, term));
}

function containsTerm(text: string, term: string) {
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(^|[^a-z0-9])${escaped}(?=$|[^a-z0-9])`).test(text);
}

function relevance(business: DiscoveryBusiness, terms: string[]) {
  if (!terms.length) return 0;
  const name = normalizedText(business.name);
  const category = normalizedText(`${business.category} ${businessSearchText(business)}`);
  const joined = terms.join(' ');
  if (name === joined) return 5;
  if (name.startsWith(joined)) return 4;
  if (name.includes(joined)) return 3;
  if (terms.every(term => containsTerm(name, term))) return 2;
  if (terms.every(term => containsTerm(category, term))) return 1;
  return 0;
}

export interface BusinessSearchFilters {
  q: string;
  category: string;
  location: string;
  rating: string;
  reviews: string;
  evidence: string;
  sort: string;
}

export function searchBusinesses(filters: BusinessSearchFilters, source: DiscoveryBusiness[] = directory) {
  const terms = searchTerms(filters.q);
  const matches = source.filter(business => {
    const text = businessSearchText(business);
    const evidencePercent = business.evidence.total
      ? business.evidence.count / business.evidence.total * 100
      : 0;
    const categories = [business.category, ...(businessMemberships[business.id] || [])
      .map(id => categoryNodes.find(node => node.id === id)?.name || '')];

    return matchesTerms(text, terms)
      && (!filters.category || categories.includes(filters.category))
      && (!filters.location || business.location === filters.location)
      && (!Number(filters.rating) || (business.rating.score ?? -1) >= Number(filters.rating))
      && business.rating.count >= Number(filters.reviews)
      && (!Number(filters.evidence) || (business.evidence.total > 0 && evidencePercent >= Number(filters.evidence)));
  });

  return matches.sort((a, b) => {
    const byRelevance = relevance(b, terms) - relevance(a, terms);
    const byRating = (b.rating.score ?? -1) - (a.rating.score ?? -1);
    const byReviews = b.rating.count - a.rating.count;
    const byRecency = (b.lastReviewed || '').localeCompare(a.lastReviewed || '');
    const primary = filters.sort === 'highest' ? byRating
      : filters.sort === 'most' ? byReviews
        : filters.sort === 'recent' ? byRecency
          : byRelevance;
    return primary || byRating || byReviews || a.name.localeCompare(b.name);
  });
}

export function matchingCategories(query: string) {
  const terms = searchTerms(query).filter(term => term !== 'bengaluru');
  if (!terms.length) return [];
  return categoryNodes
    .filter(node => matchesTerms(normalizedText(node.name), terms))
    .map(node => ({
      ...node,
      businessCount: directory.filter(business => (businessMemberships[business.id] || [])
        .some(id => id === node.id || id.startsWith(`${node.id}/`))).length
    }))
    .sort((a, b) => b.businessCount - a.businessCount || a.name.localeCompare(b.name));
}

export function searchSuggestions(query: string) {
  const terms = searchTerms(query);
  if (!terms.length) {
    const categories = categoryNodes.filter(node => !node.parentId && node.popular).map(node => ({
      ...node,
      businessCount: directory.filter(business => (businessMemberships[business.id] || [])
        .some(id => id.startsWith(`${node.id}/`))).length
    })).filter(category => category.businessCount > 0).slice(0, 4);
    return { businesses: directory.slice(0, 4), categories };
  }
  const businesses = directory
    .filter(business => matchesTerms(businessSearchText(business), terms))
    .slice(0, 4);
  const categories = matchingCategories(query).slice(0, 4);
  return { businesses, categories };
}

const recentSearchKey = 'verity:search:recent';

export function getRecentSearches() {
  try {
    const value = localStorage.getItem(recentSearchKey);
    const searches: unknown = value ? JSON.parse(value) : [];
    return Array.isArray(searches)
      ? searches.filter((item): item is string => typeof item === 'string').slice(0, 5)
      : [];
  } catch {
    return [];
  }
}

export function rememberSearch(query: string) {
  const value = query.trim();
  if (!value) return getRecentSearches();
  const searches = [value, ...getRecentSearches().filter(item => item.toLowerCase() !== value.toLowerCase())].slice(0, 5);
  try {
    localStorage.setItem(recentSearchKey, JSON.stringify(searches));
  } catch {
    return searches;
  }
  return searches;
}
