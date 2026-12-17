export async function getCompanies() {
  const response = await fetch('/api/companies');
  if (!response.ok) throw new Error('Unable to load companies.');
  return response.json();
}

export async function searchCompanies(options = {}) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(options)) {
    if (value !== undefined && value !== null && value !== '') query.set(key, String(value));
  }
  const response = await fetch(`/api/search?${query}`);
  if (!response.headers.get('content-type')?.includes('application/json')) {
    throw new Error('The business directory API returned an unexpected response.');
  }
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'Unable to search companies.');
  return result;
}

export async function getCompany(slug) {
  const response = await fetch(`/api/companies/${encodeURIComponent(slug)}`);
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'Unable to load the company.');
  return result;
}

export async function getCompanyReviews(slug) {
  const response = await fetch(`/api/companies/${encodeURIComponent(slug)}/reviews`);
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'Unable to load company reviews.');
  return result;
}

export async function getRecentReviews(limit = 8) {
  const response = await fetch(`/api/reviews?limit=${encodeURIComponent(limit)}`);
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'Unable to load recent reviews.');
  return result;
}

export async function getPostgresHealth() {
  const response = await fetch('/api/health');
  if (!response.ok) throw new Error('Database health check failed.');
  return response.json();
}

export async function publishReview(review) {
  const response = await fetch('/api/reviews', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(review)
  });
  if (!response.ok) {
    const result = await response.json().catch(() => ({}));
    throw new Error(result.error || 'Unable to publish the review.');
  }
  return response.json();
}
