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

  initialized = true;
}
