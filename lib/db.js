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
      mark TEXT NOT NULL,
      description TEXT NOT NULL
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

  const demoCompanies = [
    ['UrbanNest Interiors', 'urbannest-interiors', 'urbannest.co', 'Home & Living', 'United States', 'Portland, OR', '4.6', 1428, true, true, 'house', 'Modular solid-oak furniture and acoustic home studio pieces with white-glove delivery.'],
    ['Northwind Audio', 'northwind-audio', 'northwindaudio.com', 'Electronics & Technology', 'Canada', 'Vancouver, CA', '4.8', 3210, true, true, 'audio', 'Reference studio monitors and repairable wireless headphones with a 5-year parts guarantee.'],
    ['ClearLedger Finance', 'clearledger-finance', 'clearledger.io', 'Financial Services', 'United Kingdom', 'London, UK', '4.4', 2890, true, true, 'finance', 'Multi-currency business accounts and transparent international transfers.'],
    ['Wayfarer Stays', 'wayfarer-stays', 'wayfarerstays.com', 'Travel & Hospitality', 'Germany', 'Berlin, DE', '4.1', 5112, false, false, 'travel', 'Boutique apartment rentals across 40 European cities with flexible cancellation.'],
    ['Velour & Loom', 'velour-and-loom', 'velourloom.com', 'Shopping & Fashion', 'United States', 'Austin, TX', '4.5', 964, true, true, 'fashion', 'Natural-fibre apparel and transparent, made-to-order clothing.'],
    ['Hearthstone Roasters', 'hearthstone-roasters', 'hearthstoneroasters.com', 'Food & Restaurants', 'United Kingdom', 'Manchester, UK', '4.7', 742, true, true, 'coffee', 'Small-batch coffee and seasonal subscription deliveries.']
  ];
  for (const company of demoCompanies) {
    await sql`
      INSERT INTO companies (name, slug, domain, category, location, city, rating, review_count, claimed, verified, mark, description)
      VALUES (${company[0]}, ${company[1]}, ${company[2]}, ${company[3]}, ${company[4]}, ${company[5]}, ${company[6]}, ${company[7]}, ${company[8]}, ${company[9]}, ${company[10]}, ${company[11]})
      ON CONFLICT (slug) DO UPDATE SET
        name = EXCLUDED.name,
        domain = EXCLUDED.domain,
        category = EXCLUDED.category,
        location = EXCLUDED.location,
        city = EXCLUDED.city,
        rating = EXCLUDED.rating,
        review_count = EXCLUDED.review_count,
        claimed = EXCLUDED.claimed,
        verified = EXCLUDED.verified,
        mark = EXCLUDED.mark,
        description = EXCLUDED.description
    `;
  }
  initialized = true;
}
