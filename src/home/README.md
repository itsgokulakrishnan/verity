# VERITY India homepage

The current homepage is a local, fictional frontend preview based on the India-first brief and UX Pilot PDF. It uses the existing React/Vite architecture. Existing API handlers and legacy routes are untouched; the homepage makes no directory API calls and never submits sample reviews to real storage.

## Organization
- HomePage.tsx: requested six-part page composition and future-destination dialog.
- components/Layout.tsx: shared header, responsive Discover navigation, footer and section headings.
- components/SearchBar.tsx: shared business/category autocomplete with keyboard selection, used by the homepage and search results.
- components/Cards.tsx: fractional ratings, evidence indicators, cards, image fallback and device-local bookmarks.
- discover/BusinessComparison.tsx and BusinessComparisonContext.tsx: shared compatible-business selection and side-by-side experience comparison; the URL carries selected IDs for sharing.
- discover/data.ts and website/data.ts: comparison values and review excerpts use the existing local sample directory; unsupported parameters remain unavailable rather than being inferred.
- search/SearchResults.tsx and discover/search.ts: `/search` filters and sorts the shared business directory, searches category memberships and customer-reported notes, highlights matches, and stores recent queries on-device. Query, tab, filters and pagination are URL-backed. Search data is the fictional local sample; it does not call the database API.
- data/india.ts: fictional Indian businesses, products, services and reserved .example domains.
- tokens.css / india.css: scoped design tokens and current responsive styling. home.css remains as the earlier design reference and is not imported by this homepage.
- i18n/en-IN.ts: initial locale dictionary and Intl number/currency formatting. Add dictionaries and extract remaining component copy before enabling another language. Logical spacing properties support future writing-direction changes; no translations are claimed today.

All names, counts, evidence metrics and prices are examples. Evidence coverage uses explicit counts and does not guarantee review accuracy. Product photos are illustrative, not identity verification. Bookmarks persist on the same device where localStorage is available; no account sync occurs. The homepage exposes future route intent through a native accessible dialog. No future pages or trust-scoring service are implemented.

The business comparison is available at `/compare`. Selections made on the homepage, Discover Businesses, and category pages share one in-memory selection, limited to four businesses whose category memberships share a parent. The comparison can be saved on the current device or shared as a URL. Comparison feedback is fictional preview data; unavailable evidence is labeled and no overall winner or trust score is generated. Product comparison remains out of scope.

How VERITY works is available at `/how-it-works`. It uses the shared header, footer, search control, rating and evidence components to explain business discovery, review context, purchase evidence, comparison, review writing and integrity. All business, review and verification examples on the page come from the fictional local directory. Purchase evidence is optional; the local preview does not upload or verify files, and verification indicates a customer relationship rather than the accuracy of every review claim.

Consumer authentication previews are available at `/login`, `/signup`, `/forgot-password`, and `/reset-password`. No authentication provider or delivery service is configured, so these pages validate locally and clearly report that sign-in, Google OAuth, OTP, account creation, and password reset are unavailable; they do not send credentials, codes, email, or text messages, or claim success. Business authentication remains out of scope.

The business review flow at `/write-a-review` has five guided steps, optional category ratings and evidence, a public preview, and local draft resume. The database-backed review API stores the written review and selected experience dimensions as unverified. In the frontend-only preview, fictional directory entries and the final review are local demonstrations only. Photo, video, receipt and order-reference inputs are previewed locally; they are not uploaded, saved in drafts, or sent to the review API. Evidence verification and business-add requests are not configured.

Search results are available at `/search`. Search suggestions and results include only businesses and categories; products and services remain out of scope. The global search link, homepage search, Discover Businesses, and category search lead to this route. Website URLs are matched against the local business directory; unmatched listings can be drafted as a local add request, but requests are not sent.

Request to Add Business is available at `/request-business`. Search Results, Discover Businesses, Website Checker, and Write a Review carry the entered name or website into this shared form. It checks the fictional local directory for matches, and saves a demonstration request—including its form details—only to the current browser when local storage is available. It does not send a request to VERITY. Existing sample matches link back to Discover Businesses; live profile matching is not configured for this local directory.

Individual business review details use `/company/:slug/reviews/:reviewId` and are linked from review cards on the existing business profile. They reuse the profile review API. Purchase verification only indicates a customer relationship; private purchase documents are never displayed. The current API has no public review-media, follow-up, business-response, resolution, or reviewer-profile records, so those sections identify unavailable information instead of inventing it. Helpful votes and reports remain local preview interactions; sharing uses the browser share sheet or a copy-link fallback.

Fictional public reviewer profiles are available at `/reviewer/:reviewerId` for the three existing sample community reviews. These profiles use local sample data only and are not linked to live reviewer identities. Live profile links are deferred until reviews have stable public reviewer IDs, which avoids combining people with matching display names. Missing member dates, locations, verification totals, helpful-vote totals, and living-review history are identified as unavailable.

The Trust & Transparency Centre is available at `/trust`. It documents the current review API, stored verification labels, rating fields, local sample data, and unavailable moderation, identity-check, evidence-upload, reporting, business-response and dispute workflows. Verification badges link to the relevant explanation; the shared footer opens the centre directly. Do not describe sample statuses as live verification or infer rating methodology beyond the stored company rating and review count.

About VERITY is available at `/about`. It explains the platform’s purpose, mission, vision, principles and India-first context. Product-direction sections distinguish intended features from workflows that are not connected in the current preview; the page uses no fabricated milestones, team profiles or statistics.

The Help Centre is available at `/help`. It provides local article search and autocomplete, topic filtering, curated guides, expandable FAQs, related links, and clearly labelled contact/reporting destinations. Article routes use `/help/articles/:slug`, and Contact Support uses `/contact`; both currently explain that those services are not connected. Help content is based on current preview behavior and does not claim that authentication, OTP delivery, evidence uploads, website security scanning, report submission, business replies, or disputes are available.

Existing local photos: headphones from the supplied Stitch export; coffee and backpack from Unsplash IDs 1517668808822-9ebb02f2a0e6 and 1553062407-98eeb64c6a62. No image network requests are needed.

## Run and check
- npm run dev:frontend -- --port 5174 (homepage preview, no database required)
- npm run typecheck
- npm run lint
- npm run build
- npx playwright test (expects the frontend on 5174 and Chrome at the configured path)

The full existing npm run dev command still starts the database-connected server. TypeScript and lint checks currently cover src/home. Browser tests check responsive layouts, grouped search, keyboard interaction, URL-backed search filters, mobile drawers, local bookmarks, fictional-data labels, ₹ formatting, image fallback and absence of API requests.
