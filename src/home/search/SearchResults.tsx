import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowRight, ArrowUpRight, BadgeCheck, ChevronRight, CircleHelp, FileCheck2, MapPin,
  Search, SlidersHorizontal, X
} from 'lucide-react';
import { Header, Footer } from '../components/Layout';
import { SearchBar } from '../components/SearchBar';
import { BookmarkButton, StarRating } from '../components/Cards';
import { ComparisonTray } from '../discover/ComparisonTray';
import { businessesAreCompatible, useBusinessComparison } from '../discover/BusinessComparisonContext';
import { categoryNames, directory, discoveryBusinessesFromCompanies, locations, type DiscoveryBusiness } from '../discover/data';
import { getCompanies } from '../../api';
import { FilterControls } from '../discover/Filters';
import { getRecentSearches, isInvalidWebsiteQuery, matchingCategories, rememberSearch, searchBusinesses, searchTerms } from '../discover/search';
import { businessMemberships, categoryNodes, categoryPath } from '../categories/data';
import { buildRequestBusinessUrlFromQuery } from '../request-business/requestBusinessUtils';
import type { Filters } from '../discover/data';
import './search-results.css';
import '../india.css';

const defaults: Filters = {
  q: '', category: '', location: '', rating: '', reviews: '', purchase: '',
  evidence: '', mode: 'all', sort: 'relevance'
};
const pageSize = 6;

function Highlight({ text, query }: { text: string; query: string }) {
  const terms = searchTerms(query);
  if (!terms.length) return text;
  const aliases = query.toLowerCase().includes('bangalore') ? ['bengaluru'] : [];
  const patternTerms = [...new Set([...terms, ...aliases])].filter(Boolean);
  const pattern = new RegExp(`(${patternTerms.map(term => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'ig');
  return text.split(pattern).map((part, index) => (
    patternTerms.includes(part.toLowerCase())
      ? <mark key={`${part}-${index}`}>{part}</mark>
      : part
  ));
}

function BusinessResult({
  business,
  query,
  selected,
  compareDisabled,
  onCompare,
  onProfile
}: {
  business: DiscoveryBusiness;
  query: string;
  selected: boolean;
  compareDisabled: boolean;
  onCompare: () => void;
  onProfile: (business: DiscoveryBusiness) => void;
}) {
  const evidence = business.evidence.total
    ? Math.round(business.evidence.count / business.evidence.total * 100)
    : null;
  const color = ['indigo', 'coffee', 'teal', 'rose', 'olive'][business.name.length % 5];
  const membershipNames = (businessMemberships[business.id] || [])
    .map(id => categoryNodes.find(node => node.id === id)?.name)
    .filter((name): name is string => Boolean(name));
  const categoryLabel = [...new Set([business.category, ...membershipNames])].join(' · ');

  return (
    <article className={`sr-result db-brand-${color}`} aria-label={business.name}>
      <div className="sr-result-mark" aria-hidden="true"><span>{business.initials}</span></div>
      <div className="sr-result-main">
        <div className="sr-result-heading">
          <div>
            <h3><button type="button" onClick={() => onProfile(business)}><Highlight text={business.name} query={query} /></button></h3>
            <p className="sr-result-meta">
              <Highlight text={categoryLabel} query={query} />
              <span aria-hidden="true">·</span>
              <MapPin size={13} aria-hidden="true" />
              <Highlight text={business.location || 'Location unavailable'} query={query} />
            </p>
          </div>
          <BookmarkButton name={business.name} />
        </div>
        <Link className="sr-website" to={`/check-website?url=${encodeURIComponent(business.domain || '')}`}>
          <span>{business.domain || 'Website not listed'}</span><ArrowUpRight size={14} aria-hidden="true" />
        </Link>
        <div className="sr-assurances">
          <Link to="/trust#identity-verification" className={business.identityVerified ? 'sr-assurance-positive' : 'sr-assurance-neutral'}>
            {business.identityVerified ? <BadgeCheck size={14} aria-hidden="true" /> : <CircleHelp size={14} aria-hidden="true" />}
            {business.identityVerified ? 'Identity verified' : 'Identity not verified'}
          </Link>
          <Link to="/trust#verification-labels" className={evidence === null ? 'sr-assurance-neutral' : ''}>
            <FileCheck2 size={14} aria-hidden="true" />
            {evidence === null ? 'Evidence data unavailable' : `${evidence}% evidence-supported reviews`}
          </Link>
        </div>
        <div className="sr-result-rating">
          <StarRating rating={business.rating} />
        </div>
        {business.rating.count > 0 ? (
          <dl className="sr-customer-notes">
            <div><dt>Customers mention</dt><dd><Highlight text={business.strength || 'No recurring strength reported'} query={query} /></dd></div>
            <div><dt>Worth knowing</dt><dd><Highlight text={business.concern || 'No recurring concern reported'} query={query} /></dd></div>
          </dl>
        ) : (
          <p className="sr-no-experiences">No customer experiences have been recorded in this sample yet.</p>
        )}
        <div className="sr-result-actions">
          <button type="button" className={`sr-compare${selected ? ' is-selected' : ''}`} onClick={onCompare} disabled={compareDisabled}>
            {selected ? 'Added to compare' : 'Compare'}
          </button>
          <button type="button" className="sr-profile-link" onClick={() => onProfile(business)}>
            View Profile <ArrowRight size={15} aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}

export default function SearchResults() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const currentParams = useRef(params);
  currentParams.current = params;
  const [recentSearches, setRecentSearches] = useState<string[]>(getRecentSearches);
  const [comparisonNotice, setComparisonNotice] = useState('');
  const [profileBusiness, setProfileBusiness] = useState<DiscoveryBusiness | null>(null);
  const [loading, setLoading] = useState(false);
  const [liveBusinesses, setLiveBusinesses] = useState<DiscoveryBusiness[]>(directory);
  const [destination, setDestination] = useState('');
  const drawer = useRef<HTMLDialogElement>(null);
  const profileDialog = useRef<HTMLDialogElement>(null);
  const futureDialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const { selectedIds, toggle } = useBusinessComparison();

  useEffect(() => {
    let active = true;
    getCompanies()
      .then(records => {
        if (active) setLiveBusinesses(discoveryBusinessesFromCompanies(records));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const query = params.get('q') || '';
  const tab = ['all', 'businesses', 'categories'].includes(params.get('tab') || '')
    ? params.get('tab') || 'all'
    : 'all';
  const filters = { ...defaults };
  for (const key of Object.keys(defaults) as (keyof Filters)[]) {
    filters[key] = params.get(key) || defaults[key];
  }
  if (!categoryNames.includes(filters.category)) filters.category = '';
  if (!locations.includes(filters.location)) filters.location = '';
  if (!['', '3', '4', '4.5'].includes(filters.rating)) filters.rating = '';
  if (!['', '50', '100', '200'].includes(filters.reviews)) filters.reviews = '';
  if (!['', '50', '80', '100'].includes(filters.evidence)) filters.evidence = '';
  if (!['relevance', 'highest', 'most', 'recent'].includes(filters.sort)) filters.sort = 'relevance';
  const results = useMemo(() => searchBusinesses(filters, liveBusinesses), [
    filters.q, filters.category, filters.location, filters.rating, filters.reviews, filters.evidence, filters.sort, liveBusinesses
  ]);
  const categories = useMemo(() => matchingCategories(query), [query]);
  const invalidQuery = query.length > 200 || isInvalidWebsiteQuery(query);
  const noMatches = query.trim().length > 0 && !results.length && !categories.length;
  const visibleResults = tab === 'categories' ? [] : results;
  const visibleCategories = tab === 'businesses' ? [] : categories;
  const resultCount = tab === 'categories' ? categories.length : tab === 'businesses' ? results.length : results.length + categories.length;
  const pageCount = Math.max(1, Math.ceil(visibleResults.length / pageSize));
  const page = Math.min(pageCount, Math.max(1, Math.floor(Number(params.get('page')) || 1)));
  const activeFilters = (['category', 'location', 'rating', 'reviews', 'evidence'] as const).filter(key => filters[key]);
  const chips: Record<string, string> = {
    category: filters.category,
    location: filters.location,
    rating: `${filters.rating}+ stars`,
    reviews: `${filters.reviews}+ reviews`,
    evidence: `${filters.evidence}%+ evidence-supported`
  };
  const relatedCategories = useMemo(() => {
    const terms = searchTerms(query);
    const categoryParents = categories.flatMap(category => {
      const parent = categoryNodes.find(node => node.id === (category.parentId || category.id));
      return parent?.businessCategories || (parent ? [parent.name] : []);
    });
    const matches = categoryNames
      .map(name => ({ name, score: terms.filter(term => name.toLowerCase().includes(term)).length }))
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
    return [...new Set([...categoryParents, ...matches.slice(0, 3).map(item => item.name)])]
      .filter(name => categoryNames.includes(name));
  }, [categories, query]);
  const relatedSearches = [...new Set([...results.slice(0, 3).map(business => business.category), ...relatedCategories])].slice(0, 4);

  function updateParam(key: keyof Filters | 'tab', value: string) {
    const next = new URLSearchParams(currentParams.current);
    const defaultValue = key === 'tab' ? 'all' : defaults[key];
    if (value && value !== defaultValue) next.set(key, value);
    else next.delete(key);
    next.delete('page');
    currentParams.current = next;
    setParams(next, { replace: true });
  }

  function resetFilters() {
    const next = new URLSearchParams();
    if (query) next.set('q', query);
    if (tab !== 'all') next.set('tab', tab);
    currentParams.current = next;
    setParams(next, { replace: true });
  }

  function open(path: string) {
    if (path.startsWith('/search')) {
      const nextQuery = new URL(path, window.location.origin).searchParams.get('q') || '';
      if (nextQuery) setRecentSearches(rememberSearch(nextQuery));
      navigate(path);
      return;
    }
    if (path.startsWith('/check-website')) {
      navigate(path);
      return;
    }
    if (path === '/compare' || path.startsWith('/compare?')) {
      navigate(path === '/compare' && selectedIds.length ? `/compare?businesses=${selectedIds.join(',')}` : path);
      return;
    }
    if (['/businesses', '/categories', '/for-businesses', '/write-a-review', '/login', '/signup', '/forgot-password', '/reset-password', '/about', '/help', '/how-it-works', '/terms', '/privacy'].includes(path)) {
      navigate(path);
      return;
    }
    setDestination(path);
    futureDialog.current?.showModal();
  }

  function submitRecent(search: string) {
    setRecentSearches(rememberSearch(search));
    navigate(`/search?q=${encodeURIComponent(search)}`);
  }

  function toggleComparison(business: DiscoveryBusiness) {
    const result = toggle(business.id);
    setComparisonNotice(result === 'incompatible'
      ? 'Compare businesses from the same category.'
      : result === 'limit'
        ? 'You can compare up to four businesses. Remove one to add another.'
        : '');
  }

  function showProfile(business: DiscoveryBusiness) {
    setProfileBusiness(business);
    profileDialog.current?.showModal();
  }

  function prepareRequest() {
    navigate(buildRequestBusinessUrlFromQuery(query));
  }

  function handleSearchSubmit(path: string) {
    setLoading(true);
    open(path);
    window.setTimeout(() => setLoading(false), 180);
  }

  const noDataSuggestions = relatedCategories;

  return (
    <div className={`verity-home db-page sr-page${selectedIds.length ? ' db-has-selection' : ''}`} lang="en-IN">
      <a className="v-skip" href="#sr-main">Skip to content</a>
      <Header onOpen={open} />
      <main id="sr-main" className="v-container">
        <nav className="db-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link><ChevronRight size={13} /><span aria-current="page">Search results</span>
        </nav>
        <section className="sr-intro">
          <p className="v-eyebrow">SEARCH THE DIRECTORY</p>
          <h1>Find the experience behind the name.</h1>
          <p>Search businesses, websites, categories, and customer-reported experiences.</p>
          <SearchBar compact initialQuery={query} onOpen={handleSearchSubmit} />
        </section>

        <div className="sr-sample-note" role="note">
          <span>Sample directory</span>
          Businesses, ratings, and customer notes are illustrative. Evidence and identity checks are shown only as recorded in this sample.
        </div>

        {query.trim() === '' && recentSearches.length > 0 && (
          <section className="sr-recent" aria-label="Recent searches">
            <div><h2>Recent searches</h2><button type="button" onClick={() => {
              try { localStorage.removeItem('verity:search:recent'); } catch { /* Storage is optional. */ }
              setRecentSearches([]);
            }}>Clear</button></div>
            <div>{recentSearches.map(search => (
              <button type="button" key={search} onClick={() => submitRecent(search)}><Search size={14} />{search}</button>
            ))}</div>
          </section>
        )}

        <div className="sr-layout">
          <aside className="db-sidebar sr-sidebar" aria-label="Search filters">
            <FilterControls values={filters} onChange={(key, value) => updateParam(key, value)} onReset={resetFilters} prefix="search-desktop" showEvidence />
          </aside>
          <section className="sr-results" aria-label="Search results">
            <nav className="sr-tabs" aria-label="Search result types">
              {[
                ['all', 'All Results', results.length + categories.length],
                ['businesses', 'Businesses', results.length],
                ['categories', 'Categories', categories.length]
              ].map(([value, label, count]) => (
                <button type="button" key={value} aria-current={tab === value ? 'page' : undefined} onClick={() => updateParam('tab', String(value))}>
                  {label}<span>{count}</span>
                </button>
              ))}
            </nav>

            {invalidQuery ? (
              <div className="sr-empty" role="alert">
                <Search size={25} /><h2>Check the search you entered</h2>
                <p>{query.length > 200 ? 'Search terms must be 200 characters or fewer.' : 'Enter a complete website address, or search by business name or category.'}</p>
              </div>
            ) : (
              <>
                <div className="sr-toolbar">
                  <h2 ref={heading} tabIndex={-1} aria-live="polite">
                    {resultCount}
                    <span> {query ? `${resultCount === 1 ? 'result' : 'results'} for “${query}”` : 'directory results'}</span>
                  </h2>
                  <button type="button" className="db-filter-toggle" onClick={() => drawer.current?.showModal()}>
                    <SlidersHorizontal size={16} />Filters{activeFilters.length ? ` (${activeFilters.length})` : ''}
                  </button>
                  <label className="db-sort">Sort by
                    <select aria-label="Sort search results" value={filters.sort} onChange={event => updateParam('sort', event.target.value)}>
                      <option value="relevance">Relevance</option>
                      <option value="highest">Highest rated</option>
                      <option value="most">Most reviewed</option>
                      <option value="recent">Recently reviewed</option>
                    </select>
                  </label>
                </div>

                {query && <p className="sr-query-caption">Showing matches from the VERITY business directory. Search terms are highlighted where they appear.</p>}
                {query && relatedSearches.length > 0 && (
                  <div className="sr-related-searches" aria-label="Related searches">
                    <span>Related searches</span>
                    {relatedSearches.map(search => <button type="button" key={search} onClick={() => submitRecent(search)}>{search}<ArrowRight size={13} /></button>)}
                  </div>
                )}

                {activeFilters.length > 0 && (
                  <div className="db-active-filters">
                    {activeFilters.map(key => <button type="button" key={key} onClick={() => updateParam(key, '')} aria-label={`Remove ${chips[key]} filter`}>{chips[key]}<X size={13} /></button>)}
                    <button type="button" onClick={resetFilters}>Clear filters</button>
                  </div>
                )}

                {loading ? (
                  <div className="sr-list" aria-label="Loading search results" aria-busy="true">
                    {Array.from({ length: 3 }, (_, index) => <div className="sr-skeleton" key={index}><span /><div><i /><i /><i /></div></div>)}
                  </div>
                ) : (
                  <>
                    {tab !== 'businesses' && visibleCategories.length > 0 && (
                      <section className="sr-category-results" aria-label="Matching categories">
                        <h2>Categories</h2>
                        <div>{visibleCategories.slice(0, tab === 'categories' ? 12 : 4).map(category => (
                          <Link to={categoryPath(category)} key={category.id}>
                            <span>{category.parentId ? `${categoryNodes.find(node => node.id === category.parentId)?.name || 'Business'} › ${category.name}` : category.name}</span>
                            <small>{category.businessCount} sample {category.businessCount === 1 ? 'business' : 'businesses'}</small>
                            <ArrowRight size={15} />
                          </Link>
                        ))}</div>
                      </section>
                    )}

                    {tab !== 'categories' && visibleResults.length > 0 && (
                      <div className="sr-list">
                        {visibleResults.slice((page - 1) * pageSize, page * pageSize).map(business => {
                          const selected = selectedIds.includes(business.id);
                          const incompatible = Boolean(selectedIds[0] && !selected && !businessesAreCompatible(selectedIds[0], business.id));
                          const full = selectedIds.length >= 4 && !selected;
                          return <BusinessResult
                            key={business.id}
                            business={business}
                            query={query}
                            selected={selected}
                            compareDisabled={incompatible || full}
                            onCompare={() => toggleComparison(business)}
                            onProfile={showProfile}
                          />;
                        })}
                      </div>
                    )}

                    {tab !== 'categories' && visibleResults.length > 0 && (
                      <nav className="db-pagination sr-pagination" aria-label="Search results pages">
                        <span>Showing {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, visibleResults.length)} of {visibleResults.length} businesses</span>
                        <div>{Array.from({ length: pageCount }, (_, index) => (
                          <button type="button" key={index} aria-label={`Page ${index + 1}`} aria-current={page === index + 1 ? 'page' : undefined} onClick={() => {
                            const next = new URLSearchParams(currentParams.current);
                            next.set('page', String(index + 1));
                            currentParams.current = next;
                            setParams(next);
                            heading.current?.focus();
                          }}>{index + 1}</button>
                        ))}</div>
                      </nav>
                    )}

                    {noMatches || (!visibleResults.length && !visibleCategories.length) ? (
                      <div className="sr-empty">
                        <Search size={25} /><h2>{query ? 'No matching results yet' : 'Start with a search'}</h2>
                        <p>{query ? 'Try a different spelling, broaden your filters, or explore a related category.' : 'Search by business, website, category, location, or a customer-reported detail.'}</p>
                        {noDataSuggestions.length > 0 && <div className="sr-related">
                          <strong>{query ? 'Related categories' : 'Browse popular categories'}</strong>
                          {noDataSuggestions.map(name => <button type="button" key={name} onClick={() => submitRecent(name)}>{name}<ArrowRight size={14} /></button>)}
                        </div>}
                        {activeFilters.length > 0 && <button type="button" className="v-button" onClick={resetFilters}>Clear filters</button>}
                        <button type="button" className="sr-request-link" onClick={prepareRequest}>Request to add a business<ArrowRight size={15} /></button>
                      </div>
                    ) : null}
                  </>
                )}
              </>
            )}
          </section>
        </div>
      </main>
      <Footer onOpen={open} />
      {comparisonNotice && <p className="db-compare-notice" role="status">{comparisonNotice}</p>}
      <ComparisonTray />

      <dialog ref={drawer} className="db-drawer sr-drawer" aria-label="Search filters">
        <div className="db-drawer-top"><strong>Filters</strong><button type="button" aria-label="Close filters" onClick={() => drawer.current?.close()}><X /></button></div>
        <FilterControls values={filters} onChange={(key, value) => updateParam(key, value)} onReset={resetFilters} prefix="search-mobile" showEvidence />
        <button type="button" className="v-button" onClick={() => drawer.current?.close()}>Show {results.length} businesses<ArrowRight size={16} /></button>
      </dialog>

      <dialog ref={profileDialog} className="v-dialog sr-modal" aria-labelledby="sr-profile-title">
        <button type="button" className="v-icon-button v-dialog-close" aria-label="Close profile notice" onClick={() => profileDialog.current?.close()}><X /></button>
        <p className="v-eyebrow">BUSINESS PROFILE</p>
        <h2 id="sr-profile-title">{profileBusiness?.name}</h2>
        <p>Full business profiles are not available in this frontend preview. The directory result above shows the customer information currently available.</p>
        {profileBusiness && <p className="v-route"><small>Business website</small><code>{profileBusiness.domain}</code></p>}
        <button type="button" className="v-button" onClick={() => profileDialog.current?.close()}>Back to results</button>
      </dialog>

      <dialog ref={futureDialog} className="v-dialog sr-modal" aria-labelledby="sr-future-title">
        <button type="button" className="v-icon-button v-dialog-close" aria-label="Close notice" onClick={() => futureDialog.current?.close()}><X /></button>
        <p className="v-eyebrow">NOT AVAILABLE IN THIS PREVIEW</p>
        <h2 id="sr-future-title">This destination is coming later</h2>
        <p>No search data has been submitted. Continue exploring the businesses and categories available here.</p>
        <p className="v-route"><small>Prepared destination</small><code>{destination}</code></p>
        <button type="button" className="v-button" onClick={() => futureDialog.current?.close()}>Back to search</button>
      </dialog>
    </div>
  );
}
