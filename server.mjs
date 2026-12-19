import 'dotenv/config';
import dotenv from 'dotenv';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { initializeDatabase } from './lib/db.js';
import healthHandler from './api/health.js';
import companiesHandler from './api/companies.js';
import companyHandler from './api/companies/[slug].js';
import companyReviewsHandler from './api/companies/[slug]/reviews.js';
import reviewsHandler from './api/reviews.js';
import reviewMediaHandler from './api/review-media.js';
import evidenceStatusHandler from './api/evidence-status.js';
import searchHandler from './api/search.js';
import listingRequestHandler from './api/listing-requests.js';

dotenv.config({ path: '.env.local' });

const root = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(express.json({ limit: '1mb' }));

await initializeDatabase();

const adaptApiHandler = handler => (request, response) => handler({
  method: request.method,
  headers: request.headers,
  query: { ...request.query, ...request.params },
  body: request.body
}, response);

app.get('/api/health', adaptApiHandler(healthHandler));
app.get('/api/search', adaptApiHandler(searchHandler));
app.post('/api/listing-requests', adaptApiHandler(listingRequestHandler));
app.get('/api/companies', adaptApiHandler(companiesHandler));
app.get('/api/companies/:slug/reviews', adaptApiHandler(companyReviewsHandler));
app.get('/api/companies/:slug', adaptApiHandler(companyHandler));
app.all('/api/reviews', adaptApiHandler(reviewsHandler));
app.post('/api/review-media', adaptApiHandler(reviewMediaHandler));
app.get('/api/evidence-status', adaptApiHandler(evidenceStatusHandler));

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
