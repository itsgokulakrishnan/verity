export interface CompanyDirectoryRecord {
  name: string;
  slug: string;
  domain: string;
  category: string;
  location: string;
  city: string;
  rating: number | string | null;
  review_count: number | string;
  verified_review_count: number | string;
  claimed: boolean;
  verified: boolean;
  mark: string;
  description: string;
  total_count?: number | string;
}

export interface CompanySearchResult {
  companies: CompanyDirectoryRecord[];
  categories: Array<{ category: string; company_count: number }>;
  categorySuggestions: Array<{ category: string; company_count: number }>;
  locations: string[];
  locationSuggestions: string[];
  intent: Record<string, string>;
}

export function getCompanies(): Promise<CompanyDirectoryRecord[]>;
export function searchCompanies(options?: Record<string, string | number | boolean>): Promise<CompanySearchResult>;
