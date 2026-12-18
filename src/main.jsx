import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, Route, Routes, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import './styles.css';
import Homepage from './home/HomePage';
import DiscoverBusinesses from './home/discover/DiscoverBusinesses';
import BusinessComparison from './home/discover/BusinessComparison';
import {BusinessComparisonProvider} from './home/discover/BusinessComparisonContext';
import CategoriesPage from './home/categories/CategoriesPage';
import ConsumerAuth from './home/auth/ConsumerAuth';
import WriteReview from './home/reviews/WriteReview';
import SearchResults from './home/search/SearchResults';
import PublicReviewerProfile from './home/reviews/PublicReviewerProfile';
import RequestBusinessPage from './home/request-business/RequestBusinessPage';
import { AskVerity, CookiePreferences, ListingRequest, ProductDiscovery, ServiceDiscovery } from './home/figma/FigmaPages';
import { Header as FigmaHeader, Footer as FigmaFooter } from './home/components/Layout';
import {categoryNodes} from './home/categories/data';
const WebsiteChecker = React.lazy(() => import('./home/website/WebsiteChecker'));
const CategoryDetails = React.lazy(() => import('./home/categories/CategoryDetails'));
const HowItWorksPage = React.lazy(() => import('./home/how-it-works/HowItWorksPage'));
const TrustCentrePage = React.lazy(() => import('./home/trust/TrustCentrePage'));
const AboutUsPage = React.lazy(() => import('./home/about/AboutUsPage'));
const HelpCentrePage = React.lazy(() => import('./home/help/HelpCentrePage'));
import { getCompanies, getCompany, getCompanyReviews, getRecentReviews, searchCompanies } from './api.js';
import { parseDiscoveryQuery } from '../lib/discovery.js';

const categories = [
  ['Shopping & Fashion','shopping_bag'], ['Electronics & Technology','devices'], ['Travel & Hospitality','hotel'],
  ['Home & Living','house'], ['Financial Services','account_balance'], ['Education','school'],
  ['Health & Wellness','ecg_heart'], ['Automotive','directions_car'], ['Professional Services','business_center'], ['Food & Restaurants','restaurant']
];

function Logo() {
  return <Link to="/" className="brand" aria-label="Verity home">
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true"><rect width="28" height="28" rx="6" fill="#047857"/><path d="M7.5 8.5L13.2 20.5H15.2L21.5 7.5H18.4L14.2 16.5L10.6 8.5H7.5Z" fill="#fff"/><path d="M18.4 7.5H21.5L20 10.6L18.4 7.5Z" fill="#A7F3D0"/></svg>
    <span>VERITY</span>
  </Link>;
}

function useDiscoverySuggestions(query, enabled, scope) {
  const [data, setData] = useState({ companies: [], categories: [], categorySuggestions: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!enabled) return undefined;
    let active = true;
    const timer = window.setTimeout(() => {
      setLoading(true);
      setError('');
      searchCompanies({ q: query, scope, limit: 6 })
        .then(result => { if (active) setData(result); })
        .catch(reason => { if (active) setError(reason.message); })
        .finally(() => { if (active) setLoading(false); });
    }, 180);
    return () => { active = false; window.clearTimeout(timer); };
  }, [query, enabled, scope]);
  return { data, loading, error };
}

function SearchSuggestions({ data, loading, error }) {
  const companiesFound = data?.companies || [];
  const categoriesFound = data?.categorySuggestions || [];
  const locationsFound = data?.locationSuggestions || [];
  return <div className="autocomplete discovery-autocomplete" role="listbox" aria-label="Search suggestions">
    {loading&&<p className="discovery-suggestion-status">Searching the company directory…</p>}
    {error&&<p className="discovery-suggestion-error" role="alert">{error}</p>}
    {!loading&&!error&&companiesFound.length>0&&<>
      <div className="suggestion-head"><span>Companies</span><span>From the directory</span></div>
      {companiesFound.map(company=><Link key={company.slug} to={`/company/${company.slug}`} className="suggestion">
        <div className="suggestion-company"><CompanyMark company={company}/><div><b>{company.name}</b><small>{company.category} · {company.city}</small></div></div>
        <Stars rating={company.rating}/>
      </Link>)}
    </>}
    {!loading&&!error&&categoriesFound.length>0&&<>
      <div className="suggestion-head category-suggestion-head"><span>Categories</span><span>Matching industries</span></div>
      {categoriesFound.map(item=><Link key={item.category} to={`/explore?category=${encodeURIComponent(item.category)}`} className="category-suggestion">
        <span className="material-symbols-outlined" aria-hidden="true">category</span><span><b>{item.category}</b><small>{Number(item.company_count).toLocaleString()} companies</small></span><span className="material-symbols-outlined" aria-hidden="true">arrow_forward</span>
      </Link>)}
    </>}
    {!loading&&!error&&locationsFound.length>0&&<>
      <div className="suggestion-head category-suggestion-head"><span>Locations</span><span>Areas with listed companies</span></div>
      {locationsFound.map(location=><Link key={location} to={`/explore?location=${encodeURIComponent(location)}`} className="category-suggestion">
        <span className="material-symbols-outlined" aria-hidden="true">location_on</span><span><b>{location}</b><small>Explore businesses in this area</small></span><span className="material-symbols-outlined" aria-hidden="true">arrow_forward</span>
      </Link>)}
    </>}
    {!loading&&!error&&!companiesFound.length&&!categoriesFound.length&&!locationsFound.length&&<p className="discovery-suggestion-status">No matching companies, categories, or locations in the directory.</p>}
  </div>;
}

function mapCompanyRecord(record) {
  return {
    ...record,
    rating: Number(record.rating),
    reviews: Number(record.review_count ?? record.reviews ?? 0),
    verifiedReviewCount: Number(record.verified_review_count ?? record.verifiedReviewCount ?? 0)
  };
}

function mapReviewRecord(record) {
  const reviewer = record.reviewer_name?.trim() || 'Anonymous reviewer';
  const createdAt = new Date(record.created_at);
  return {
    ...record,
    rating: Number(record.rating),
    name: reviewer,
    initials: reviewer.split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase(),
    company: record.company_name,
    slug: record.company_slug,
    verified: record.verification_status === 'verified',
    date: Number.isNaN(createdAt.valueOf()) ? '' : createdAt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    product: record.experience_type,
    helpful: Number(record.helpful_count) || 0,
    response: null,
    responseDate: null,
    theme: `${record.title} ${record.body}`.toLowerCase()
  };
}

function formatReviewDetailDate(value) {
  const date = value ? new Date(value) : null;
  return date && !Number.isNaN(date.valueOf())
    ? date.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
    : 'Not provided';
}

function parseReviewValue(value) {
  if (typeof value !== 'string') return value;
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}

function reviewTextList(value) {
  const parsed = parseReviewValue(value);
  if (Array.isArray(parsed)) return parsed.filter(item => typeof item === 'string' && item.trim()).map(item => item.trim());
  if (typeof parsed === 'string' && parsed.trim()) return [parsed.trim()];
  return [];
}

function reviewAspectRatings(value) {
  const parsed = parseReviewValue(value);
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
  return parsed;
}

function publicReviewMedia(review) {
  const parsed = parseReviewValue(review?.public_media);
  if (!Array.isArray(parsed)) return [];
  return parsed.filter(item => item && item.visibility === 'public' && typeof item.url === 'string' &&
    ((item.url.startsWith('/') && !item.url.startsWith('//')) || item.url.startsWith('https://')))
    .map(item => ({ ...item, type: item.type === 'video' ? 'video' : 'image' }));
}

function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [searchScope, setSearchScope] = useState('Companies');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const suggestions = useDiscoverySuggestions(searchQuery, searchFocused, searchScope.toLowerCase());
  const location = useLocation();
  const navigate = useNavigate();
  useEffect(() => { setMobileOpen(false); setOpenDropdown(null); }, [location.pathname]);
  useEffect(() => {
    if (!openDropdown) return undefined;
    function closeDropdown(event) {
      if (!event.target.closest('.stitch-dropdown')) setOpenDropdown(null);
    }
    document.addEventListener('click', closeDropdown);
    return () => document.removeEventListener('click', closeDropdown);
  }, [openDropdown]);
  function submitSearch(event) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    params.set('scope', searchScope.toLowerCase());
    navigate(`/explore?${params}`);
    setOpenDropdown(null);
    setMobileOpen(false);
    setSearchFocused(false);
  }
  function toggleDropdown(name) {
    setOpenDropdown(current => current === name ? null : name);
  }
  const categoryLinks = [
    ['Home & Living', 'home-living'],
    ['Electronics', 'electronics-technology'],
    ['Finance', 'financial-services'],
    ['Shopping', 'shopping-fashion'],
    ['Travel', 'travel-hospitality'],
    ['Food & Dining', 'food-restaurants']
  ];
  return <header className="header stitch-header">
    <div className="stitch-header-inner">
      <div className="stitch-header-left">
        <Logo />
        <span className="stitch-header-divider" aria-hidden="true"/>
        <nav className="stitch-desktop-nav" aria-label="Main navigation">
          <div className="stitch-dropdown">
            <button type="button" className="stitch-nav-trigger" onClick={() => toggleDropdown('explore')} aria-expanded={openDropdown === 'explore'}>
              Explore <span className="material-symbols-outlined">expand_more</span>
            </button>
            {openDropdown === 'explore' && <div className="stitch-dropdown-menu">
              <Link to="/explore"><span className="material-symbols-outlined">travel_explore</span>Browse all companies</Link>
              <Link to="/how-it-works"><span className="material-symbols-outlined">verified_user</span>How Verity verifies</Link>
              <Link to="/write-a-review"><span className="material-symbols-outlined">rate_review</span>Write a review</Link>
            </div>}
          </div>
          <div className="stitch-dropdown">
            <button type="button" className="stitch-nav-trigger" onClick={() => toggleDropdown('categories')} aria-expanded={openDropdown === 'categories'}>
              Categories <span className="material-symbols-outlined">expand_more</span>
            </button>
            {openDropdown === 'categories' && <div className="stitch-dropdown-menu category-dropdown-menu">
              {categoryLinks.map(([label, slug]) => <Link key={slug} to={`/category/${slug}`}>{label}</Link>)}
            </div>}
          </div>
          <Link to="/how-it-works">How it works</Link>
          <Link to="/for-businesses">For businesses</Link>
        </nav>
      </div>
      <div className="stitch-header-actions">
        <form className="stitch-header-search" onSubmit={submitSearch}>
          <span className="material-symbols-outlined search-icon" aria-hidden="true">search</span>
          <input value={searchQuery} onFocus={() => setSearchFocused(true)} onBlur={() => window.setTimeout(() => setSearchFocused(false), 120)} onChange={event => setSearchQuery(event.target.value)} aria-label={`Search ${searchScope.toLowerCase()}`} placeholder={`Search ${searchScope.toLowerCase()}...`}/>
          <span className="stitch-search-divider" aria-hidden="true"/>
          <div className="stitch-dropdown">
            <button type="button" className="stitch-scope-trigger" onClick={() => toggleDropdown('scope')} aria-expanded={openDropdown === 'scope'}>
              {searchScope}<span className="material-symbols-outlined">expand_more</span>
            </button>
            {openDropdown === 'scope' && <div className="stitch-dropdown-menu stitch-scope-menu">
              {['Companies', 'Reviews', 'Categories'].map(scope => <button type="button" key={scope} onClick={() => { setSearchScope(scope); setOpenDropdown(null); }}>{scope}</button>)}
            </div>}
          </div>
          {searchFocused&&<SearchSuggestions {...suggestions}/>}
        </form>
        <Link className="stitch-login-link" to="/login">Log in</Link>
        <Link className="stitch-review-link" to="/write-a-review"><span className="material-symbols-outlined">edit_square</span>Write a review</Link>
        <button type="button" className="stitch-menu-button" onClick={() => setMobileOpen(value => !value)} aria-label={mobileOpen ? 'Close menu' : 'Open menu'} aria-expanded={mobileOpen}>
          <span className="material-symbols-outlined">{mobileOpen ? 'close' : 'menu'}</span>
        </button>
      </div>
    </div>
    {mobileOpen && <div className="stitch-mobile-menu">
      <form className="stitch-mobile-search" onSubmit={submitSearch}>
        <span className="material-symbols-outlined search-icon" aria-hidden="true">search</span>
        <input value={searchQuery} onFocus={() => setSearchFocused(true)} onBlur={() => window.setTimeout(() => setSearchFocused(false), 120)} onChange={event => setSearchQuery(event.target.value)} aria-label={`Search ${searchScope.toLowerCase()}`} placeholder={`Search ${searchScope.toLowerCase()}...`}/>
        <button type="submit" aria-label="Search"><span className="material-symbols-outlined">arrow_forward</span></button>
        {searchFocused&&<SearchSuggestions {...suggestions}/>}
      </form>
      <nav aria-label="Mobile navigation">
        <Link to="/explore">Explore companies</Link>
        <Link to="/category/home-living">Categories</Link>
        <Link to="/how-it-works">How it works</Link>
        <Link to="/for-businesses">For businesses</Link>
      </nav>
      <div className="stitch-mobile-auth">
        <Link className="stitch-mobile-login" to="/login">Log in</Link>
        <Link className="stitch-mobile-signup" to="/signup">Sign up</Link>
      </div>
    </div>}
  </header>;
}

function Footer() {
  return <footer className="footer">
    <div className="container">
      <div className="footer-grid">
        <div className="footer-brand">
          <Logo/>
          <p>Independent reviews for more confident decisions.</p>
          <div className="footer-status"><span></span>Independent & consumer-led</div>
        </div>
        <nav className="footer-column" aria-label="Platform links"><b>Platform</b><Link to="/explore">Explore companies</Link><Link to="/category/home-living">Categories</Link><Link to="/write-a-review">Write a review</Link><Link to="/how-it-works">How it works</Link></nav>
        <nav className="footer-column" aria-label="Company links"><b>Company</b><Link to="/about">About Verity</Link><Link to="/help">Help centre</Link><Link to="/for-businesses">Business solutions</Link><Link to="/trust">Trust Centre</Link></nav>
        <nav className="footer-column" aria-label="Legal links"><b>Legal</b><Link to="/help">Community guidelines</Link><Link to="/help">Privacy policy</Link><Link to="/help">Terms and conditions</Link></nav>
      </div>
      <div className="footer-bottom">
        <span>© 2026 Verity Trust Technologies Ltd.</span>
        <div className="footer-social" aria-label="Social links"><a href="#x" aria-label="X">X</a><a href="#linkedin" aria-label="LinkedIn">LinkedIn</a><a href="#instagram" aria-label="Instagram">Instagram</a></div>
      </div>
    </div>
  </footer>;
}

function getRatingBand(rating) {
  if (rating >= 4) return 'high';
  if (rating >= 3) return 'medium';
  return 'low';
}

function Stars({ rating, size='small', showValue=true }) {
  const numericRating = Number(rating);
  const value = Number.isFinite(numericRating) ? Math.min(5, Math.max(0, numericRating)) : 0;
  return <div className={`stars ${size} rating-${getRatingBand(value)}`} role="img" aria-label={`${value.toFixed(1)} out of 5 stars`}>
    {[0,1,2,3,4].map(index => <span key={index} className="star" style={{'--star-fill':`${(Math.min(1,Math.max(0,value-index))*100).toFixed(4)}%`}}>★</span>)}
    {showValue&&<span className="stars-value">{value.toFixed(1)}<small> / 5</small></span>}
  </div>;
}

function CompanyMark({ company, large=false }) {
  const mark=company?.mark||'business';
  const icons = { house:'house', audio:'graphic_eq', finance:'account_balance', travel:'landscape', fashion:'diamond', coffee:'coffee' };
  const logos = {
    house: <><rect width="40" height="40" rx="8" fill="#0F172A"/><path d="M10 18.5L20 10L30 18.5V29.5H23.5V22H16.5V29.5H10V18.5Z" fill="#FFFFFF"/><rect x="17.5" y="23" width="5" height="6.5" rx="1" fill="#3B82F6"/></>,
    audio: <><rect width="40" height="40" rx="8" fill="#0F172A"/><circle cx="20" cy="20" r="10.5" stroke="#FFFFFF" strokeWidth="2.5"/><circle cx="20" cy="20" r="5" fill="#2563EB"/><circle cx="20" cy="20" r="2" fill="#FFFFFF"/></>,
    finance: <><rect width="40" height="40" rx="8" fill="#1D4ED8"/><rect x="9" y="12" width="14" height="5" rx="2" fill="#FFFFFF"/><rect x="17" y="18.5" width="14" height="5" rx="2" fill="#93C5FD"/><rect x="9" y="25" width="18" height="3.5" rx="1.75" fill="#FFFFFF" fillOpacity=".85"/></>,
    travel: <><rect width="40" height="40" rx="8" fill="#1E40AF"/><path d="M10 27C10 19.5 14.2 13 20 13C25.8 13 30 19.5 30 27H10Z" fill="#FFFFFF"/><circle cx="20" cy="21" r="3" fill="#1E40AF"/><rect x="10" y="29" width="20" height="2.5" rx="1.25" fill="#93C5FD"/></>
  };
  const logo = logos[mark];
  return <div className={`company-mark ${large ? 'large' : ''} mark-${mark} ${logo ? 'has-stitch-logo' : ''}`}>
    {logo ? <svg className="company-logo-art" viewBox="0 0 40 40" fill="none" aria-hidden="true">{logo}</svg> : <span className="material-symbols-outlined" aria-hidden="true">{icons[mark] || 'business'}</span>}
  </div>;
}

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0,0); }, [pathname]);
  return null;
}

function HomePage() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [carouselSlide, setCarouselSlide] = useState(0);
  const [hoverRating, setHoverRating] = useState(5);
  const [verificationStep, setVerificationStep] = useState('order');
  const [directoryCompanies,setDirectoryCompanies]=useState([]);
  const [directoryError,setDirectoryError]=useState('');
  const [recentReviews,setRecentReviews]=useState([]);
  const [reviewsError,setReviewsError]=useState('');
  const suggestionState=useDiscoverySuggestions(query,searchFocused,'companies');
  useEffect(()=>{
    let active=true;
    getCompanies().then(rows=>{if(active)setDirectoryCompanies(rows.map(mapCompanyRecord));})
      .catch(error=>{if(active)setDirectoryError(error.message);});
    return ()=>{active=false;};
  },[]);
  useEffect(()=>{
    let active=true;
    getRecentReviews().then(rows=>{if(active)setRecentReviews(rows.map(mapReviewRecord));})
      .catch(error=>{if(active)setReviewsError(error.message);});
    return ()=>{active=false;};
  },[]);
  const reviewSlides = Array.from({ length: Math.ceil(recentReviews.length / 2) }, (_, index) => recentReviews.slice(index * 2, index * 2 + 2));
  function submit(e) { e.preventDefault(); navigate(`/explore?q=${encodeURIComponent(query.trim())}`); setSearchFocused(false); }
  function showSlide(next) { if (reviewSlides.length) setCarouselSlide((next + reviewSlides.length) % reviewSlides.length); }
  const categorySlug = name => name.toLowerCase().replaceAll(' & ','-').replaceAll(' ','-');
  const ratingLabels = ['','Poor','Fair','Good','Great','Excellent'];
  return <>
    <section className="hero">
      <div className="container hero-inner">
        <div className="trust-pill"><span></span> Independent · Consumer-led company reviews</div>
        <h1>Make every decision with confidence.</h1>
        <p>Discover companies, read real customer outcomes, and compare verified ratings before you buy.</p>
        <div className="hero-search-wrap">
          <form className="hero-search" onSubmit={submit}>
            <div className="search-field"><span className="material-symbols-outlined search-icon" aria-hidden="true">search</span><input value={query} onFocus={()=>setSearchFocused(true)} onBlur={()=>window.setTimeout(()=>setSearchFocused(false),120)} onChange={e=>setQuery(e.target.value)} placeholder="Search companies, categories, or locations..." aria-label="Search companies, categories, or locations"/></div>
            <button className="btn primary" type="submit">Search</button>
          </form>
          {searchFocused&&<SearchSuggestions {...suggestionState}/>}
        </div>
        <div className="hero-rating-picker" onMouseLeave={()=>setHoverRating(5)}>
          <span>Rate an experience</span>
          <div className="hero-rating-stars" role="group" aria-label="Choose a rating to write a review">
            {[1,2,3,4,5].map(value=><Link key={value} to={`/write-a-review?rating=${value}`} aria-label={`Rate ${value} star${value===1?'':'s'}`} className={value<=hoverRating?`selected rating-${getRatingBand(hoverRating)}`:''} onMouseEnter={()=>setHoverRating(value)}>★</Link>)}
          </div>
          <strong>{hoverRating.toFixed(1)} / 5 · {ratingLabels[hoverRating]}</strong>
        </div>
        <div className="trust-strip"><span><span className="material-symbols-outlined">verified_user</span>{directoryCompanies.length.toLocaleString()} listed businesses</span><span><span className="material-symbols-outlined">gavel</span>Zero paid review removals</span><Link to="/write-a-review">Write a review <span className="material-symbols-outlined">arrow_forward</span></Link></div>
      </div>
    </section>
    <section className="section"><div className="container">
      <div className="section-heading"><div><h2>Popular companies</h2><p>Frequently researched businesses with strong verification records.</p></div><Link className="text-link" to="/explore">Explore all companies <span className="material-symbols-outlined">arrow_forward</span></Link></div>
      {directoryError?<div className="empty-state" role="alert">{directoryError}</div>:directoryCompanies.length?<div className="company-grid">{directoryCompanies.slice(0,6).map(c=><CompanyCard key={c.slug} company={c}/>)}</div>:<div className="empty-state">No companies are listed yet.</div>}
    </div></section>
    <section className="section category-band" id="categories"><div className="container">
      <div className="category-band-heading"><div><h2>Explore by category</h2><p>Browse company profiles by industry.</p></div><Link to="/explore">Explore all <span className="material-symbols-outlined">arrow_forward</span></Link></div>
      <div className="category-grid">{categories.map(([name,icon])=>{const count=directoryCompanies.filter(company=>company.category===name).length;return <Link key={name} to={`/explore?category=${encodeURIComponent(name)}`} className="category-card"><span className="category-icon material-symbols-outlined">{icon}</span><span className="category-copy"><h3>{name}</h3><small>{count.toLocaleString()} companies</small></span><span className="material-symbols-outlined category-arrow">arrow_forward</span></Link>;})}</div>
    </div></section>
    <section className="section"><div className="container activity-layout">
      <div className="trending-panel"><div className="trending-heading"><div><h2>Most reviewed</h2><p>Ranked by recorded review counts.</p></div></div>
        {directoryError?<div className="empty-state" role="alert">{directoryError}</div>:directoryCompanies.length?<div className="trending-list">{directoryCompanies.slice(0,3).map(c=><Link to={`/company/${c.slug}`} className="trending-company" key={c.slug}><span className={`trending-logo trend-${c.mark}`}><CompanyMark company={c}/></span><span className="trending-copy"><b>{c.name}</b><small>{c.reviews.toLocaleString()} reviews · {c.verifiedReviewCount.toLocaleString()} verified experiences</small></span><Stars rating={c.rating}/></Link>)}</div>:<div className="empty-state">No companies are listed yet.</div>}
      </div>
      <div className="reviews-carousel">
        <div className="carousel-heading"><div><h2>Recently reviewed</h2><p>Published customer experiences from the directory.</p></div>{reviewSlides.length>1&&<div className="carousel-controls"><span>{carouselSlide*2+1}–{Math.min(recentReviews.length,carouselSlide*2+2)} of {recentReviews.length}</span><button type="button" onClick={()=>showSlide(carouselSlide-1)} aria-label="Previous reviews"><span className="material-symbols-outlined">chevron_left</span></button><button type="button" onClick={()=>showSlide(carouselSlide+1)} aria-label="Next reviews"><span className="material-symbols-outlined">chevron_right</span></button></div>}</div>
        {reviewsError?<div className="empty-state" role="alert">{reviewsError}</div>:reviewSlides.length?<div className="review-slide-grid">{reviewSlides[carouselSlide]?.map(review=><article className="carousel-review" key={review.id}>
          <div className="carousel-review-top"><Stars rating={review.rating}/><Link to="/trust#verification-labels" className={review.verified?'verified-chip':'unverified-chip'}>{review.verified?'Verified':'Unverified'}</Link></div>
          <div className="carousel-review-copy"><h3>{review.title}</h3><p>{review.body}</p></div>
          <div className="carousel-review-author"><div className="avatar">{review.initials}</div><div><b>{review.name}</b><small>on <Link to={`/company/${review.slug}`}>{review.company}</Link> · {review.date}</small></div><Link className="review-company-link" to={`/company/${review.slug}`} aria-label={`${review.company} profile`}><CompanyMark company={{mark:review.company_mark}}/></Link></div>
        </article>)}</div>:<div className="empty-state">No reviews have been published yet.</div>}
        {reviewSlides.length>1&&<div className="carousel-dots" aria-label="Review pages">{reviewSlides.map((_,index)=><button type="button" key={index} className={carouselSlide===index?'active':''} onClick={()=>showSlide(index)} aria-label={`Show reviews ${index*2+1} and ${Math.min(recentReviews.length,index*2+2)}`}/>)}</div>}
      </div>
    </div></section>
    <section className="section alt how-section" id="how-it-works"><div className="container how-layout">
      <div className="how-visual"><img src="https://lh3.googleusercontent.com/aida/ALJJyrAN2mp7R0YljGl1mm4IDzs9MCZBsK7cK7JOuA8XPxT-AsoPKLmnmhaF8R6ifcY4B-6tDbhN7o1oA_qVr1jBiRC_A1gD6P-Tj5PEwft16ojlSw8fKrEtcLLG-D2sOVWEs0cIaKuBW90w5AAaeLXDqhjTu81gLkTquXZysPrbxdJFnyIMUEsIs89qwMuWlkkQqb6FW7RpRhjGPVGyBVEgvP36a19U0gWSSKKpwDNZmkLktGpzSky-2ChP2lT6q_o" alt="Consumer comparing company reviews before making a decision" loading="lazy"/><div className="how-proof"><div><b>Independent</b><small>Consumer-first reviews</small></div><div><b>Transparent</b><small>Public business replies</small></div><div><b>Open</b><small>Positive and critical views</small></div></div></div>
      <div className="how-content"><span className="section-eyebrow"><span className="material-symbols-outlined">auto_stories</span>How Verity works</span><h2>Why independent customer experiences matter</h2><p className="how-intro">Every brand looks polished on its own checkout page. Verity preserves the unfiltered record—how a business handles delays, honors warranties, and responds when expectations aren’t met.</p>
        <div className="how-steps">{[['Find a company','Search by brand name, website domain, or industry category.'],['Read real outcomes','Filter by verified orders, star ratings, and public company replies.'],['Share your own','Publish your experience with optional order proof.']].map(([title,copy],index)=><div className="how-step" key={title}><span>{index+1}</span><div><h3>{title}</h3><p>{copy}</p></div></div>)}</div>
        <Link className="text-link" to="/explore">Start exploring companies <span className="material-symbols-outlined">arrow_forward</span></Link>
      </div>
    </div></section>
    <section className="section verification-section" id="trust-standards"><div className="container verification-layout">
      <div className="verification-intro"><span className="section-eyebrow"><span className="material-symbols-outlined">verified_user</span>Review integrity</span><h2>How Verity verifies reviews</h2><p>Reviews can be assessed for order evidence, suspicious activity, and changes to their public history.</p>
        <div className="verification-tabs">{[
          ['order','01 · Receipt & order matching','Attach an order ID to support a verified badge without sharing payment details.','receipt_long'],
          ['spam','02 · Automated safety checks','Reviews are screened for suspicious patterns before they are published.','shield'],
          ['lock','03 · Public review history','Businesses can respond publicly; they cannot alter a customer’s published review.','lock']
        ].map(([id,title,copy,icon])=><button type="button" key={id} className={`verification-tab ${verificationStep===id?'active':''}`} onClick={()=>setVerificationStep(id)}><span className="verification-tab-head"><b>{title}</b><span className="material-symbols-outlined">{icon}</span></span><span className="verification-tab-copy">{copy}</span></button>)}</div>
      </div>
      <div className="audit-card"><div className="audit-header"><div className="audit-company"><CompanyMark company={{mark:recentReviews[0]?.company_mark}}/><div><b>{recentReviews[0]?.company||'Review integrity overview'}</b><small>{recentReviews[0]?'Most recently published review':'No published review is available yet'}</small></div></div>{recentReviews[0]&&<Link to="/trust#verification-labels" className={recentReviews[0].verified?'verified-chip':'unverified-chip'}>{recentReviews[0].verified?'Verified':'Unverified'}</Link>}</div>
        {recentReviews[0]?<div className="audit-review"><div><Stars rating={recentReviews[0].rating}/><small>{recentReviews[0].name} · {recentReviews[0].date}</small></div><p>“{recentReviews[0].body}”</p></div>:<div className="audit-review"><p>No published customer experiences are available yet.</p></div>}
        <div className="audit-checks">{[
          ['order','receipt_long','Verification status','Shown when confirmed'],
          ['spam','shield','Review status','Shown on each published review'],
          ['lock','lock','Public review record','Published experiences']
        ].map(([id,icon,label,status])=><div key={id} className={`audit-check ${verificationStep===id?'active':''}`}><span className="material-symbols-outlined">{verificationStep===id?'check_circle':icon}</span><b>{label}</b><small>{status}</small></div>)}</div>
        <div className="audit-note"><span className="material-symbols-outlined">info</span><p>This panel explains the review process; it does not represent a live audit or guarantee that a review is verified.</p></div>
      </div>
    </div></section>
    <section className="section cta-section"><div className="container cta-grid"><div className="cta blue"><h2>Share your customer experience</h2><p>One honest review can help thousands of consumers choose confidently.</p><Link className="btn white" to="/write-a-review">Write a review</Link></div><div className="cta pale"><h2>Build trust through transparency.</h2><p>See how public company profiles and customer reviews appear on Verity.</p><Link className="btn primary" to="/for-businesses">For businesses</Link></div></div></section>
  </>;
}

function CompanyCard({ company }) {
  return <Link to={`/company/${company.slug}`} className="company-card-home">
    <div className="card-top"><div className="card-company"><CompanyMark company={company}/><div><h3>{company.name}</h3><p>{company.category}</p></div></div>{company.claimed && <span className="verified-chip"><span className="material-symbols-outlined">domain_verification</span>Claimed</span>}</div>
    <div className="card-bottom"><Stars rating={company.rating}/><span>{company.reviews.toLocaleString()} reviews</span></div>
  </Link>;
}

function ExplorePage() {
  const [params, setParams] = useSearchParams();
  const query=params.get('q')||'';
  const scope=params.get('scope')||'companies';
  const intent=parseDiscoveryQuery(query);
  const category=params.get('category')||intent.category||'all';
  const location=params.get('location')||intent.location||'all';
  const rating=Number(params.get('minRating'))||0;
  const minReviews=Number(params.get('minReviews'))||0;
  const verifiedOnly=params.get('verifiedOnly')==='true';
  const claimed=params.get('claimedOnly')==='true';
  const sort=params.get('sort')||intent.sort;
  const [draftQuery,setDraftQuery]=useState(query);
  const [searchFocused,setSearchFocused]=useState(false);
  const [searchData,setSearchData]=useState({companies:[],categories:[],categorySuggestions:[],locations:[],intent:{}});
  const [searchLoading,setSearchLoading]=useState(false);
  const [searchError,setSearchError]=useState('');
  const [filtersOpen,setFiltersOpen]=useState(false);
  const suggestions=useDiscoverySuggestions(draftQuery,searchFocused,scope);
  useEffect(()=>{setDraftQuery(query);},[query]);
  useEffect(()=>{
    let active=true;
    const timer=window.setTimeout(()=>{
      setSearchLoading(true);
      setSearchError('');
      searchCompanies({
        q:query,
        scope,
        category,
        location,
        minRating:rating,
        minReviews,
        verifiedOnly,
        claimedOnly:claimed,
        sort
      }).then(result=>{if(active)setSearchData(result);})
        .catch(error=>{if(active)setSearchError(error.message);})
        .finally(()=>{if(active)setSearchLoading(false);});
    },120);
    return ()=>{active=false;window.clearTimeout(timer);};
  },[query,scope,category,location,rating,minReviews,verifiedOnly,claimed,sort]);
  function updateParam(key,value){
    const next=new URLSearchParams(params);
    next.set(key,String(value));
    setParams(next);
  }
  function search(event){
    event.preventDefault();
    const next=new URLSearchParams(params);
    if(draftQuery.trim())next.set('q',draftQuery.trim());else next.delete('q');
    setParams(next);
    setSearchFocused(false);
  }
  function reset(){setDraftQuery('');setParams({});}
  const results=searchData.companies.map(mapCompanyRecord);
  const totalResults=Number(results[0]?.total_count)||0;
  const categoriesForFilter=[...new Set([...searchData.categories.map(item=>item.category),category!=='all'?category:''].filter(Boolean))];
  const locationsForFilter=[...new Set([...searchData.locations,location!=='all'?location:''].filter(Boolean))];
  const activeFilters=(category!=='all'?1:0)+(rating?1:0)+(minReviews?1:0)+(location!=='all'?1:0)+(verifiedOnly?1:0)+(claimed?1:0);
  return <main className="page-main explore-page">
    <section className="page-search"><div className="container">
      <nav className="breadcrumb" aria-label="Breadcrumb"><Link to="/">Home</Link><span className="material-symbols-outlined">chevron_right</span><b>Explore companies</b></nav>
      <h1>Discover companies.</h1>
      <p>Compare verified ratings, review distributions, and business response rates.</p>
      <div className="discovery-search-wrap">
        <form className="discover-search" onSubmit={search}>
          <div className="search-field"><span className="material-symbols-outlined search-icon" aria-hidden="true">search</span><input value={draftQuery} onFocus={()=>setSearchFocused(true)} onBlur={()=>window.setTimeout(()=>setSearchFocused(false),120)} onChange={event=>setDraftQuery(event.target.value)} placeholder="Search businesses, industries, or locations..." aria-label="Search companies, categories, or locations"/></div>
          <button className="btn primary" type="submit">Search</button>
        </form>
        {searchFocused&&<SearchSuggestions {...suggestions}/>}
      </div>
    </div></section>
    <section className="section alt explore-section"><div className="container explore-grid">
      <div className="mobile-filter-bar">
        <button type="button" onClick={()=>setFiltersOpen(value=>!value)} aria-expanded={filtersOpen}>
          <span className="material-symbols-outlined" aria-hidden="true">tune</span>Filters{activeFilters>0&&<b>{activeFilters}</b>}
        </button>
        <span>{totalResults} {totalResults===1?'company':'companies'}</span>
      </div>
      <aside className={`filters ${filtersOpen?'filters-open':''}`}>
        <div className="filter-head"><h2>Filters</h2><button type="button" onClick={reset}>Reset all</button></div>
        <label>Industry / Category<select value={category} onChange={event=>updateParam('category',event.target.value)}><option value="all">All categories</option>{categoriesForFilter.map(value=><option key={value}>{value}</option>)}</select></label>
        <div><b>Minimum rating</b><div className="rating-filters">{[0,3.5,4,4.5].map(value=><button type="button" key={value} className={rating===value?'active':''} aria-pressed={rating===value} onClick={()=>updateParam('minRating',value)}>{value===0?'Any':`${value.toFixed(1)}+ ★`}</button>)}</div></div>
        <label>Minimum reviews<select value={minReviews} onChange={event=>updateParam('minReviews',event.target.value)}><option value={0}>Any review count</option><option value={10}>10+ reviews</option><option value={50}>50+ reviews</option><option value={100}>100+ reviews</option><option value={1000}>1,000+ reviews</option></select></label>
        <label>Location<select value={location} onChange={event=>updateParam('location',event.target.value)}><option value="all">All regions</option>{locationsForFilter.map(value=><option key={value}>{value}</option>)}</select></label>
        <div className="filter-checks">
          <label className="check-row"><span>Verified customer experiences</span><input type="checkbox" checked={verifiedOnly} onChange={event=>updateParam('verifiedOnly',event.target.checked)}/></label>
          <label className="check-row"><span>Claimed business profile</span><input type="checkbox" checked={claimed} onChange={event=>updateParam('claimedOnly',event.target.checked)}/></label>
        </div>
      </aside>
      <div className="results">
        <div className="result-toolbar">
          <p>Showing <b>{totalResults}</b> {totalResults===1?'company':'companies'}{searchData.intent?.sort==='trusted'?' · ranked by verified experiences':searchData.intent?.sort==='highest'?' · ranked by rating':''}</p>
          <label>Sort by:<select value={sort} onChange={event=>updateParam('sort',event.target.value)}><option value="relevance">Relevance</option><option value="highest">Top rated</option><option value="most">Most reviewed</option><option value="trusted">Most verified experiences</option></select></label>
        </div>
        {searchError?<div className="empty-state" role="alert"><h3>Search is unavailable</h3><p>{searchError}</p></div>:searchLoading?<div className="empty-state" role="status">Searching the company directory…</div>:results.length ? results.map(c=><article className="company-row" key={c.slug}>
          <div className="row-company"><CompanyMark company={c}/><div>
            <div className="row-title"><h3>{c.name}</h3>{c.claimed?<Link to="/trust#identity-verification" className="verified-chip"><span className="material-symbols-outlined" aria-hidden="true">verified</span>Claimed</Link>:<span className="unclaimed">Unclaimed</span>}</div>
            <p>{c.domain} · {c.category} · {c.city}</p><small>{c.description}</small><small className="company-search-evidence">{c.reviews.toLocaleString()} reviews · {c.verifiedReviewCount.toLocaleString()} verified experiences</small>
          </div></div>
          <div className="row-rating"><Stars rating={c.rating}/><Link className={c.claimed?'btn primary':'btn'} to={`/company/${c.slug}`}>View company</Link></div>
        </article>) : <div className="empty-state">
          <span className="material-symbols-outlined" aria-hidden="true">search_off</span><h3>No matching companies found</h3><p>Try broadening your search or clearing active filters.</p><button className="btn primary" onClick={reset}>Reset all filters</button>
        </div>}
      </div>
    </div></section>
  </main>;
}

function CategoryPage() {
  const { slug } = useParams();
  const navigate=useNavigate();
  const categoryNames={'home-living':'Home & Living','electronics-technology':'Electronics & Technology','financial-services':'Financial Services','shopping-fashion':'Shopping & Fashion','travel-hospitality':'Travel & Hospitality','food-restaurants':'Food & Restaurants','health-wellness':'Health & Wellness','professional-services':'Professional Services'};
  const name=categoryNames[slug]||slug?.replaceAll('-',' ').replace(/\b\w/g,letter=>letter.toUpperCase())||'Companies';
  const [query,setQuery]=useState('');
  const [records,setRecords]=useState([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');
  useEffect(()=>{
    let active=true;
    setLoading(true);
    setError('');
    searchCompanies({category:name,sort:'highest'})
      .then(result=>{if(active)setRecords(result.companies.map(mapCompanyRecord));})
      .catch(reason=>{if(active)setError(reason.message);})
      .finally(()=>{if(active)setLoading(false);});
    return ()=>{active=false;};
  },[name]);
  function submitSearch(event){
    event.preventDefault();
    const params=new URLSearchParams({category:name});
    if(query.trim())params.set('q',query.trim());
    navigate(`/explore?${params}`);
  }
  return <main className="page-main"><section className="page-search"><div className="container"><nav className="breadcrumb"><Link to="/">Home</Link><span className="material-symbols-outlined" aria-hidden="true">chevron_right</span><b>{name}</b></nav><h1>{name}</h1><p>Explore customer experiences and compare companies in this category.</p><form className="discover-search" onSubmit={submitSearch}><div className="search-field"><span className="material-symbols-outlined search-icon" aria-hidden="true">search</span><input value={query} onChange={event=>setQuery(event.target.value)} placeholder={`Search within ${name}...`} aria-label={`Search within ${name}`}/></div><button className="btn primary" type="submit">Search</button></form></div></section><section className="section alt"><div className="container"><div className="section-heading"><h2>Popular businesses</h2></div>{error?<div className="empty-state" role="alert">{error}</div>:loading?<div className="empty-state" role="status">Loading listed companies…</div>:records.length?<div className="company-grid">{records.map(company=><CompanyCard key={company.slug} company={company}/>)}</div>:<div className="empty-state">No companies are listed in this category yet.</div>}</div></section></main>;
}

function CompanyPage() {
  const { slug }=useParams();
  const [company,setCompany]=useState(null);
  const [reviews,setReviews]=useState([]);
  const [loading,setLoading]=useState(true);
  const [loadError,setLoadError]=useState('');
  const [follow,setFollow]=useState(false);
  const [method,setMethod]=useState(false);
  const [filter,setFilter]=useState('all');
  const [starFilter,setStarFilter]=useState(0);
  const [search,setSearch]=useState('');
  const [sort,setSort]=useState('recent');
  const [helpful,setHelpful]=useState({});
  const [report,setReport]=useState(null);
  useEffect(()=>{
    let active=true;
    setLoading(true);
    setLoadError('');
    Promise.all([getCompany(slug),getCompanyReviews(slug)])
      .then(([companyRecord,reviewRecords])=>{
        if(!active)return;
        setCompany(mapCompanyRecord(companyRecord));
        setReviews(reviewRecords.map(mapReviewRecord));
      })
      .catch(error=>{if(active)setLoadError(error.message);})
      .finally(()=>{if(active)setLoading(false);});
    return ()=>{active=false;};
  },[slug]);
  let visible=reviews.filter(review=>(filter==='all'||(filter==='verified'&&review.verified)||(filter==='positive'&&review.rating>=4)||(filter==='critical'&&review.rating<=3))&&(!starFilter||review.rating===starFilter)&&(!search||`${review.title} ${review.body} ${review.theme} ${review.product}`.toLowerCase().includes(search.toLowerCase())));
  if(sort==='helpful') visible=[...visible].sort((a,b)=>b.helpful-a.helpful);
  const distribution=[5,4,3,2,1].map(stars=>{
    const count=reviews.filter(review=>review.rating===stars).length;
    return [stars,reviews.length?Math.round(count/reviews.length*100):0,count];
  });
  const hasReviewFilters=filter!=='all'||starFilter>0||Boolean(search);
  function clearReviewFilters(){setFilter('all');setStarFilter(0);setSearch('');}
  if(loading)return <main className="page-main company-page"><div className="section container"><div className="empty-state" role="status">Loading company profile…</div></div></main>;
  if(loadError||!company)return <main className="page-main company-page"><div className="section container"><div className="empty-state" role="alert"><h2>Company profile unavailable</h2><p>{loadError||'Company not found.'}</p><Link className="btn primary" to="/explore">Back to companies</Link></div></div></main>;
  return <main className="page-main company-page">
    <section className="company-header"><div className="container">
      <nav className="breadcrumb" aria-label="Breadcrumb"><Link to="/">Home</Link><span className="material-symbols-outlined">chevron_right</span><Link to="/explore">{company.category}</Link><span className="material-symbols-outlined">chevron_right</span><b>{company.name}</b></nav>
      <div className="company-header-row">
        <div className="company-heading"><CompanyMark company={company} large/><div>
          <div className="row-title"><h1>{company.name}</h1>{company.claimed&&<span className="verified-chip"><span className="material-symbols-outlined" aria-hidden="true">verified</span>Claimed business</span>}</div>
          <p>
            <a href={`https://${company.domain}`} target="_blank" rel="noreferrer"><span>{company.domain}</span><span className="material-symbols-outlined" aria-hidden="true">open_in_new</span></a>
            <span>{company.category}</span>
            <span className="company-location"><span className="material-symbols-outlined" aria-hidden="true">location_on</span>{company.city}</span>
          </p>
        </div></div>
        <div className="company-actions">
          <button type="button" className={`btn ${follow?'active-follow':''}`} onClick={()=>setFollow(value=>!value)} aria-pressed={follow}><span className="material-symbols-outlined" aria-hidden="true">{follow?'bookmark':'bookmark_border'}</span>{follow?'Following':'Follow company'}</button>
          <Link className="btn primary" to={`/write-a-review?company=${company.slug}`}><span className="material-symbols-outlined" aria-hidden="true">rate_review</span>Write a review</Link>
        </div>
      </div>
    </div></section>
    <section className="section alt company-profile-section"><div className="container company-layout">
      <div className="company-main">
        <div className="card rating-overview">
          <div className="rating-main">
            <div className="company-score"><strong>{company.rating.toFixed(1)}</strong><span>/ 5</span></div>
            <Stars rating={company.rating} size="large" showValue={false}/>
            <b>{company.rating>=4.5?'Excellent':company.rating>=4?'Great':company.rating>=3?'Good':company.reviews?'Needs improvement':'Not yet rated'}</b>
            <small>Based on {company.reviews.toLocaleString()} reviews</small>
          </div>
          <div className="distribution" aria-label="Rating distribution">
            {distribution.map(([stars,percent,count])=><button type="button" className={`dist-row ${starFilter===stars?'active':''}`} key={stars} onClick={()=>setStarFilter(value=>value===stars?0:stars)} aria-pressed={starFilter===stars}>
              <span>{stars} {stars===1?'star':'stars'}</span><span className="dist-track"><i style={{width:`${percent}%`}}/></span><b>{percent}% · {count.toLocaleString()}</b>
            </button>)}
          </div>
          <div className="method">
            <div className="method-head"><span className="material-symbols-outlined" aria-hidden="true">calculate</span><b>How this rating is calculated</b><button type="button" onClick={()=>setMethod(value=>!value)} aria-expanded={method}>{method?'Hide':'View verification methodology'}</button></div>
            {method&&<p>The profile displays the rating and review count stored for this business. This version does not recalculate ratings from individual reviews or apply verified-purchase weighting. <Link to="/trust#ratings">Read the rating and verification methodology</Link>.</p>}
          </div>
        </div>

        <div className="card insights">
          <div className="card-title"><span className="material-symbols-outlined" aria-hidden="true">rate_review</span><h2>Published review activity</h2></div>
          <p className="company-review-summary">{reviews.length.toLocaleString()} published review details are available for this profile, including {reviews.filter(review=>review.verified).length.toLocaleString()} verified experiences.</p>
        </div>

        <div className="review-toolbar" id="company-reviews">
          <div className="review-tabs" role="tablist" aria-label="Filter customer reviews">{[['all','All reviews'],['verified','Verified experiences'],['positive','Positive (4–5★)'],['critical','Critical (1–3★)']].map(([id,label])=><button type="button" role="tab" aria-selected={filter===id} key={id} className={filter===id?'active':''} onClick={()=>setFilter(id)}>{label}</button>)}</div>
          <div className="review-search-sort">
            <div className="search-field"><span className="material-symbols-outlined search-icon" aria-hidden="true">search</span><input value={search} onChange={event=>setSearch(event.target.value)} placeholder="Search reviews (e.g. delivery, oak, warranty)..." aria-label="Search reviews"/></div>
            <select value={sort} onChange={event=>setSort(event.target.value)} aria-label="Sort reviews"><option value="recent">Most recent</option><option value="helpful">Most helpful</option></select>
          </div>
          <div className="review-meta-toolbar">
            <p>Showing {visible.length?`1–${visible.length}`:'0'} of {reviews.length} published reviews</p>
            <div>
              {hasReviewFilters&&<button type="button" className="clear-review-filters" onClick={clearReviewFilters}><span className="material-symbols-outlined" aria-hidden="true">close</span>Clear filters</button>}
            </div>
          </div>
        </div>
        {visible.length ? <div className="reviews-list">{visible.map(review=><article className="card review-card" key={review.id}>
          <div className="review-head">
            <div className="reviewer"><div className="avatar">{review.initials}</div><div><b>{review.name}</b><small>{review.product} experience</small></div></div>
            <div className="review-date"><Link to="/trust#verification-labels" className={review.verified?'verified-chip':'unverified'}>{review.verified?<><span className="material-symbols-outlined" aria-hidden="true">verified</span>Verified experience</>:'Unverified review'}</Link><small>{review.date}</small></div>
          </div>
          <Stars rating={review.rating}/><h3><Link className="review-detail-title" to={`/company/${company.slug}/reviews/${encodeURIComponent(review.id)}`}>{review.title||'Customer experience'}</Link></h3><p>{review.body}</p>
          <footer>
            <Link className="review-detail-link" to={`/company/${company.slug}/reviews/${encodeURIComponent(review.id)}`}>Read full review<span className="material-symbols-outlined" aria-hidden="true">arrow_forward</span></Link>
            <div className="review-card-actions">
              <button type="button" onClick={()=>setHelpful(value=>({...value,[review.id]:!value[review.id]}))} aria-pressed={Boolean(helpful[review.id])}><span className="material-symbols-outlined" aria-hidden="true">thumb_up</span>Helpful ({review.helpful+(helpful[review.id]?1:0)})</button>
              <button type="button" onClick={()=>setReport(review)}><span className="material-symbols-outlined" aria-hidden="true">flag</span>Report review</button>
            </div>
          </footer>
        </article>)}</div> : <div className="empty-state review-empty-state">
          <span className="material-symbols-outlined" aria-hidden="true">filter_list_off</span><h3>No reviews match these filters</h3><p>Try clearing one of your active filters or searching a different keyword.</p><button className="btn primary" onClick={clearReviewFilters}>Reset all filters</button>
        </div>}
      </div>
      <aside className="company-sidebar">
        <div className="card company-about-card">
          <div className="company-about-mark"><CompanyMark company={company}/></div>
          <div className="company-about-copy"><span>Business profile</span><h2>About {company.name}</h2><p>{company.description}</p></div>
          <dl>
            <div><dt>Website</dt><dd><a href={`https://${company.domain}`} target="_blank" rel="noreferrer">{company.domain}<span className="material-symbols-outlined" aria-hidden="true">open_in_new</span></a></dd></div>
            <div><dt>Category</dt><dd>{company.category}</dd></div>
            <div><dt>Location</dt><dd>{company.city}</dd></div>
            <div><dt>Profile status</dt><dd>{company.claimed?'Claimed':'Unclaimed'}</dd></div>
          </dl>
          <Link className="btn primary" to={`/write-a-review?company=${company.slug}`}>Write a review for {company.name}</Link>
        </div>
      </aside>
    </div></section>
    {report&&<div className="modal-backdrop" role="presentation" onMouseDown={()=>setReport(null)}><div className="modal" role="dialog" aria-modal="true" onMouseDown={event=>event.stopPropagation()}><h2>Report this review</h2><p>Tell us why this review may violate the community guidelines.</p><select defaultValue=""><option value="" disabled>Select a reason</option><option>Spam or advertising</option><option>Off-topic</option><option>Personal information</option><option>Harassment</option></select><div className="modal-actions"><button className="btn" onClick={()=>setReport(null)}>Cancel</button><button className="btn primary" onClick={()=>setReport(null)}>Submit report</button></div></div></div>}
  </main>;
}

function ReviewDetailPage() {
  const { slug, reviewId } = useParams();
  const [detail, setDetail] = useState({ company: null, review: null, related: [], loading: true, error: '' });
  const [votedHelpful, setVotedHelpful] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportPrepared, setReportPrepared] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [shareError, setShareError] = useState('');
  const [activeMedia, setActiveMedia] = useState(0);
  const [mediaOpen, setMediaOpen] = useState(false);
  const media = publicReviewMedia(detail.review);
  const review = detail.review;
  const company = detail.company;
  const helpfulStorageKey = `verity-review-helpful:${slug}:${reviewId}`;
  const shareUrl = typeof window === 'undefined' ? '' : window.location.href;

  useEffect(() => {
    let active = true;
    setDetail({ company: null, review: null, related: [], loading: true, error: '' });
    Promise.all([getCompany(slug), getCompanyReviews(slug)])
      .then(([companyRecord, reviewRecords]) => {
        if (!active) return;
        const matched = reviewRecords.find(record => String(record.id) === String(reviewId));
        if (!matched) {
          setDetail({ company: mapCompanyRecord(companyRecord), review: null, related: [], loading: false, error: '' });
          return;
        }
        const currentReview = mapReviewRecord(matched);
        const related = reviewRecords.filter(record => String(record.id) !== String(reviewId)).slice(0, 3).map(mapReviewRecord);
        setDetail({ company: mapCompanyRecord(companyRecord), review: currentReview, related, loading: false, error: '' });
      })
      .catch(error => {
        if (active) setDetail({ company: null, review: null, related: [], loading: false, error: error.message || 'Review details could not be loaded.' });
      });
    return () => { active = false; };
  }, [slug, reviewId]);

  useEffect(() => {
    setActiveMedia(0);
    setReportOpen(false);
    setReportPrepared(false);
    setShareOpen(false);
    setMediaOpen(false);
    try {
      setVotedHelpful(window.localStorage.getItem(helpfulStorageKey) === 'true');
    } catch {
      setVotedHelpful(false);
    }
  }, [helpfulStorageKey]);

  function toggleHelpful() {
    const next = !votedHelpful;
    setVotedHelpful(next);
    try {
      if (next) window.localStorage.setItem(helpfulStorageKey, 'true');
      else window.localStorage.removeItem(helpfulStorageKey);
    } catch {
      // Keep the vote usable for this page view when browser storage is unavailable.
    }
  }

  async function shareReview() {
    setShareError('');
    if (navigator.share) {
      try {
        await navigator.share({ title: review.title || `Review of ${company.name}`, url: shareUrl });
        return;
      } catch (error) {
        if (error?.name === 'AbortError') return;
        setShareError('Sharing is unavailable here. You can copy the review link instead.');
      }
    }
    setShareOpen(true);
  }

  async function copyReviewLink() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setShareError('Review link copied.');
    } catch {
      setShareError('Copy is unavailable here. Select and copy the link above.');
    }
  }

  function prepareReport(event) {
    event.preventDefault();
    if (!reportReason) return;
    setReportPrepared(true);
  }

  const aspects = reviewAspectRatings(review?.aspect_ratings);
  const hasAspectRating = value => value !== null && value !== undefined && value !== '' && Number.isFinite(Number(value)) && Number(value) >= 1 && Number(value) <= 5;
  const aspectLabels = [
    ['quality', 'Product or service quality'],
    ['value', 'Value for money'],
    ['delivery', 'Delivery reliability'],
    ['support', 'Customer support'],
    ['refund', 'Refund and return experience']
  ];
  const strengths = reviewTextList(review?.strengths);
  const concerns = reviewTextList(review?.concerns);
  const experienceDate = formatReviewDetailDate(review?.experience_date);
  const publishedDate = formatReviewDetailDate(review?.created_at);
  const mediaItem = media[activeMedia];

  if (detail.loading) return <main className="page-main review-detail-page"><div className="container review-detail-state" role="status"><span className="material-symbols-outlined" aria-hidden="true">hourglass_top</span><h1>Loading review</h1><p>Fetching the customer experience and business profile.</p></div></main>;
  if (detail.error) return <main className="page-main review-detail-page"><div className="container review-detail-state" role="alert"><span className="material-symbols-outlined" aria-hidden="true">error_outline</span><h1>Review details unavailable</h1><p>{detail.error}</p><Link className="btn primary" to={`/company/${slug}`}>Back to business profile</Link></div></main>;
  if (!company || !review) return <main className="page-main review-detail-page"><div className="container review-detail-state" role="status"><span className="material-symbols-outlined" aria-hidden="true">rate_review</span><h1>Review not found</h1><p>This review may have been removed or is not part of this business profile.</p><Link className="btn primary" to={`/company/${slug}`}>View business profile</Link></div></main>;

  return <main className="page-main review-detail-page">
    <section className="review-detail-hero"><div className="container">
      <nav className="breadcrumb" aria-label="Breadcrumb"><Link to="/">Home</Link><span className="review-detail-chevron" aria-hidden="true">›</span><Link to={`/company/${company.slug}`}>{company.name}</Link><span className="review-detail-chevron" aria-hidden="true">›</span><b>Review details</b></nav>
      <span className="review-detail-eyebrow">CUSTOMER EXPERIENCE</span>
      <h1>{review.title || `A ${review.rating}-star experience`}</h1>
      <div className="review-detail-heading-meta"><Stars rating={review.rating}/><b>{Number.isFinite(review.rating)?`${review.rating.toFixed(1)} out of 5`:'Rating not available'}</b><Link to="/trust#verification-labels">{review.verified?'Customer relationship verified':'Customer relationship not verified'}</Link></div>
    </div></section>
    <section className="section alt review-detail-section"><div className="container review-detail-layout">
      <div className="review-detail-main">
        <article className="card review-detail-story">
          <div className="review-detail-author">
            <div className="avatar" aria-hidden="true">{review.initials || 'AR'}</div>
            <div><b>{review.name}</b><small>Customer reviewer</small></div>
            <Link to="/trust#verification-labels" className={review.verified?'verified-chip':'unclaimed'}>{review.verified?'Customer relationship verified':'Not verified'}</Link>
          </div>
          <div className="review-detail-dates">
            <div><span>Experience date</span><b>{experienceDate}</b></div>
            <div><span>Published</span><b>{publishedDate}</b></div>
            <div><span>Purchase channel</span><b>{review.purchase_channel || 'Not provided'}</b></div>
          </div>
          <div className="review-detail-copy"><p>{review.body || 'The reviewer did not add written details.'}</p></div>
          {review.verified&&<p className="review-detail-explainer"><span className="material-symbols-outlined" aria-hidden="true">verified_user</span>Purchase verification supports a customer relationship. It does not confirm the accuracy of every statement in this review.</p>}
          <div className="review-detail-actions">
            <button type="button" className={votedHelpful?'active':''} onClick={toggleHelpful} aria-pressed={votedHelpful}><span className="material-symbols-outlined" aria-hidden="true">thumb_up</span>Helpful ({Math.max(0, Number(review.helpful_count) || 0) + (votedHelpful?1:0)})</button>
            <button type="button" onClick={shareReview}><span className="material-symbols-outlined" aria-hidden="true">share</span>Share</button>
            <button type="button" onClick={()=>{setReportOpen(true);setReportPrepared(false);setReportReason('');}}><span className="material-symbols-outlined" aria-hidden="true">flag</span>Report</button>
          </div>
          <p className="review-detail-local-note">Helpful votes and reports are local preview interactions; they are not sent to VERITY.</p>
        </article>

        <section className="card review-detail-card">
          <div className="review-detail-section-heading"><div><span className="review-detail-eyebrow">EXPERIENCE BREAKDOWN</span><h2>Ratings by experience area</h2></div></div>
          {aspectLabels.some(([key])=>hasAspectRating(aspects[key]))?<div className="review-aspect-list">{aspectLabels.filter(([key])=>hasAspectRating(aspects[key])).map(([key,label])=><div className="review-aspect-row" key={key}><span>{label}</span><div className="review-aspect-stars" aria-label={`${label}: ${aspects[key]} out of 5`}>{[1,2,3,4,5].map(star=><span key={star} className={star<=Number(aspects[key])?'filled':''} aria-hidden="true">★</span>)}</div><b>{Number(aspects[key]).toFixed(1)}</b></div>)}</div>:<p className="review-detail-empty">No category-specific ratings were provided for this review.</p>}
        </section>

        {(strengths.length>0||concerns.length>0)&&<section className="card review-detail-card">
          <div className="review-detail-section-heading"><div><span className="review-detail-eyebrow">CUSTOMER-REPORTED</span><h2>Strengths and concerns</h2></div></div>
          <div className="review-reported-grid">
            {strengths.length>0&&<div className="review-reported-strengths"><h3>Strengths</h3><ul>{strengths.map((item,index)=><li key={`${item}-${index}`}>{item}</li>)}</ul></div>}
            {concerns.length>0&&<div className="review-reported-concerns"><h3>Concerns</h3><ul>{concerns.map((item,index)=><li key={`${item}-${index}`}>{item}</li>)}</ul></div>}
          </div>
        </section>}

        <section className="card review-detail-card review-media-card">
          <div className="review-detail-section-heading"><div><span className="review-detail-eyebrow">SHARED BY THE CUSTOMER</span><h2>Photos and videos</h2></div></div>
          {mediaItem?<div className="review-media-viewer">
            <div className="review-media-stage">
              {mediaItem.type==='video'?<video src={mediaItem.url} controls playsInline aria-label={mediaItem.alt || 'Customer-shared video'}/>:<button type="button" className="review-media-image-button" onClick={()=>setMediaOpen(true)} aria-label="Open customer photo"><img src={mediaItem.url} alt={mediaItem.alt || 'Customer-shared photo'} loading="lazy"/></button>}
              {media.length>1&&<><button type="button" className="review-media-nav previous" aria-label="Previous media" onClick={()=>setActiveMedia(index=>(index-1+media.length)%media.length)}><span className="material-symbols-outlined" aria-hidden="true">chevron_left</span></button><button type="button" className="review-media-nav next" aria-label="Next media" onClick={()=>setActiveMedia(index=>(index+1)%media.length)}><span className="material-symbols-outlined" aria-hidden="true">chevron_right</span></button></>}
            </div>
            <p className="review-media-count">{activeMedia+1} of {media.length} customer-shared {media.length===1?'item':'items'}</p>
          </div>:<p className="review-detail-empty">No customer photos or videos are attached to this review.</p>}
          <p className="review-detail-privacy"><span className="material-symbols-outlined" aria-hidden="true">lock</span>Private invoices, receipts, and purchase documents are never displayed here.</p>
        </section>

        <section className="card review-detail-card review-timeline-card">
          <div className="review-detail-section-heading"><div><span className="review-detail-eyebrow">LIVING REVIEW</span><h2>Experience over time</h2></div></div>
          <ol className="review-timeline"><li><span className="review-timeline-dot"/><div><time>{publishedDate}</time><h3>Original review published</h3><p>{review.title || 'Customer experience'} · {review.rating} out of 5</p></div></li></ol>
          <p className="review-detail-empty">No follow-up experiences or rating changes are available for this review.</p>
        </section>

        <section className="card review-detail-card review-response-card">
          <div className="review-detail-section-heading"><div><span className="review-detail-eyebrow">BUSINESS RESPONSE</span><h2>Response and resolution</h2></div></div>
          <p className="review-detail-empty">No official business response is recorded for this review. Issue-resolution details have not been provided.</p>
        </section>

        {detail.related.length>0&&<section className="review-related-section">
          <div className="review-detail-section-heading"><div><span className="review-detail-eyebrow">MORE CUSTOMER EXPERIENCES</span><h2>Related reviews</h2></div><Link className="text-link" to={`/company/${company.slug}#company-reviews`}>View all reviews</Link></div>
          <div className="review-related-list">{detail.related.map(item=><Link className="card review-related-item" key={item.id} to={`/company/${company.slug}/reviews/${encodeURIComponent(item.id)}`}><div><Stars rating={item.rating}/><b>{item.title || 'Customer experience'}</b><small>{item.name} · {item.date || 'Date not provided'}</small></div><span className="material-symbols-outlined" aria-hidden="true">arrow_forward</span></Link>)}</div>
        </section>}
      </div>

      <aside className="review-detail-sidebar">
        <div className="card review-business-summary">
          <span className="review-detail-eyebrow">BUSINESS PROFILE</span>
          <div className="review-business-title"><CompanyMark company={company}/><div><h2>{company.name}</h2><p>{company.category}</p></div></div>
          <div className="review-business-rating"><Stars rating={company.rating}/><b>{company.rating.toFixed(1)}</b><span>{company.reviews.toLocaleString()} reviews</span></div>
          <Link className="btn" to={`/company/${company.slug}`}>View Business Profile</Link>
          <Link className="text-link" to={`/write-a-review?company=${encodeURIComponent(company.slug)}`}>Write a review</Link>
        </div>
        <div className="card review-verification-summary">
          <h2>About this review</h2>
          <dl>
            <div><dt>Purchase verification</dt><dd><Link to="/trust#verification-labels">{review.verified?'Relationship verified':'Not verified'}</Link></dd></div>
            <div><dt>Evidence status</dt><dd>Not available publicly</dd></div>
            <div><dt>Reviewer contributions</dt><dd>{review.reviewer_contribution_count!==null&&review.reviewer_contribution_count!==undefined&&Number.isFinite(Number(review.reviewer_contribution_count))?Number(review.reviewer_contribution_count).toLocaleString():'Not available'}</dd></div>
          </dl>
          <p>Purchase verification, when present, supports a customer relationship; it does not establish that every claim is accurate. Supporting purchase documents are not available in this public view.</p>
          <p className="review-profile-unavailable">Reviewer profiles and public contribution histories are not available in this preview.</p>
        </div>
      </aside>
    </div></section>

    {shareOpen&&<div className="modal-backdrop" role="presentation" onMouseDown={()=>setShareOpen(false)}><div className="modal review-action-modal" role="dialog" aria-modal="true" aria-labelledby="share-review-title" onMouseDown={event=>event.stopPropagation()}>
      <h2 id="share-review-title">Share this review</h2><p>Copy a link to this customer experience.</p><label htmlFor="review-share-url">Review link</label><input id="review-share-url" className="review-share-url" readOnly value={shareUrl} onFocus={event=>event.target.select()}/>{shareError&&<p className="review-action-status" role="status">{shareError}</p>}<div className="modal-actions"><button className="btn" type="button" onClick={()=>setShareOpen(false)}>Close</button><button className="btn primary" type="button" onClick={copyReviewLink}>Copy link</button></div>
    </div></div>}

    {reportOpen&&<div className="modal-backdrop" role="presentation" onMouseDown={()=>setReportOpen(false)}><div className="modal review-action-modal" role="dialog" aria-modal="true" aria-labelledby="report-review-title" onMouseDown={event=>event.stopPropagation()}>
      {reportPrepared?<><h2 id="report-review-title">Report prepared</h2><p className="review-action-status" role="status">This report has not been sent. Reporting is not connected in this preview.</p><div className="modal-actions"><button className="btn primary" type="button" onClick={()=>setReportOpen(false)}>Done</button></div></>:<form onSubmit={prepareReport}><h2 id="report-review-title">Report this review</h2><p>Choose the concern that best describes the issue. This report stays in the current preview.</p><label htmlFor="review-report-reason">Reason</label><select id="review-report-reason" required value={reportReason} onChange={event=>setReportReason(event.target.value)}><option value="" disabled>Select a reason</option><option value="spam">Spam or advertising</option><option value="personal-information">Personal information</option><option value="harassment">Harassment or hate</option><option value="off-topic">Off-topic content</option><option value="other">Something else</option></select><div className="modal-actions"><button className="btn" type="button" onClick={()=>setReportOpen(false)}>Cancel</button><button className="btn primary" type="submit">Prepare report</button></div></form>}
    </div></div>}

    {mediaOpen&&mediaItem?.type==='image'&&<div className="modal-backdrop review-image-backdrop" role="presentation" onMouseDown={()=>setMediaOpen(false)}><div className="review-image-dialog" role="dialog" aria-modal="true" aria-label="Customer photo viewer" onMouseDown={event=>event.stopPropagation()}><button type="button" className="review-image-close" onClick={()=>setMediaOpen(false)} aria-label="Close photo viewer"><span className="material-symbols-outlined" aria-hidden="true">close</span></button><img src={mediaItem.url} alt={mediaItem.alt || 'Customer-shared photo'}/>{media.length>1&&<div className="review-image-controls"><button type="button" onClick={()=>setActiveMedia(index=>(index-1+media.length)%media.length)} aria-label="Previous photo"><span className="material-symbols-outlined" aria-hidden="true">chevron_left</span></button><span>{activeMedia+1} / {media.length}</span><button type="button" onClick={()=>setActiveMedia(index=>(index+1)%media.length)} aria-label="Next photo"><span className="material-symbols-outlined" aria-hidden="true">chevron_right</span></button></div>}</div></div>}
  </main>;
}

function BusinessPage() {
  const [query, setQuery] = useState('');
  const [lookup, setLookup] = useState({ companies: [], loading: true, searched: false, error: '' });
  const lookupRequest = useRef(0);
  const [workspaceTab, setWorkspaceTab] = useState('reviews');
  const [businessReviews, setBusinessReviews] = useState({ items: [], loading: false, error: '' });
  const [activeReviewId, setActiveReviewId] = useState('');

  useEffect(() => {
    let active = true;
    const request = ++lookupRequest.current;
    searchCompanies({ scope: 'businesses', sort: 'most', limit: 1 })
      .then(result => {
        if (active && request === lookupRequest.current) {
          setLookup({ companies: result.companies.map(mapCompanyRecord), loading: false, searched: false, error: '' });
        }
      })
      .catch(error => {
        if (active && request === lookupRequest.current) {
          setLookup({ companies: [], loading: false, searched: false, error: error.message });
        }
      });
    return () => { active = false; };
  }, []);

  const featuredCompany = lookup.companies[0];
  useEffect(() => {
    if (!featuredCompany) {
      setBusinessReviews({ items: [], loading: false, error: '' });
      setActiveReviewId('');
      return undefined;
    }
    let active = true;
    setBusinessReviews({ items: [], loading: true, error: '' });
    setActiveReviewId('');
    getCompanyReviews(featuredCompany.slug)
      .then(records => {
        if (active) setBusinessReviews({ items: records.map(mapReviewRecord), loading: false, error: '' });
      })
      .catch(error => {
        if (active) setBusinessReviews({ items: [], loading: false, error: error.message });
      });
    return () => { active = false; };
  }, [featuredCompany?.slug]);

  async function findBusiness(event) {
    event.preventDefault();
    const rawQuery = query.trim();
    const domainCandidate = rawQuery.replace(/^https?:\/\//i, '').split('/')[0];
    const searchQuery = /^[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(domainCandidate) ? domainCandidate : rawQuery;
    const request = ++lookupRequest.current;
    setLookup({ companies: [], loading: true, searched: true, error: '' });
    try {
      const result = await searchCompanies({ q: searchQuery, scope: 'businesses', limit: 8 });
      if (request === lookupRequest.current) {
        setLookup({ companies: result.companies.map(mapCompanyRecord), loading: false, searched: true, error: '' });
      }
    } catch (error) {
      if (request === lookupRequest.current) {
        setLookup({ companies: [], loading: false, searched: true, error: error.message });
      }
    }
  }

  const activeBusinessReview = businessReviews.items.find(review => review.id === activeReviewId) || businessReviews.items[0];
  const reviewDistribution = [5, 4, 3, 2, 1].map(stars => {
    const count = businessReviews.items.filter(review => review.rating === stars).length;
    return { stars, count, percent: businessReviews.items.length ? Math.round(count / businessReviews.items.length * 100) : 0 };
  });
  return <main className="page-main business-page">
    <section className="business-hero">
      <div className="container">
        <nav className="breadcrumb" aria-label="Breadcrumb"><Link to="/">Home</Link><span className="material-symbols-outlined" aria-hidden="true">chevron_right</span><b>For businesses</b></nav>
        <div className="business-hero-grid">
          <div className="business-hero-copy">
            <span className="business-eyebrow"><span className="material-symbols-outlined" aria-hidden="true">domain</span>Verity for businesses</span>
            <h1>Make customer experiences part of your public record.</h1>
            <p>See how your business appears in Verity's independent directory. Ratings and review counts come from published customer experiences—not paid placement.</p>
            <form className="business-lookup" onSubmit={findBusiness}>
              <label className="sr-only" htmlFor="business-lookup">Company name or website</label>
              <span className="material-symbols-outlined" aria-hidden="true">language</span>
              <input id="business-lookup" value={query} onChange={event => setQuery(event.target.value)} placeholder="Enter a company name or website" required/>
              <button className="btn primary" type="submit" disabled={lookup.loading}><span className="material-symbols-outlined search-icon" aria-hidden="true">search</span>Find profile</button>
            </form>
            <p className="business-lookup-hint">Only businesses already in the directory appear in search results.</p>
            <div className="business-hero-links"><Link className="text-link" to="/explore">Explore the directory<span className="material-symbols-outlined" aria-hidden="true">arrow_forward</span></Link><Link className="text-link" to="/how-it-works">How Verity works<span className="material-symbols-outlined" aria-hidden="true">arrow_forward</span></Link></div>
          </div>

          <aside className="business-record-card" aria-live="polite">
            <div className="business-record-top"><span><i/>Public company record</span><span className="material-symbols-outlined" aria-hidden="true">public</span></div>
            {lookup.loading&&!featuredCompany?<div className="business-record-empty" role="status">Loading listed businesses…</div>:lookup.error?<div className="business-record-empty business-record-error" role="alert">{lookup.error}</div>:featuredCompany?<div className="business-record-content">
              <div className="business-record-company">
                <CompanyMark company={featuredCompany} large/>
                <div><h2>{featuredCompany.name}</h2><p>{featuredCompany.domain}</p></div>
                <span className={`business-claim-state ${featuredCompany.claimed?'claimed':'unclaimed'}`}>{featuredCompany.claimed?'Claimed':'Public listing'}</span>
              </div>
              <div className="business-record-rating">
                {featuredCompany.reviews>0?<Stars rating={featuredCompany.rating}/>:<span className="business-no-rating">Not yet rated</span>}
                <span>{featuredCompany.reviews.toLocaleString()} published reviews</span>
              </div>
              <div className="business-record-stats">
                <div><span>Verified experiences</span><b>{featuredCompany.verifiedReviewCount.toLocaleString()}</b></div>
                <div><span>Category</span><b>{featuredCompany.category}</b></div>
              </div>
              <p className="business-record-description">{featuredCompany.description||'View the public profile for company details and published customer experiences.'}</p>
              <Link className="business-profile-link" to={`/company/${featuredCompany.slug}`}>View public profile<span className="material-symbols-outlined" aria-hidden="true">arrow_forward</span></Link>
            </div>:lookup.searched?<div className="business-record-empty"><span className="material-symbols-outlined" aria-hidden="true">search_off</span><h2>No matching profile found</h2><p>Search only shows real businesses currently listed in the directory. Try a different name or website.</p></div>:<div className="business-record-empty"><span className="material-symbols-outlined" aria-hidden="true">domain_disabled</span><h2>No public profiles yet</h2><p>When businesses are listed, their published ratings and reviews will appear here.</p><Link to="/explore">Browse the directory</Link></div>}
          </aside>
        </div>
        {lookup.searched&&lookup.companies.length>0&&<section className="business-search-results" aria-live="polite">
          <div><span className="business-section-kicker">Directory results</span><h2>Matching public profiles</h2><p>These results come from Verity's current company directory.</p></div>
          <div className="company-grid">{lookup.companies.map(company=><CompanyCard key={company.slug} company={company}/>)}</div>
        </section>}
      </div>
    </section>

    <section className="business-workspace section alt">
      <div className="container">
        <div className="business-section-heading">
          <span className="business-section-kicker">Public profile workspace</span>
          <h2>Explore the customer record as it appears today.</h2>
          <p>This read-only view uses live directory data. It does not represent a business dashboard or expose private customer information.</p>
        </div>
        <div className="business-workspace-shell">
          <div className="business-workspace-chrome"><div><span className="business-window-dots"><i/><i/><i/></span><span>{featuredCompany?.name||'Public company record'}</span></div><span><span className="material-symbols-outlined" aria-hidden="true">lock</span>Public data · read only</span></div>
          <div className="business-workspace-tabs" role="tablist" aria-label="Public profile data">
            {[['reviews','Published reviews'],['rating','Rating & verification'],['profile','Profile details']].map(([id,label])=><button type="button" role="tab" id={`business-tab-${id}`} aria-selected={workspaceTab===id} aria-controls={`business-panel-${id}`} className={workspaceTab===id?'active':''} key={id} onClick={()=>setWorkspaceTab(id)}>{label}</button>)}
          </div>
          <div className="business-workspace-panel" role="tabpanel" id={`business-panel-${workspaceTab}`} aria-labelledby={`business-tab-${workspaceTab}`}>
            {!featuredCompany?<div className="business-workspace-empty"><span className="material-symbols-outlined" aria-hidden="true">domain_disabled</span><h3>No public company data to preview</h3><p>Search for a listed business above. This preview will only show records found in the directory.</p><Link to="/explore">Browse companies</Link></div>:workspaceTab==='reviews'?<div className="business-review-workspace">
              <div className="business-review-queue">
                <div className="business-workspace-label"><span>Published reviews</span><b>{featuredCompany.reviews.toLocaleString()}</b></div>
                {businessReviews.loading?<p className="business-workspace-message" role="status">Loading published reviews…</p>:businessReviews.error?<p className="business-workspace-message error" role="alert">{businessReviews.error}</p>:businessReviews.items.length?businessReviews.items.slice(0,6).map(review=><button type="button" key={review.id} className={`business-review-option ${activeBusinessReview?.id===review.id?'active':''}`} aria-pressed={activeBusinessReview?.id===review.id} onClick={()=>setActiveReviewId(review.id)}>
                  <span><b>{review.name}</b><small>{review.date}{review.verified?' · Verified experience':''}</small></span><Stars rating={review.rating} showValue={false}/><strong>{review.rating.toFixed(1)}</strong><p>{review.title}</p>
                </button>):<p className="business-workspace-message">There are no published reviews available for this profile yet.</p>}
              </div>
              <div className="business-review-detail">
                {businessReviews.loading?<p className="business-workspace-message" role="status">Loading review details…</p>:businessReviews.error?<p className="business-workspace-message error" role="alert">{businessReviews.error}</p>:activeBusinessReview?<article>
                  <div className="business-review-detail-head"><div><span className="business-workspace-label">Customer experience</span><b>{activeBusinessReview.name}</b></div><Link to="/trust#verification-labels" className={`business-review-status ${activeBusinessReview.verified?'verified':''}`}><span className="material-symbols-outlined" aria-hidden="true">{activeBusinessReview.verified?'verified':'info'}</span>{activeBusinessReview.verified?'Verified experience':'Unverified review'}</Link></div>
                  <Stars rating={activeBusinessReview.rating}/><h3>{activeBusinessReview.title}</h3><p>{activeBusinessReview.body}</p>
                  <div className="business-review-detail-footer"><span>{activeBusinessReview.product} experience · {activeBusinessReview.date}</span><span>Published publicly</span></div>
                </article>:<div className="business-workspace-empty"><span className="material-symbols-outlined" aria-hidden="true">rate_review</span><h3>No published reviews yet</h3><p>When reviews are available, their public details will appear here.</p></div>}
              </div>
            </div>:workspaceTab==='rating'?<div className="business-rating-workspace">
              <div className="business-rating-summary"><span className="business-workspace-label">Overall public rating</span>{featuredCompany.reviews>0?<><strong>{featuredCompany.rating.toFixed(1)}<small> / 5</small></strong><Stars rating={featuredCompany.rating} showValue={false}/></>:<strong className="business-rating-empty">Not yet rated</strong>}<p>Based on {featuredCompany.reviews.toLocaleString()} published reviews.</p></div>
              <div className="business-distribution"><h3>Published review distribution</h3>{reviewDistribution.map(({stars,count,percent})=><div className="business-distribution-row" key={stars}><span>{stars} stars</span><span className="business-distribution-track"><i style={{width:`${percent}%`}}/></span><b>{count.toLocaleString()}</b></div>)}</div>
              <div className="business-verification-summary"><span className="material-symbols-outlined" aria-hidden="true">verified_user</span><div><b>{featuredCompany.verifiedReviewCount.toLocaleString()} verified experiences</b><p>Only reviews recorded as verified are counted here. Other published reviews remain part of the public record.</p></div></div>
            </div>:<div className="business-profile-details">
              <div className="business-profile-details-heading"><CompanyMark company={featuredCompany} large/><div><span className="business-workspace-label">Public company profile</span><h3>{featuredCompany.name}</h3><p>{featuredCompany.description||'No company description is available.'}</p></div></div>
              <dl><div><dt>Website</dt><dd>{featuredCompany.domain||'Not listed'}</dd></div><div><dt>Category</dt><dd>{featuredCompany.category||'Not listed'}</dd></div><div><dt>Location</dt><dd>{featuredCompany.city||featuredCompany.location||'Not listed'}</dd></div><div><dt>Profile status</dt><dd>{featuredCompany.claimed?'Claimed':'Public listing'}</dd></div></dl>
              <Link className="business-profile-link" to={`/company/${featuredCompany.slug}`}>Open public profile<span className="material-symbols-outlined" aria-hidden="true">arrow_forward</span></Link>
            </div>}
          </div>
        </div>
      </div>
    </section>

    <section className="business-integrations section">
      <div className="container business-integrations-grid">
        <div>
          <span className="business-section-kicker">Business integrations</span>
          <h2>Public profile data is available. Connected tools are not.</h2>
          <p>Order-system integrations, automated review invitations, APIs, and embeddable rating badges are not currently available in Verity. We won't show a sample integration as if it were live.</p>
          <div className="business-unavailable-features">
            <div><span className="material-symbols-outlined" aria-hidden="true">sync</span><span><b>Order integrations</b><small>Not available</small></span></div>
            <div><span className="material-symbols-outlined" aria-hidden="true">mark_email_read</span><span><b>Review invitations</b><small>Not available</small></span></div>
            <div><span className="material-symbols-outlined" aria-hidden="true">code</span><span><b>API & embeddable badge</b><small>Not available</small></span></div>
          </div>
        </div>
        <aside className="business-public-score-card">
          <div><span className="material-symbols-outlined" aria-hidden="true">public</span><b>Public score preview</b><span className="business-preview-label">Directory data</span></div>
          {featuredCompany?<><strong>{featuredCompany.name}</strong>{featuredCompany.reviews>0?<Stars rating={featuredCompany.rating}/>:<p className="business-score-not-rated">Not yet rated</p>}<p>{featuredCompany.reviews.toLocaleString()} published reviews · {featuredCompany.verifiedReviewCount.toLocaleString()} verified experiences</p><Link to={`/company/${featuredCompany.slug}`}>View public profile<span className="material-symbols-outlined" aria-hidden="true">arrow_forward</span></Link></>:<div className="business-score-empty"><span className="material-symbols-outlined" aria-hidden="true">domain_disabled</span><p>Search for a listed company to preview its public rating.</p></div>}
          <small>This preview is not an embeddable widget.</small>
        </aside>
      </div>
    </section>

    <section className="business-trust">
      <div className="container">
        <div className="business-trust-heading"><div><span className="business-section-kicker">The Verity trust charter</span><h2>The same rules apply to every business.</h2><p>Ratings are based on published customer experiences and stay independent from commercial decisions.</p></div><Link to="/about">Read about Verity<span className="material-symbols-outlined" aria-hidden="true">arrow_forward</span></Link></div>
        <div className="business-trust-grid">
          <article><span className="material-symbols-outlined" aria-hidden="true">block</span><h3>No pay-to-remove</h3><p>VERITY’s stated policy is that businesses cannot pay to hide critical reviews. Moderation workflows are not connected in this preview.</p></article>
          <article><span className="material-symbols-outlined" aria-hidden="true">calculate</span><h3>Ratings are transparent</h3><p>Profiles display the rating and count stored for each business. This version does not recalculate ratings from individual reviews or weight verified purchases.</p></article>
          <article><span className="material-symbols-outlined" aria-hidden="true">verified_user</span><h3>Verification is visible</h3><p>Review labels reflect the status stored on the review; new API submissions are unverified. <Link to="/trust#verification-labels">See what the labels mean</Link>.</p></article>
        </div>
      </div>
    </section>

    <section className="business-access section alt" id="business-access">
      <div className="container">
        <div className="business-section-heading"><span className="business-section-kicker">Business profile access</span><h2>See what is available today.</h2><p>We won't advertise plans or accept claim details until the business tools are actually supported.</p></div>
        <div className="business-access-grid">
          <article className="business-access-card available">
            <div className="business-access-card-heading"><div><span className="business-section-kicker">Public directory</span><h3>View the company record</h3></div><span className="business-access-badge">Available</span></div>
            <p>Public profiles show company details, published reviews, ratings, and any verification status recorded for those reviews.</p>
            <ul><li><span className="material-symbols-outlined" aria-hidden="true">check_circle</span>Browse listed companies</li><li><span className="material-symbols-outlined" aria-hidden="true">check_circle</span>Read published customer experiences</li><li><span className="material-symbols-outlined" aria-hidden="true">check_circle</span>See ratings from the public record</li></ul>
            <Link className="business-access-link" to="/explore">Explore the directory<span className="material-symbols-outlined" aria-hidden="true">arrow_forward</span></Link>
          </article>
          <article className="business-access-card unavailable">
            <div className="business-access-card-heading"><div><span className="business-section-kicker">Business management</span><h3>Claim and manage a profile</h3></div><span className="business-access-badge">Not available</span></div>
            <p>There is no active claim request, paid plan, or company account management flow in Verity at this time.</p>
            <ul><li><span className="material-symbols-outlined" aria-hidden="true">schedule</span>Profile claiming and ownership checks</li><li><span className="material-symbols-outlined" aria-hidden="true">schedule</span>Official company replies and dashboards</li><li><span className="material-symbols-outlined" aria-hidden="true">schedule</span>Integrations, API access, and paid plans</li></ul>
            <span className="business-access-link disabled" aria-disabled="true">Not accepting claim requests</span>
          </article>
        </div>
        <p className="business-access-note"><span className="material-symbols-outlined" aria-hidden="true">info</span>No business contact details are collected on this page.</p>
      </div>
    </section>

    <section className="business-faq-section section">
      <div className="container">
        <div className="business-section-heading"><span className="business-section-kicker">Common questions</span><h2>For business teams</h2></div>
        <div className="business-faq-grid">
          <details><summary>Can I claim my business profile?<span className="material-symbols-outlined" aria-hidden="true">expand_more</span></summary><p>Profile claiming is not available in Verity yet. You can view any current public listing in the company directory.</p></details>
          <details><summary>Can my company respond to a review?<span className="material-symbols-outlined" aria-hidden="true">expand_more</span></summary><p>Official business replies are not currently supported. Businesses cannot edit or remove customer-submitted reviews.</p></details>
          <details><summary>Are all reviews verified?<span className="material-symbols-outlined" aria-hidden="true">expand_more</span></summary><p>No. A review is marked verified only when its record has a verified experience status. The profile shows that status alongside each review.</p></details>
          <details><summary>How is a company rating calculated?<span className="material-symbols-outlined" aria-hidden="true">expand_more</span></summary><p>The public profile displays the rating and review count stored for that business. This version does not recalculate a score from individual reviews or weight verified purchases. <Link to="/trust#ratings">Read the Trust Centre explanation</Link>.</p></details>
        </div>
        <div className="business-bottom-cta"><div><h2>See what customers see.</h2><p>Explore real profiles, published reviews, and ratings in the public directory.</p></div><Link className="btn primary" to="/explore">Explore companies<span className="material-symbols-outlined" aria-hidden="true">arrow_forward</span></Link></div>
      </div>
    </section>
  </main>;
}

function AboutPage() {
  const [directoryStats,setDirectoryStats]=useState(null);
  const [statsError,setStatsError]=useState('');
  const [stageId,setStageId]=useState('submission');
  const [score,setScore]=useState(4.2);
  const [heroImageFailed,setHeroImageFailed]=useState(false);
  useEffect(()=>{
    let active=true;
    getCompanies()
      .then(records=>{
        if(active)setDirectoryStats({
          companies:records.length,
          verifiedReviews:records.reduce((total,company)=>total+Number(company.verified_review_count||0),0)
        });
      })
      .catch(error=>{if(active)setStatsError(error.message);});
    return ()=>{active=false;};
  },[]);
  const stages=[
    {
      id:'submission',
      tab:'01 · Review entry',
      tag:'STEP 01 / SUBMISSION',
      badge:'Unverified by default',
      title:'Reviews start with a company, a rating, and your experience',
      description:'The current form collects a rating, headline, and review text. Order-reference verification is not enabled, so new submissions are not labeled as verified.',
      result:'UNVERIFIED_BY_DEFAULT',
      impact:'Not counted as a verified experience',
      tone:'warning'
    },
    {
      id:'directory',
      tab:'02 · Company record',
      tag:'STEP 02 / DIRECTORY',
      badge:'Database-backed listings',
      title:'Search results come from listed business records',
      description:'Discovery uses company details and review data stored in the database. Sample profiles are excluded; when no matching real records exist, the results stay empty.',
      result:'LIVE_DIRECTORY_DATA',
      impact:'No generated company or rating fallback',
      tone:'positive'
    },
    {
      id:'ratings',
      tab:'03 · Rating display',
      tag:'STEP 03 / SCORE DISPLAY',
      badge:'Fractional stars preserved',
      title:'A 4.2 average stays 4.2',
      description:'Ratings are displayed as fractional values. Each star is clipped to the actual score, with green, amber, or red colors based on the rating band.',
      result:'ACTUAL_SCORE_DISPLAYED',
      impact:'Ratings are never rounded up to five stars',
      tone:'neutral'
    }
  ];
  const activeStage=stages.find(stage=>stage.id===stageId)||stages[0];
  const scoreBand=getRatingBand(score);
  const scoreLabels={high:'4.0–5.0 · Green',medium:'3.0–3.9 · Amber',low:'1.0–2.9 · Red'};
  const partialStarPercent=Math.round((score-Math.floor(score))*100);
  return <main className="info-page about-page">
    <section className="about-hero">
      <div className="container about-hero-grid">
        <div className="about-hero-copy">
          <span className="about-eyebrow"><span className="material-symbols-outlined" aria-hidden="true">verified_user</span>About Verity</span>
          <h1>Reviews should be a public record, not a marketing channel.</h1>
          <p>Verity is an independent consumer review platform where customer experiences and company ratings are presented transparently—without rounded-up star scores or paid review removals.</p>
          <div className="about-actions">
            <Link to="/explore" className="btn primary">Explore companies<span className="material-symbols-outlined" aria-hidden="true">arrow_forward</span></Link>
            <a href="#charter" className="btn">Read our charter</a>
          </div>
        </div>
        <div className="about-image-card">
          <div className="about-image-visual">
            {heroImageFailed?<div className="about-image-fallback" role="img" aria-label="Illustration of an independent public review record">
              <div className="about-fallback-paper"><span className="material-symbols-outlined" aria-hidden="true">fact_check</span><b>PUBLIC RECORD</b><i/><i/><i/><div><span className="material-symbols-outlined" aria-hidden="true">verified_user</span>INDEPENDENT</div></div>
              <span className="about-fallback-search material-symbols-outlined search-icon" aria-hidden="true">search</span>
            </div>:<img src="https://lh3.googleusercontent.com/aida/ALJJyrBSMWbAEZHXoetACdWkv1-mPHz0vk7le0-PZ8tlsf5AupYLrZ1w_dHzeEn916JQ-pMBQlQVWlW8Y7cP0cqNo8EaRnaMMG-Hi2lvhx2_QZ_ggeediunTtzpw4iGSwUE51mAr6GXQ2pGtmab6fNNmLAgm8C8XLLqRwcFNVjJr9JjhRLq3Q7yB8cJKHaq79noUIulSdeg5QR80XVB6rX6dyEkupZslXlIAAX4FPPZc8Y1Jh_Sqvx0bE1OgQULJidA" alt="Independent consumer research and review verification" loading="lazy" onError={()=>setHeroImageFailed(true)}/>}
          </div>
          <div className="about-stats">
            <div><b>{directoryStats?directoryStats.verifiedReviews.toLocaleString():'—'}</b><span>Verified reviews</span></div>
            <div><b>{directoryStats?directoryStats.companies.toLocaleString():'—'}</b><span>Listed companies</span></div>
            <div><b>$0</b><span>Paid removals</span></div>
          </div>
          {statsError&&<p className="about-stats-error" role="status">Live directory counts are unavailable.</p>}
        </div>
      </div>
    </section>

    <section className="about-manifesto">
      <div className="container about-manifesto-grid">
        <div className="about-manifesto-lead">
          <span>Why we exist</span>
          <blockquote>“A 4.2 rating is not five stars. And a company should never be able to buy its way out of a bad month.”</blockquote>
        </div>
        <div className="about-manifesto-copy">
          <p>People deserve to see the actual customer experience—not a smoothed-over marketing score. Ratings should stay precise, and valid criticism should not disappear because a business paid for it.</p>
          <p>Verity presents company records and review data from its directory database, preserves fractional ratings, and labels verification honestly. Order-reference verification is not enabled in the current review form, so new submissions are not marked verified.</p>
          <div className="about-principles">
            <article><b>No pay-to-remove</b><p>We do not offer paid removal of customer reviews.</p></article>
            <article><b>Exact decimal stars</b><p>Fractional ratings remain visible instead of rounding up.</p></article>
          </div>
        </div>
      </div>
    </section>

    <section className="about-charter" id="charter">
      <div className="container">
        <div className="about-charter-heading">
          <div><h2>Three rules we never bend</h2><p>Clear commitments for every company profile—claimed or unclaimed.</p></div>
          <Link to="/explore">Browse company profiles<span className="material-symbols-outlined" aria-hidden="true">chevron_right</span></Link>
        </div>
        <div className="about-charter-grid">
          <article><span>01 · NO SUPPRESSION</span><h3>Zero paid removals</h3><p>We do not offer subscriptions or contracts to hide critical customer reviews.</p></article>
          <article><span>02 · ONE SCORE</span><h3>Exact rating display</h3><p>Ratings use their actual decimal value, with proportional star fills and dynamic color bands.</p></article>
          <article><span>03 · HONEST VERIFICATION</span><h3>Verification means verified</h3><p>A review is marked verified only when its stored verification status supports that label.</p></article>
        </div>
      </div>
    </section>

    <section className="about-workbench" id="integrity-engine">
      <div className="container">
        <div className="about-workbench-heading"><span>Under the hood</span><h2>See how Verity presents reviews and ratings</h2><p>Explore the current review flow and test how fractional scores are displayed.</p></div>
        <div className="about-workbench-grid">
          <div className="about-engine-card">
            <div>
              <div className="about-engine-title"><h3>Review integrity</h3><span className={`about-stage-badge ${activeStage.tone}`}>{activeStage.badge}</span></div>
              <div className="about-engine-tabs" role="tablist" aria-label="Review information stages">
                {stages.map(stage=><button type="button" key={stage.id} role="tab" aria-selected={stageId===stage.id} className={stageId===stage.id?'active':''} onClick={()=>setStageId(stage.id)}>{stage.tab}</button>)}
              </div>
              <div className="about-engine-description" role="tabpanel">
                <span>{activeStage.tag}</span><h4>{activeStage.title}</h4><p>{activeStage.description}</p>
              </div>
            </div>
            <div className="about-engine-meta">
              <div><span>DIRECTORY STATUS</span><b>{activeStage.result}</b></div>
              <div><span>WHAT THIS MEANS</span><b>{activeStage.impact}</b></div>
            </div>
          </div>

          <div className="about-engine-card about-rating-inspector">
            <div>
              <div className="about-engine-title"><h3>Fractional star inspector</h3><span className={`about-stage-badge ${scoreBand}`}>{scoreLabels[scoreBand]}</span></div>
              <div className="about-rating-display"><strong>{score.toFixed(1)}<small> / 5</small></strong><Stars rating={score} size="large" showValue={false}/></div>
              <div className="about-slider-label"><label htmlFor="about-score-slider">Drag to test any score</label><span aria-live="polite">Partial star: {partialStarPercent}%</span></div>
              <input id="about-score-slider" type="range" min="1" max="5" step="0.1" value={score} onChange={event=>setScore(Number(event.target.value))} aria-label="Adjust example rating"/>
            </div>
            <div className="about-score-presets" aria-label="Example ratings">
              {[4.8,4.2,3.4,2.3].map(value=><button type="button" key={value} className={score===value?'active':''} onClick={()=>setScore(value)} aria-pressed={score===value}>{value.toFixed(1)}</button>)}
            </div>
          </div>
        </div>
      </div>
    </section>

    <section className="about-closing" id="business">
      <div className="container">
        <div><h2>Every experience counts when the record is open.</h2><p>Share your experience or explore company ratings drawn from the public directory.</p></div>
        <div><Link to="/write-a-review" className="btn primary">Write a review</Link><Link to="/for-businesses" className="btn">For businesses</Link></div>
      </div>
    </section>
  </main>;
}

function InfoPage({ type }) {
  if(type==='about')return <AboutPage/>;
  const copy={
    help:{title:'Help centre',text:'Find answers about publishing reviews, verification, reporting content, and keeping your account secure.'}
  };
  const c=copy[type];
  return <main className="info-page"><section className="info-hero"><div className="container"><span>VERITY</span><h1>{c.title}</h1><p>{c.text}</p></div></section><section className="section"><div className="container info-grid"><article className="card"><h2>For consumers</h2><p>Discover companies, compare ratings, read complete experiences, and submit an honest review.</p><Link className="text-link" to="/explore">Explore companies</Link></article><article className="card"><h2>For businesses</h2><p>View public company profiles and customer reviews. Claiming and official response tools are not available yet.</p><Link className="text-link" to="/for-businesses">Learn about business profiles</Link></article><article className="card"><h2>Trust and safety</h2><p>Verification badges, reporting tools, and clear review guidelines protect the integrity of published experiences.</p><Link className="text-link" to="/help">Read community guidelines</Link></article></div></section></main>;
}

function PolicyStatusPage({ type }) {
  const title=type==='privacy'?'Privacy Policy':'Terms of Service';
  return <main className="info-page"><section className="info-hero"><div className="container"><span>VERITY · POLICY DOCUMENT</span><h1>{title}</h1><p>This document is not available in the current frontend preview. Consumer registration and verification are not active, and no account data or messages are sent from these pages.</p><Link className="text-link" to="/signup">Return to account creation</Link></div></section></main>;
}

function App() {
  const location=useLocation();
  const isAuthRoute=['/login','/signup','/forgot-password','/reset-password'].includes(location.pathname);
  useEffect(()=>{
    const titles={ '/check-website':'Website Trust Checker — VERITY','/checker':'Website Trust Checker — VERITY','/request-business':'Request to add a business — VERITY','/request-listing':'Request a listing — VERITY','/categories':'Explore categories — VERITY','/businesses':'Discover businesses — VERITY','/discover':'Discover businesses — VERITY','/products':'Discover products — VERITY','/search/products':'Discover products — VERITY','/services':'Discover services — VERITY','/ask':'Ask VERITY — VERITY','/compare':'Business comparison — VERITY','/search':'Search results — VERITY','/preferences':'Cookie preferences — VERITY','/cookies':'Cookie policy — VERITY','/guidelines':'Review guidelines — VERITY','/':'VERITY — Know before you choose.','/explore':'Discover companies — VERITY','/for-businesses':'For businesses — VERITY','/write-a-review':'Write a review — VERITY','/login':'Sign in — VERITY','/signup':'Create an account — VERITY','/forgot-password':'Reset password — VERITY','/reset-password':'Choose a new password — VERITY','/terms':'Terms of Service — VERITY','/privacy':'Privacy Policy — VERITY','/about':'About Us — VERITY','/help':'Help Centre — VERITY','/contact':'Contact Support — VERITY','/how-it-works':'How VERITY works — VERITY','/trust':'Trust & Transparency Centre — VERITY'};
    const category=categoryNodes.find(node=>'/categories/'+node.id===location.pathname);
    const isReviewDetail=/^\/company\/[^/]+\/reviews\/[^/]+$/.test(location.pathname);
    const isReviewerProfile=/^\/reviewer\/[^/]+$/.test(location.pathname);
    const isHelpArticle=/^\/help\/articles\/[^/]+$/.test(location.pathname);
    document.title=isReviewerProfile?'Reviewer profile — VERITY':isReviewDetail?'Review details — VERITY':isHelpArticle?'Help article — VERITY':category?`${category.name} businesses — VERITY`:location.pathname.startsWith('/categories/')?'Category not found — VERITY':titles[location.pathname]||'VERITY';
  },[location.pathname]);
  if(location.pathname==='/request-business')return <RequestBusinessPage/>;
  if(location.pathname==='/request-listing')return <><FigmaHeader/><ListingRequest/><FigmaFooter/></>;
  if(location.pathname==='/discover'||location.pathname==='/businesses')return <DiscoverBusinesses/>;
  if(location.pathname==='/compare')return <BusinessComparison/>;
  if(location.pathname==='/check-website'||location.pathname==='/checker')return <React.Suspense fallback={<div role="status">Loading website checker…</div>}><WebsiteChecker/></React.Suspense>;
  if(location.pathname==='/products'||location.pathname==='/search/products')return <><FigmaHeader/><ProductDiscovery/><FigmaFooter/></>;
  if(location.pathname==='/services'||location.pathname==='/search/services')return <><FigmaHeader/><ServiceDiscovery/><FigmaFooter/></>;
  if(location.pathname==='/ask')return <><FigmaHeader/><AskVerity/><FigmaFooter/></>;
  if(location.pathname==='/preferences'||location.pathname==='/cookies')return <><FigmaHeader/><CookiePreferences/><FigmaFooter/></>;
  if(location.pathname==='/guidelines')return <React.Suspense fallback={<div role="status">Loading review guidelines…</div>}><HelpCentrePage/></React.Suspense>;
  if(location.pathname==='/about')return <React.Suspense fallback={<div role="status">Loading About VERITY…</div>}><AboutUsPage/></React.Suspense>;
  if(location.pathname==='/help')return <React.Suspense fallback={<div className="hc-loading" role="status">Loading Help Centre…</div>}><HelpCentrePage/></React.Suspense>;
  const helpArticle=location.pathname.match(/^\/help\/articles\/([^/]+)$/);
  if(helpArticle)return <React.Suspense fallback={<div className="hc-loading" role="status">Loading help article…</div>}><HelpCentrePage destination={{kind:'article',slug:helpArticle[1]}}/></React.Suspense>;
  if(location.pathname==='/contact')return <React.Suspense fallback={<div className="hc-loading" role="status">Loading Contact Support…</div>}><HelpCentrePage destination={{kind:'contact'}}/></React.Suspense>;
  if(location.pathname==='/how-it-works')return <React.Suspense fallback={<div role="status">Loading How VERITY works…</div>}><HowItWorksPage/></React.Suspense>;
  if(location.pathname==='/trust')return <React.Suspense fallback={<div role="status">Loading Trust &amp; Transparency Centre…</div>}><TrustCentrePage/></React.Suspense>;
  if(location.pathname==='/')return <Homepage/>;
  if(location.pathname==='/businesses')return <DiscoverBusinesses/>;
  if(location.pathname==='/compare')return <BusinessComparison/>;
  if(location.pathname==='/categories')return <CategoriesPage/>;
  if(location.pathname==='/search')return <SearchResults/>;
  if(location.pathname==='/check-website')return <React.Suspense fallback={<div role="status">Loading website checker…</div>}><WebsiteChecker/></React.Suspense>;
  if(location.pathname.startsWith('/categories/'))return <React.Suspense fallback={<div className="cd-loading" role="status" aria-live="polite">Loading category businesses…</div>}><Routes><Route path="/categories/:parent/:child?" element={<CategoryDetails/>}/><Route path="*" element={<CategoryDetails/>}/></Routes></React.Suspense>;
  return <><ScrollTop/>{!isAuthRoute&&<Header/>}<Routes><Route path="/" element={<HomePage/>}/><Route path="/explore" element={<ExplorePage/>}/><Route path="/category/:slug" element={<CategoryPage/>}/><Route path="/reviewer/:reviewerId" element={<PublicReviewerProfile/>}/><Route path="/company/:slug/reviews/:reviewId" element={<ReviewDetailPage/>}/><Route path="/company/:slug" element={<CompanyPage/>}/><Route path="/for-businesses" element={<BusinessPage/>}/><Route path="/write-a-review" element={<WriteReview/>}/><Route path="/login" element={<ConsumerAuth key="login" mode="login"/>}/><Route path="/signup" element={<ConsumerAuth key="signup" mode="signup"/>}/><Route path="/forgot-password" element={<ConsumerAuth key="forgot" mode="forgot"/>}/><Route path="/reset-password" element={<ConsumerAuth key="reset" mode="reset"/>}/><Route path="/terms" element={<PolicyStatusPage type="terms"/>}/><Route path="/privacy" element={<PolicyStatusPage type="privacy"/>}/><Route path="/about" element={<InfoPage type="about"/>}/><Route path="/help" element={<InfoPage type="help"/>}/><Route path="*" element={<InfoPage type="about"/>}/></Routes>{!isAuthRoute&&<Footer/>}</>;
}

createRoot(document.getElementById('root')).render(<BrowserRouter><BusinessComparisonProvider><App/></BusinessComparisonProvider></BrowserRouter>);
