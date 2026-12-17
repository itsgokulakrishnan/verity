import { normaliseWebsite } from '../website/data';

export interface BusinessRequestPrefill {
  name?: string;
  url?: string;
}

export function buildRequestBusinessUrl({ name = '', url = '' }: BusinessRequestPrefill = {}) {
  const params = new URLSearchParams();
  if (name.trim()) params.set('name', name.trim());
  if (url.trim()) {
    const parsed = normaliseWebsite(url);
    params.set('url', 'domain' in parsed ? parsed.domain : url.trim());
  }
  const query = params.toString();
  return `/request-business${query ? `?${query}` : ''}`;
}

export function buildRequestBusinessUrlFromQuery(value: string) {
  const query = value.trim();
  if (!query) return '/request-business';
  const parsed = normaliseWebsite(query);
  return 'domain' in parsed
    ? buildRequestBusinessUrl({ url: parsed.domain })
    : buildRequestBusinessUrl({ name: query });
}
