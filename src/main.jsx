import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, Route, Routes, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import './styles.css';
import Homepage from './home/HomePage';
import DiscoverBusinesses from './home/discover/DiscoverBusinesses';
import {BusinessComparisonProvider} from './home/discover/BusinessComparisonContext';
import CategoriesPage from './home/categories/CategoriesPage';
import {categoryNodes} from './home/categories/data';
const WebsiteChecker = React.lazy(() => import('./home/website/WebsiteChecker'));
const BusinessComparison = React.lazy(() => import('./home/discover/BusinessComparison'));
const CategoryDetails = React.lazy(() => import('./home/categories/CategoryDetails'));
import { getCompanies, getCompany, getCompanyReviews, getRecentReviews, publishReview, searchCompanies } from './api.js';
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
        <nav className="footer-column" aria-label="Company links"><b>Company</b><Link to="/about">About Verity</Link><Link to="/help">Help centre</Link><Link to="/for-businesses">Business solutions</Link><Link to="/help">Trust and safety</Link></nav>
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
          <div className="carousel-review-top"><Stars rating={review.rating}/><span className={review.verified?'verified-chip':'unverified-chip'}>{review.verified?'Verified':'Unverified'}</span></div>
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
      <div className="audit-card"><div className="audit-header"><div className="audit-company"><CompanyMark company={{mark:recentReviews[0]?.company_mark}}/><div><b>{recentReviews[0]?.company||'Review integrity overview'}</b><small>{recentReviews[0]?'Most recently published review':'No published review is available yet'}</small></div></div>{recentReviews[0]&&<span className={recentReviews[0].verified?'verified-chip':'unverified-chip'}>{recentReviews[0].verified?'Verified':'Unverified'}</span>}</div>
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
            <div className="row-title"><h3>{c.name}</h3>{c.claimed?<span className="verified-chip"><span className="material-symbols-outlined" aria-hidden="true">verified</span>Claimed</span>:<span className="unclaimed">Unclaimed</span>}</div>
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
            {method&&<p>Verity calculates overall scores using a time-weighted average of published reviews, with greater weight for recent and order-verified experiences. Companies cannot pay to alter, suppress, or re-weight their score.</p>}
          </div>
        </div>

        <div className="card insights">
          <div className="card-title"><span className="material-symbols-outlined" aria-hidden="true">rate_review</span><h2>Published review activity</h2></div>
          <p className="company-review-summary">{reviews.length.toLocaleString()} published review details are available for this profile, including {reviews.filter(review=>review.verified).length.toLocaleString()} verified experiences.</p>
        </div>

        <div className="review-toolbar">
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
            <div className="review-date">{review.verified?<span className="verified-chip"><span className="material-symbols-outlined" aria-hidden="true">verified</span>Verified experience</span>:<span className="unverified">Unverified review</span>}<small>{review.date}</small></div>
          </div>
          <Stars rating={review.rating}/><h3>{review.title}</h3><p>{review.body}</p>
          <footer>
            <button type="button" onClick={()=>setHelpful(value=>({...value,[review.id]:!value[review.id]}))} aria-pressed={Boolean(helpful[review.id])}><span className="material-symbols-outlined" aria-hidden="true">thumb_up</span>Helpful ({review.helpful+(helpful[review.id]?1:0)})</button>
            <button type="button" onClick={()=>setReport(review)}><span className="material-symbols-outlined" aria-hidden="true">flag</span>Report review</button>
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
                  <div className="business-review-detail-head"><div><span className="business-workspace-label">Customer experience</span><b>{activeBusinessReview.name}</b></div><span className={`business-review-status ${activeBusinessReview.verified?'verified':''}`}><span className="material-symbols-outlined" aria-hidden="true">{activeBusinessReview.verified?'verified':'info'}</span>{activeBusinessReview.verified?'Verified experience':'Unverified review'}</span></div>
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
          <article><span className="material-symbols-outlined" aria-hidden="true">block</span><h3>No pay-to-remove</h3><p>Businesses cannot pay to hide critical reviews. Content moderation follows the same published standards.</p></article>
          <article><span className="material-symbols-outlined" aria-hidden="true">calculate</span><h3>One rating methodology</h3><p>Scores reflect reviews in the public record; business status does not change the calculation.</p></article>
          <article><span className="material-symbols-outlined" aria-hidden="true">verified_user</span><h3>Verification is visible</h3><p>A verified experience badge appears only when the review record contains a verified status.</p></article>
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
          <details><summary>How is a company rating calculated?<span className="material-symbols-outlined" aria-hidden="true">expand_more</span></summary><p>Ratings are based on published reviews using Verity's time-weighted methodology. Businesses cannot pay to alter their score.</p></details>
        </div>
        <div className="business-bottom-cta"><div><h2>See what customers see.</h2><p>Explore real profiles, published reviews, and ratings in the public directory.</p></div><Link className="btn primary" to="/explore">Explore companies<span className="material-symbols-outlined" aria-hidden="true">arrow_forward</span></Link></div>
      </div>
    </section>
  </main>;
}

function ReviewPage() {
  const [reviewParams]=useSearchParams();
  const initialRating=Number(reviewParams.get('rating'));
  const requestedCompanySlug=reviewParams.get('company')||'';
  const [companyRecords,setCompanyRecords]=useState([]);
  const [companyLoadError,setCompanyLoadError]=useState('');
  const [companiesLoading,setCompaniesLoading]=useState(true);
  const [rating,setRating]=useState(Number.isInteger(initialRating)&&initialRating>=1&&initialRating<=5?initialRating:0);
  const [exp,setExp]=useState('Purchase');
  const [selectedCompany,setSelectedCompany]=useState(null);
  const [companyQuery,setCompanyQuery]=useState('');
  const [companySuggestionsOpen,setCompanySuggestionsOpen]=useState(false);
  const [aspects,setAspects]=useState([]);
  const [date,setDate]=useState(new Date().toISOString().slice(0,10));
  const [orderReference,setOrderReference]=useState('');
  const [headline,setHeadline]=useState('');
  const [body,setBody]=useState('');
  const [error,setError]=useState('');
  const [published,setPublished]=useState(false);
  const companyInputRef=useRef(null);
  const bodyInputRef=useRef(null);
  const aspectOptions=['Delivery speed','Product quality','Customer support','Value for money','Returns & warranty'];
  const companySuggestions=companyRecords.filter(item=>!companyQuery.trim()||`${item.name} ${item.domain}`.toLowerCase().includes(companyQuery.trim().toLowerCase())).slice(0,5);
  const previewDate=date?new Date(`${date}T00:00:00`).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}):'Date not set';
  const ratingTone=getRatingBand(rating);
  useEffect(()=>{
    let active=true;
    setCompanyLoadError('');
    setCompaniesLoading(true);
    setSelectedCompany(null);
    setCompanyQuery('');
    getCompanies()
      .then(records=>{
        if(!active)return;
        const realCompanies=records.map(mapCompanyRecord);
        setCompanyRecords(realCompanies);
        const initialCompany=realCompanies.find(company=>company.slug===requestedCompanySlug);
        if(initialCompany){setSelectedCompany(initialCompany);setCompanyQuery(initialCompany.name);}
      })
      .catch(error=>{if(active)setCompanyLoadError(error.message);})
      .finally(()=>{if(active)setCompaniesLoading(false);});
    return ()=>{active=false;};
  },[requestedCompanySlug]);
  function chooseCompany(item) {
    setSelectedCompany(item);
    setCompanyQuery(item.name);
    setCompanySuggestionsOpen(false);
  }
  function updateCompanyQuery(value) {
    setCompanyQuery(value);
    setSelectedCompany(companyRecords.find(item=>item.name.toLowerCase()===value.trim().toLowerCase()||item.domain.toLowerCase()===value.trim().toLowerCase())||null);
    setCompanySuggestionsOpen(true);
  }
  function toggleAspect(aspect) {
    setAspects(current=>current.includes(aspect)?current.filter(item=>item!==aspect):[...current,aspect]);
  }
  function addPrompt(prompt) {
    setBody(current=>`${current.trimEnd()}${current.trim()?' ':''}${prompt}`);
    bodyInputRef.current?.focus();
  }
  async function submit(e){
    e.preventDefault();
    if(!rating){setError('Please select a star rating from 1 to 5.');return;}
    if(!headline.trim()){setError('Please enter a short headline for your review.');return;}
    if(!body.trim()){setError('Please add details about your experience.');return;}
    if(!selectedCompany){setError('Choose a company from the suggestions before publishing.');return;}
    setError('');
    try {
      await publishReview({ companySlug:selectedCompany.slug, reviewerName:'Verity customer', rating, title:headline.trim(), body:body.trim(), experienceType:exp });
      setPublished(true);
    } catch (error) {
      setError(error.message);
    }
  }
  function writeAnotherReview() {
    setPublished(false);
    setRating(0);
    setExp('Purchase');
    setAspects([]);
    setDate(new Date().toISOString().slice(0,10));
    setOrderReference('');
    setHeadline('');
    setBody('');
    setError('');
  }
  return <main className="review-page review-composer-page">
    <div className="review-page-inner">
      <header className="review-page-header">
        <div className="review-page-heading">
          <span className="review-page-eyebrow"><span className="material-symbols-outlined" aria-hidden="true">rate_review</span>Independent consumer review</span>
          <h1>Share your experience</h1>
          <p>Every review is published directly to the public record—companies cannot edit, hide, or pay to remove your feedback.</p>
        </div>
        <Link className="review-back-link" to={selectedCompany?`/company/${selectedCompany.slug}`:'/explore'}><span className="material-symbols-outlined" aria-hidden="true">arrow_back</span>{selectedCompany?'Back to company profile':'Back to companies'}</Link>
      </header>

      <div className="review-composer-grid">
        <div className="review-composer-card">
          {published ? <div className="review-success-card">
            <span className="material-symbols-outlined" aria-hidden="true">check_circle</span>
            <h2>Your review is published</h2>
            <p>Thank you for sharing an independent review on Verity. It is now live on {selectedCompany?.name}&apos;s profile.</p>
            <div><Link className="btn primary" to={selectedCompany?`/company/${selectedCompany.slug}`:'/explore'}>View company profile</Link><button type="button" className="btn" onClick={writeAnotherReview}>Write another review</button></div>
          </div> : <form className="review-composer-form" onSubmit={submit} noValidate>
            <section className="review-form-step">
              <div className="review-step-heading"><label htmlFor="review-company-query">1. Which company are you reviewing?</label><span>Required</span></div>
              <div className="review-company-picker" onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget))setCompanySuggestionsOpen(false);}}>
                <div className="review-company-search"><span className="material-symbols-outlined search-icon" aria-hidden="true">search</span><input ref={companyInputRef} id="review-company-query" type="search" autoComplete="off" value={companyQuery} onFocus={()=>setCompanySuggestionsOpen(true)} onChange={event=>updateCompanyQuery(event.target.value)} placeholder="Search by company name or domain..."/></div>
                {companySuggestionsOpen&&<div className="review-company-suggestions">
                  {companySuggestions.length?companySuggestions.map(item=><button type="button" key={item.slug} onMouseDown={event=>event.preventDefault()} onClick={()=>chooseCompany(item)}>
                    <CompanyMark company={item}/><span><b>{item.name}</b><small>{item.domain}</small></span>
                  </button>):<p>{companiesLoading?'Loading listed companies…':companyLoadError?'Company directory unavailable.':companyRecords.length?'No matching company found.':'No companies are listed yet.'}</p>}
                </div>}
              </div>
              {companyLoadError&&<p className="review-form-error" role="alert">{companyLoadError}</p>}
              {selectedCompany&&<div className="selected-review-company">
                <div className="selected-review-company-info"><CompanyMark company={selectedCompany}/><div>
                  <div><b>{selectedCompany.name}</b>{selectedCompany.verified&&<span className="verified-chip"><span className="material-symbols-outlined" aria-hidden="true">verified</span>Verified</span>}</div>
                  <small>{selectedCompany.domain} · {selectedCompany.category}</small>
                  <div className="selected-review-company-rating"><Stars rating={selectedCompany.rating} size="micro"/><small>{selectedCompany.reviews.toLocaleString()} reviews</small></div>
                </div></div>
                <button type="button" onClick={()=>{setCompanyQuery('');setSelectedCompany(null);setCompanySuggestionsOpen(true);companyInputRef.current?.focus();}}>Switch</button>
              </div>}
              {companyRecords.length>0&&<div className="quick-company-picks"><span>Popular:</span>{companyRecords.slice(0,3).map(item=><button type="button" className={selectedCompany?.slug===item.slug?'active':''} key={item.slug} onClick={()=>chooseCompany(item)}>{item.name}</button>)}</div>}
            </section>

            <hr className="review-section-rule"/>

            <section className="review-form-step">
              <div className="review-step-heading"><b>2. Rate your overall experience</b><span className={rating?`rating-feedback ${ratingTone}`:'rating-feedback'}>{rating?`${rating} · ${['','Poor','Fair','Good','Great','Excellent'][rating]}`:'Select 1 to 5 stars'}</span></div>
              <div className="review-rating-picker" role="radiogroup" aria-label="Star rating">
                {[1,2,3,4,5].map(value=><button type="button" key={value} className={value<=rating?`selected rating-${ratingTone}`:''} onClick={()=>{setRating(value);setError('');}} aria-label={`${value} star${value===1?'':'s'}`} aria-checked={rating===value} role="radio">★</button>)}
              </div>
              <div className="review-aspect-picker"><span>What stood out? <small>(optional, pick any)</small></span><div>{aspectOptions.map(aspect=><button type="button" key={aspect} className={aspects.includes(aspect)?'active':''} onClick={()=>toggleAspect(aspect)} aria-pressed={aspects.includes(aspect)}>{aspect}</button>)}</div></div>
            </section>

            <hr className="review-section-rule"/>

            <section className="review-form-step">
              <b className="review-section-title">3. Tell other shoppers what happened</b>
              <div className="experience-date-grid">
                <div className="review-experience-picker"><span>Experience type</span><div>{['Purchase','Service','Booking','Subscription','Other'].map(type=><button type="button" key={type} className={exp===type?'active':''} onClick={()=>setExp(type)} aria-pressed={exp===type}>{type}</button>)}</div></div>
                <label className="review-date-field">Date of experience<input type="date" value={date} onChange={event=>setDate(event.target.value)}/></label>
              </div>
              <label className="review-composer-label"><span>Review headline <small>{headline.length} / 90</small></span><input value={headline} maxLength={90} onChange={event=>setHeadline(event.target.value)} placeholder="Summarize your experience in one clear sentence"/></label>
              <label className="review-composer-label"><span>Your review <small>{body.length} chars</small></span><textarea ref={bodyInputRef} value={body} onChange={event=>setBody(event.target.value)} rows={5} placeholder="What went well? Did they meet delivery or support expectations? Would you recommend them?"/></label>
              <div className="review-writing-prompts"><span>Add detail:</span>
                <button type="button" onClick={()=>addPrompt('Delivery arrived on schedule and packaging protected the item well.')}>+ Delivery &amp; packaging</button>
                <button type="button" onClick={()=>addPrompt('Customer support responded quickly and resolved my question clearly.')}>+ Support response</button>
                <button type="button" onClick={()=>addPrompt('Build quality matched the listing photos and pricing felt transparent.')}>+ Quality &amp; value</button>
              </div>
            </section>

            <hr className="review-section-rule"/>

            <section className="review-verification">
              <div className="review-step-heading"><label htmlFor="review-order-reference">4. Order or booking reference <small>(optional)</small></label><span className="review-verification-status"><span className="material-symbols-outlined" aria-hidden="true">shield</span>Standard community review</span></div>
              <input id="review-order-reference" value={orderReference} onChange={event=>setOrderReference(event.target.value)} placeholder="e.g. UN-482910"/>
              <p>Order-reference verification isn’t enabled yet. This value stays in this form and is not submitted or shown publicly.</p>
            </section>

            {error&&<p className="review-form-error" role="alert">{error}</p>}
            <div className="review-submit-row"><p>By publishing, you confirm this reflects your genuine experience.</p><button className="btn primary" type="submit">Publish review</button></div>
          </form>}
        </div>

        <aside className="review-live-sidebar">
          <div className="review-preview-card">
            <div className="review-preview-heading"><span>Live preview</span><span className="review-preview-badge">Community review</span></div>
            <div className="review-preview-company"><CompanyMark company={selectedCompany}/><div><b>{selectedCompany?.name||'Choose a company'}</b><small>{selectedCompany?.domain||'Company domain'}</small></div></div>
            <div className="review-preview-rating"><Stars rating={rating} size="preview"/><time>{previewDate}</time></div>
            <div className="review-preview-copy"><h2>{headline.trim()||'Your review headline will appear here'}</h2><p>{body.trim()||'Start typing your experience on the left to preview how other shoppers will read it on the company profile.'}</p></div>
            <div className="review-preview-tags"><span>{exp}</span>{aspects.map(aspect=><span className="selected" key={aspect}>{aspect}</span>)}</div>
            <div className="review-preview-attribution"><div><span>Y</span>You · Publicly visible</div><small>Just now</small></div>
          </div>
          <div className="review-protection-card">
            <h2>How Verity protects your review</h2>
            <div><span className="material-symbols-outlined" aria-hidden="true">lock</span><section><b>Zero company censorship</b><p>Businesses can post a public reply, never edit or delete your review.</p></section></div>
            <div><span className="material-symbols-outlined" aria-hidden="true">verified_user</span><section><b>Private order verification</b><p>Order references are not submitted until verification is available.</p></section></div>
            <div><span className="material-symbols-outlined" aria-hidden="true">fact_check</span><section><b>Genuine experiences only</b><p>Keep feedback factual and based on your own transaction or support interaction.</p></section></div>
          </div>
        </aside>
      </div>
    </div>
  </main>;
}

function AuthHeader() {
  return <header className="auth-header"><div className="container">
    <Logo/>
    <Link to="/" className="auth-home-link"><span className="material-symbols-outlined" aria-hidden="true">arrow_back</span>Back to homepage</Link>
  </div></header>;
}

function AuthPage({ mode }) {
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState('');
  const [showPassword,setShowPassword]=useState(false);
  const isSignup=mode==='signup', isForgot=mode==='forgot';
  function submit(event){
    event.preventDefault();
    const data=new FormData(event.currentTarget);
    const email=data.get('email');
    if(!email||!email.includes('@')){setError('Enter a valid email address.');return;}
    setError('');
    setLoading(true);
    setTimeout(()=>{
      setLoading(false);
      setError(isForgot?'Password reset is not configured yet; no email was sent.':'Account authentication is not configured yet.');
    },700);
  }
  return <main className="auth-page">
    <div className="auth-layout">
      <section className="auth-card" aria-labelledby="auth-heading">
        <div className="auth-card-heading">
          <h1 id="auth-heading">{isForgot?'Reset your password':isSignup?'Create your Verity account':'Log in to Verity'}</h1>
          <p>{isForgot?'Enter your account email to request password reset instructions.':isSignup?'Create an account to join the Verity community.':'Access your Verity account to continue.'}</p>
        </div>
        {isForgot&&<div className="auth-reset-note"><span className="material-symbols-outlined" aria-hidden="true">info</span><p>We’ll only send a reset email if an account exists for this address.</p></div>}
        <form className="auth-form" onSubmit={submit}>
          {isSignup&&<label className="auth-field">Full name<input name="name" autoComplete="name" required placeholder="Your name"/></label>}
          <label className="auth-field">Email address<input name="email" type="email" autoComplete="email" required placeholder="you@example.com"/></label>
          {!isForgot&&<div className="auth-password-field">
            <div className="auth-field-heading"><label htmlFor="auth-password">Password</label>{!isSignup&&<Link to="/forgot-password">Forgot password?</Link>}</div>
            <div className="auth-password-input"><input id="auth-password" name="password" type={showPassword?'text':'password'} autoComplete={isSignup?'new-password':'current-password'} minLength="6" required placeholder="Enter your password"/><button type="button" aria-label={showPassword?'Hide password':'Show password'} aria-pressed={showPassword} onClick={()=>setShowPassword(value=>!value)}><span className="material-symbols-outlined" aria-hidden="true">{showPassword?'visibility_off':'visibility'}</span></button></div>
          </div>}
          {error&&<p className="form-error" role="alert">{error}</p>}
          <button className="btn primary auth-submit" type="submit" disabled={loading}>{loading?'Please wait…':isForgot?'Send reset link':isSignup?'Create account':'Log in'}</button>
        </form>
        {isForgot?<Link className="auth-back-link" to="/login">Back to log in</Link>:<div className="auth-mode-switch">{isSignup?<>Already have an account? <Link to="/login">Log in</Link></>:<>Don’t have an account? <Link to="/signup">Create an account</Link></>}</div>}
      </section>
      <div className="auth-footnote">
        <p><span className="material-symbols-outlined" aria-hidden="true">help</span>Questions about your account? Visit the Help Centre.</p>
        <div><Link to="/about">About Verity</Link><span aria-hidden="true">·</span><Link to="/help">Privacy &amp; help</Link></div>
      </div>
    </div>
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
    help:{title:'Help centre',text:'Find answers about publishing reviews, verification, reporting content, and keeping your account secure.'},
    how:{title:'How it works',text:'Search for a company, compare published experiences, and share your own outcome with the community.'}
  };
  const c=copy[type];
  return <main className="info-page"><section className="info-hero"><div className="container"><span>VERITY</span><h1>{c.title}</h1><p>{c.text}</p></div></section><section className="section"><div className="container info-grid"><article className="card"><h2>For consumers</h2><p>Discover companies, compare ratings, read complete experiences, and submit an honest review.</p><Link className="text-link" to="/explore">Explore companies</Link></article><article className="card"><h2>For businesses</h2><p>View public company profiles and customer reviews. Claiming and official response tools are not available yet.</p><Link className="text-link" to="/for-businesses">Learn about business profiles</Link></article><article className="card"><h2>Trust and safety</h2><p>Verification badges, reporting tools, and clear review guidelines protect the integrity of published experiences.</p><Link className="text-link" to="/help">Read community guidelines</Link></article></div></section></main>;
}

function App() {
  const location=useLocation();
  const isAuthRoute=['/login','/signup','/forgot-password'].includes(location.pathname);
  useEffect(()=>{
    const titles={ '/check-website':'Website Trust Checker — VERITY', '/categories':'Explore categories — VERITY', '/businesses':'Discover businesses — VERITY','/compare':'Compare businesses — VERITY', '/':'VERITY — Know before you choose.','/explore':'Discover companies — VERITY','/for-businesses':'For businesses — VERITY','/write-a-review':'Write a review — VERITY','/login':'Log in — VERITY','/signup':'Sign up — VERITY','/forgot-password':'Reset password — VERITY','/about':'About — VERITY','/help':'Help centre — VERITY','/how-it-works':'How it works — VERITY'};
    const category=categoryNodes.find(node=>'/categories/'+node.id===location.pathname);
    document.title=category?`${category.name} businesses — VERITY`:location.pathname.startsWith('/categories/')?'Category not found — VERITY':titles[location.pathname]||'VERITY';
  },[location.pathname]);
  if(location.pathname==='/')return <Homepage/>;
  if(location.pathname==='/businesses')return <DiscoverBusinesses/>;
  if(location.pathname==='/compare')return <React.Suspense fallback={<main className="verity-home db-page"><div className="v-container"><p role="status">Loading business comparison…</p></div></main>}><BusinessComparison/></React.Suspense>;
  if(location.pathname==='/categories')return <CategoriesPage/>;
  if(location.pathname==='/check-website')return <React.Suspense fallback={<div role="status">Loading website checker…</div>}><WebsiteChecker/></React.Suspense>;
  if(location.pathname.startsWith('/categories/'))return <React.Suspense fallback={<div className="cd-loading" role="status" aria-live="polite">Loading category businesses…</div>}><Routes><Route path="/categories/:parent/:child?" element={<CategoryDetails/>}/><Route path="*" element={<CategoryDetails/>}/></Routes></React.Suspense>;
  return <><ScrollTop/>{isAuthRoute?<AuthHeader/>:<Header/>}<Routes><Route path="/" element={<HomePage/>}/><Route path="/explore" element={<ExplorePage/>}/><Route path="/category/:slug" element={<CategoryPage/>}/><Route path="/company/:slug" element={<CompanyPage/>}/><Route path="/for-businesses" element={<BusinessPage/>}/><Route path="/write-a-review" element={<ReviewPage/>}/><Route path="/login" element={<AuthPage mode="login"/>}/><Route path="/signup" element={<AuthPage mode="signup"/>}/><Route path="/forgot-password" element={<AuthPage mode="forgot"/>}/><Route path="/about" element={<InfoPage type="about"/>}/><Route path="/help" element={<InfoPage type="help"/>}/><Route path="/how-it-works" element={<InfoPage type="how"/>}/><Route path="*" element={<InfoPage type="about"/>}/></Routes>{!isAuthRoute&&<Footer/>}</>;
}

createRoot(document.getElementById('root')).render(<BrowserRouter><BusinessComparisonProvider><App/></BusinessComparisonProvider></BrowserRouter>);
