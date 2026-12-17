# VERITY India homepage

The current homepage is a local, fictional frontend preview based on the India-first brief and UX Pilot PDF. It uses the existing React/Vite architecture. Existing API handlers and legacy routes are untouched; the homepage makes no directory API calls and never submits sample reviews to real storage.

## Organization
- HomePage.tsx: requested six-part page composition and future-destination dialog.
- components/Layout.tsx: shared header, responsive Discover navigation, footer and section headings.
- components/SearchBar.tsx: local grouped suggestions; scope, keyboard selection and empty state.
- components/Cards.tsx: fractional ratings, evidence indicators, cards, image fallback and device-local bookmarks.
- data/india.ts: fictional Indian businesses, products, services and reserved .example domains.
- tokens.css / india.css: scoped design tokens and current responsive styling. home.css remains as the earlier design reference and is not imported by this homepage.
- i18n/en-IN.ts: initial locale dictionary and Intl number/currency formatting. Add dictionaries and extract remaining component copy before enabling another language. Logical spacing properties support future writing-direction changes; no translations are claimed today.

All names, counts, evidence metrics and prices are examples. Evidence coverage uses explicit counts and does not guarantee review accuracy. Product photos are illustrative, not identity verification. Bookmarks persist on the same device where localStorage is available; no account sync occurs. The homepage exposes future route intent through a native accessible dialog. No future pages or trust-scoring service are implemented.

Existing local photos: headphones from the supplied Stitch export; coffee and backpack from Unsplash IDs 1517668808822-9ebb02f2a0e6 and 1553062407-98eeb64c6a62. No image network requests are needed.

## Run and check
- npm run dev:frontend -- --port 5174 (homepage preview, no database required)
- npm run typecheck
- npm run lint
- npm run build
- npx playwright test (expects the frontend on 5174 and Chrome at the configured path)

The full existing npm run dev command still starts the database-connected server. TypeScript and lint checks currently cover src/home. Browser tests check seven viewport widths, assets, grouped search, keyboard and dialog focus, mobile navigation, local bookmarks, fictional-data labels, ₹ formatting, image fallback and absence of API requests.
