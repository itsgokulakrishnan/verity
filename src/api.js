export async function getCompanies() {
  const response = await fetch('/api/companies');
  if (!response.ok) throw new Error('Unable to load companies.');
  return response.json();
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
