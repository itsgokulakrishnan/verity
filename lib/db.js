import { neon } from '@neondatabase/serverless';

let initialized;

export function getDatabase() {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is missing.');
  }
  return neon(process.env.DATABASE_URL);
}

export async function initializeDatabase() {
  if (initialized) return;
  const sql = getDatabase();
  await sql`
    CREATE TABLE IF NOT EXISTS companies (
      id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      name TEXT NOT NULL,
      slug TEXT UNIQUE,
      domain TEXT NOT NULL,
      category TEXT NOT NULL,
      location TEXT NOT NULL,
      city TEXT NOT NULL,
      rating NUMERIC(2,1) NOT NULL DEFAULT 0,
      review_count INTEGER NOT NULL DEFAULT 0,
      claimed BOOLEAN NOT NULL DEFAULT FALSE,
      verified BOOLEAN NOT NULL DEFAULT FALSE,
      is_sample BOOLEAN NOT NULL DEFAULT FALSE,
      mark TEXT NOT NULL,
      description TEXT NOT NULL
    )
  `;
  await sql`ALTER TABLE companies ADD COLUMN IF NOT EXISTS is_sample BOOLEAN NOT NULL DEFAULT FALSE`;
  await sql`ALTER TABLE companies ADD COLUMN IF NOT EXISTS listing_status TEXT NOT NULL DEFAULT 'published'`;
  await sql`ALTER TABLE companies ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ`;
  await sql`ALTER TABLE companies ALTER COLUMN created_at SET DEFAULT NOW()`;
  await sql`ALTER TABLE companies ADD COLUMN IF NOT EXISTS workspace_id BIGINT`;
  await sql`ALTER TABLE companies ADD COLUMN IF NOT EXISTS business_email TEXT`;
  await sql`ALTER TABLE companies ADD COLUMN IF NOT EXISTS gstin TEXT`;
  await sql`
    UPDATE companies SET is_sample = TRUE
    WHERE slug IN (
      'urbannest-interiors',
      'northwind-audio',
      'clearledger-finance',
      'wayfarer-stays',
      'velour-and-loom',
      'hearthstone-roasters'
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      company_slug TEXT NOT NULL REFERENCES companies(slug),
      reviewer_name TEXT NOT NULL,
      rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      experience_type TEXT NOT NULL DEFAULT 'Purchase',
      verification_status TEXT NOT NULL DEFAULT 'unverified',
      helpful_count INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`ALTER TABLE reviews ADD COLUMN IF NOT EXISTS experience_date DATE`;
  await sql`ALTER TABLE reviews ADD COLUMN IF NOT EXISTS purchase_channel TEXT`;
  await sql`ALTER TABLE reviews ADD COLUMN IF NOT EXISTS aspect_ratings JSONB NOT NULL DEFAULT '{}'::jsonb`;
  await sql`ALTER TABLE reviews ADD COLUMN IF NOT EXISTS strengths TEXT NOT NULL DEFAULT ''`;
  await sql`ALTER TABLE reviews ADD COLUMN IF NOT EXISTS concerns TEXT NOT NULL DEFAULT ''`;
  await sql`
    CREATE TABLE IF NOT EXISTS company_listing_requests (
      id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      business_name TEXT NOT NULL CHECK (char_length(business_name) BETWEEN 2 AND 160),
      website TEXT NOT NULL DEFAULT '' CHECK (char_length(website) <= 500),
      normalized_domain TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL DEFAULT '' CHECK (char_length(category) <= 160),
      location TEXT NOT NULL DEFAULT '' CHECK (char_length(location) <= 200),
      contact_email TEXT NOT NULL CHECK (char_length(contact_email) BETWEEN 3 AND 254),
      requester_name TEXT NOT NULL DEFAULT '' CHECK (char_length(requester_name) <= 160),
      request_details TEXT NOT NULL DEFAULT '' CHECK (char_length(request_details) <= 2000),
      possible_duplicate_company_id INTEGER REFERENCES companies(id) ON DELETE SET NULL,
      status TEXT NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'under_review', 'approved', 'rejected', 'information_requested')),
      decision_reason TEXT,
      decided_by TEXT,
      decided_at TIMESTAMPTZ,
      accepted_company_id INTEGER REFERENCES companies(id) ON DELETE SET NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`
    CREATE UNIQUE INDEX IF NOT EXISTS company_listing_requests_pending_domain_uidx
    ON company_listing_requests(normalized_domain)
    WHERE status IN ('pending', 'under_review') AND normalized_domain <> ''
  `;

  initialized = true;
}

export async function syncBusinessWorkspacesToCompanies() {
  const sql = getDatabase();
  const workspaceTable = await sql`
    SELECT to_regclass('public.business_workspaces')::text AS table_name
  `;
  if (!workspaceTable[0]?.table_name) return;

  await sql`
    UPDATE companies company
    SET name = COALESCE(NULLIF(profile.business_name, ''), workspace.name),
        domain = CASE
          WHEN COALESCE(NULLIF(profile.website, ''), '') = '' THEN company.domain
          ELSE lower(regexp_replace(regexp_replace(
            regexp_replace(profile.website, '^https?://', '', 'i'),
            '^www\\.', '', 'i'), '/.*$', '', ''))
        END,
        category = COALESCE(NULLIF(profile.category, ''), company.category, 'Shopping'),
        location = COALESCE(NULLIF(profile.address->>'state', ''),
          NULLIF(profile.address->>'country', ''), company.location, ''),
        city = COALESCE(NULLIF(profile.address->>'city', ''), company.city, ''),
        claimed = TRUE,
        is_sample = FALSE,
        mark = COALESCE(NULLIF(profile.brand_mark, ''), company.mark),
        description = COALESCE(NULLIF(profile.description, ''), company.description, ''),
        business_email = COALESCE(NULLIF(profile.public_email, ''), company.business_email),
        updated_at = NOW()
    FROM business_workspaces workspace
    LEFT JOIN business_profiles profile ON profile.workspace_id = workspace.id
    WHERE company.workspace_id = workspace.id
      AND workspace.status = 'active'
  `;

  await sql`
    INSERT INTO companies (
      name, slug, domain, category, location, city, rating, review_count,
      claimed, verified, is_sample, mark, description, workspace_id,
      listing_status, created_at, updated_at
    )
    SELECT COALESCE(NULLIF(profile.business_name, ''), workspace.name),
           COALESCE(NULLIF(workspace.slug, ''), 'business-' || workspace.id::text),
           CASE
             WHEN COALESCE(NULLIF(profile.website, ''), '') = '' THEN ''
             ELSE lower(regexp_replace(regexp_replace(
               regexp_replace(profile.website, '^https?://', '', 'i'),
               '^www\\.', '', 'i'), '/.*$', '', ''))
           END,
           COALESCE(NULLIF(profile.category, ''), 'Shopping'),
           COALESCE(NULLIF(profile.address->>'state', ''),
             NULLIF(profile.address->>'country', ''), 'India'),
           COALESCE(NULLIF(profile.address->>'city', ''), 'India'),
           0, 0, TRUE, FALSE, FALSE,
           COALESCE(NULLIF(profile.brand_mark, ''),
             upper(substr(regexp_replace(COALESCE(NULLIF(profile.business_name, ''), workspace.name),
               '[^A-Za-z0-9 ]', '', 'g'), 1, 2))),
           COALESCE(NULLIF(profile.description, ''), ''),
           workspace.id, 'published', workspace.created_at, NOW()
    FROM business_workspaces workspace
    LEFT JOIN business_profiles profile ON profile.workspace_id = workspace.id
    WHERE workspace.status = 'active'
      AND NOT EXISTS (
        SELECT 1 FROM companies company
        WHERE company.workspace_id = workspace.id
      )
    ON CONFLICT (slug) DO NOTHING
  `;
}
