import 'dotenv/config';
import dotenv from 'dotenv';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { neon } from '@neondatabase/serverless';

dotenv.config({ path: '.env.local' });

const root = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(express.json({ limit: '1mb' }));

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error('DATABASE_URL is missing. Run neon deploy or neon env pull.');
}
const sql = neon(databaseUrl);

async function initializeDatabase() {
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
}

await initializeDatabase();

app.get('/api/health', async (_req, res) => {
  try {
    const result = await sql`SELECT 1 AS ok, NOW() AS database_time`;
    res.json({ status: 'ok', postgres: true, databaseTime: result[0].database_time });
  } catch (error) {
    res.status(503).json({ status: 'error', postgres: false });
  }
});

app.get('/api/companies', async (_req, res) => {
  try {
    const companies = await sql`
      SELECT name, slug, domain, category, location, city, rating, review_count,
             claimed, verified, mark, description
      FROM companies
      ORDER BY review_count DESC
    `;
    res.json(companies);
  } catch (error) {
    res.status(500).json({ error: 'Unable to load companies.' });
  }
});

app.get('/api/companies/:slug', async (req, res) => {
  try {
    const companies = await sql`
      SELECT name, slug, domain, category, location, city, rating, review_count,
             claimed, verified, mark, description
      FROM companies
      WHERE slug = ${req.params.slug}
    `;
    if (!companies.length) return res.status(404).json({ error: 'Company not found.' });
    res.json(companies[0]);
  } catch (error) {
    res.status(500).json({ error: 'Unable to load the company.' });
  }
});

app.get('/api/companies/:slug/reviews', async (req, res) => {
  try {
    const reviews = await sql`
      SELECT id, reviewer_name, rating, title, body, experience_type, verification_status,
             helpful_count, created_at
      FROM reviews
      WHERE company_slug = ${req.params.slug}
      ORDER BY created_at DESC
    `;
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ error: 'Unable to load reviews.' });
  }
});

app.post('/api/reviews', async (req, res) => {
  const { companySlug, reviewerName = 'Anonymous reviewer', rating, title, body, experienceType = 'Purchase', verificationStatus = 'unverified' } = req.body;
  if (!companySlug || !Number.isInteger(rating) || rating < 1 || rating > 5 || !title?.trim() || !body?.trim()) {
    return res.status(400).json({ error: 'Company, rating, title, and review details are required.' });
  }

  try {
    const companies = await sql`SELECT slug FROM companies WHERE slug = ${companySlug}`;
    if (!companies.length) return res.status(404).json({ error: 'Company not found.' });
    const reviews = await sql`
      INSERT INTO reviews (company_slug, reviewer_name, rating, title, body, experience_type, verification_status)
      VALUES (${companySlug}, ${reviewerName}, ${rating}, ${title.trim()}, ${body.trim()}, ${experienceType}, ${verificationStatus})
      RETURNING id, company_slug, rating, title, created_at
    `;
    res.status(201).json(reviews[0]);
  } catch (error) {
    res.status(500).json({ error: 'Unable to publish the review.' });
  }
});

if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(root, 'dist')));
  app.use((req, res, next) => {
    if (req.method === 'GET' && req.accepts('html')) {
      return res.sendFile(path.join(root, 'dist', 'index.html'));
    }
    next();
  });
} else {
  const { createServer: createViteServer } = await import('vite');
  const vite = await createViteServer({ root, server: { middlewareMode: true }, appType: 'spa' });
  app.use(vite.middlewares);
}

const port = Number(process.env.PORT || 5173);
app.listen(port, '127.0.0.1', () => {
  console.log(`Verity listening on http://127.0.0.1:${port}`);
});
