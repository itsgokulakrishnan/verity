import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, Route, Routes, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import './styles.css';
import { getCompanies, publishReview } from './api.js';

const companies = [
  { name: 'UrbanNest Interiors', slug: 'urbannest-interiors', domain: 'urbannest.co', category: 'Home & Living', location: 'United States', city: 'Portland, OR', rating: 4.6, reviews: 1428, claimed: true, verified: true, mark: 'house', description: 'Modular solid-oak furniture and acoustic home studio pieces with white-glove delivery.' },
  { name: 'Northwind Audio', slug: 'northwind-audio', domain: 'northwindaudio.com', category: 'Electronics & Technology', location: 'Canada', city: 'Vancouver, CA', rating: 4.8, reviews: 3210, claimed: true, verified: true, mark: 'audio', description: 'Reference studio monitors and repairable wireless headphones with a 5-year parts guarantee.' },
  { name: 'ClearLedger Finance', slug: 'clearledger-finance', domain: 'clearledger.io', category: 'Financial Services', location: 'United Kingdom', city: 'London, UK', rating: 4.4, reviews: 2890, claimed: true, verified: true, mark: 'finance', description: 'Multi-currency business accounts and transparent international transfers.' },
  { name: 'Wayfarer Stays', slug: 'wayfarer-stays', domain: 'wayfarerstays.com', category: 'Travel & Hospitality', location: 'Germany', city: 'Berlin, DE', rating: 4.1, reviews: 5112, claimed: false, verified: false, mark: 'travel', description: 'Boutique apartment rentals across 40 European cities with flexible cancellation.' },
  { name: 'Velour & Loom', slug: 'velour-and-loom', domain: 'velourloom.com', category: 'Shopping & Fashion', location: 'United States', city: 'Austin, TX', rating: 4.5, reviews: 964, claimed: true, verified: true, mark: 'fashion', description: 'Natural-fibre apparel and transparent, made-to-order clothing.' },
  { name: 'Hearthstone Roasters', slug: 'hearthstone-roasters', domain: 'hearthstoneroasters.com', category: 'Food & Restaurants', location: 'United Kingdom', city: 'Manchester, UK', rating: 4.7, reviews: 742, claimed: true, verified: true, mark: 'coffee', description: 'Small-batch coffee and seasonal subscription deliveries.' }
];

const categories = [
  ['Shopping & Fashion','shopping_bag'], ['Electronics & Technology','devices'], ['Travel & Hospitality','hotel'],
  ['Home & Living','house'], ['Financial Services','account_balance'], ['Education','school'],
  ['Health & Wellness','ecg_heart'], ['Automotive','directions_car'], ['Professional Services','business_center'], ['Food & Restaurants','restaurant']
];

function Logo() {
  return <Link to="/" className="brand" aria-label="Verity home">
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true"><rect width="28" height="28" rx="7" fill="#1D4ED8"/><path d="M8.5 14.3L12.1 17.9L19.5 10.1" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
    <span>VERITY</span>
  </Link>;
}

function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [searchScope, setSearchScope] = useState('Companies');
  const [searchQuery, setSearchQuery] = useState('');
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
    navigate(`/explore${searchQuery ? `?q=${encodeURIComponent(searchQuery)}` : ''}`);
    setOpenDropdown(null);
    setMobileOpen(false);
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
          <Link to="/about#business">For businesses</Link>
        </nav>
      </div>
      <div className="stitch-header-actions">
        <form className="stitch-header-search" onSubmit={submitSearch}>
          <span className="material-symbols-outlined" aria-hidden="true">search</span>
          <input value={searchQuery} onChange={event => setSearchQuery(event.target.value)} aria-label={`Search ${searchScope.toLowerCase()}`} placeholder={`Search ${searchScope.toLowerCase()}...`}/>
          <span className="stitch-search-divider" aria-hidden="true"/>
          <div className="stitch-dropdown">
            <button type="button" className="stitch-scope-trigger" onClick={() => toggleDropdown('scope')} aria-expanded={openDropdown === 'scope'}>
              {searchScope}<span className="material-symbols-outlined">expand_more</span>
            </button>
            {openDropdown === 'scope' && <div className="stitch-dropdown-menu stitch-scope-menu">
              {['Companies', 'Reviews', 'Categories'].map(scope => <button type="button" key={scope} onClick={() => { setSearchScope(scope); setOpenDropdown(null); }}>{scope}</button>)}
            </div>}
          </div>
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
        <span className="material-symbols-outlined" aria-hidden="true">search</span>
        <input value={searchQuery} onChange={event => setSearchQuery(event.target.value)} aria-label={`Search ${searchScope.toLowerCase()}`} placeholder={`Search ${searchScope.toLowerCase()}...`}/>
        <button type="submit" aria-label="Search"><span className="material-symbols-outlined">arrow_forward</span></button>
      </form>
      <nav aria-label="Mobile navigation">
        <Link to="/explore">Explore companies</Link>
        <Link to="/category/home-living">Categories</Link>
        <Link to="/how-it-works">How it works</Link>
        <Link to="/about#business">For businesses</Link>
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
          <Link className="brand" to="/" aria-label="Verity home"><span className="brand-mark">✓</span><span>VERITY</span></Link>
          <p>Independent reviews for more confident decisions.</p>
          <div className="footer-status"><span></span>Independent & consumer-led</div>
        </div>
        <nav className="footer-column" aria-label="Platform links"><b>Platform</b><Link to="/explore">Explore companies</Link><Link to="/category/home-living">Categories</Link><Link to="/write-a-review">Write a review</Link><Link to="/how-it-works">How it works</Link></nav>
        <nav className="footer-column" aria-label="Company links"><b>Company</b><Link to="/about">About Verity</Link><Link to="/help">Help centre</Link><Link to="/about#business">Business solutions</Link><Link to="/help">Trust and safety</Link></nav>
        <nav className="footer-column" aria-label="Legal links"><b>Legal</b><Link to="/help">Community guidelines</Link><Link to="/help">Privacy policy</Link><Link to="/help">Terms and conditions</Link></nav>
      </div>
      <div className="footer-bottom">
        <span>© 2026 Verity Trust Technologies Ltd.</span>
        <div className="footer-social" aria-label="Social links"><a href="#x" aria-label="X">X</a><a href="#linkedin" aria-label="LinkedIn">LinkedIn</a><a href="#instagram" aria-label="Instagram">Instagram</a></div>
      </div>
    </div>
  </footer>;
}

function Stars({ rating, size='small' }) {
  const full = Math.floor(rating);
  return <div className={`stars ${size}`} aria-label={`${rating} out of 5 stars`}>
    {[1,2,3,4,5].map(n => <span key={n} className={n <= full ? 'star filled' : n === full + 1 && rating % 1 >= .5 ? 'star filled soft' : 'star'}>★</span>)}
  </div>;
}

function CompanyMark({ company, large=false }) {
  const icons = { house:'house', audio:'graphic_eq', finance:'account_balance', travel:'landscape', fashion:'diamond', coffee:'coffee' };
  const logos = {
    house: <><rect width="40" height="40" rx="8" fill="#0F172A"/><path d="M10 18.5L20 10L30 18.5V29.5H23.5V22H16.5V29.5H10V18.5Z" fill="#FFFFFF"/><rect x="17.5" y="23" width="5" height="6.5" rx="1" fill="#3B82F6"/></>,
    audio: <><rect width="40" height="40" rx="8" fill="#0F172A"/><circle cx="20" cy="20" r="10.5" stroke="#FFFFFF" strokeWidth="2.5"/><circle cx="20" cy="20" r="5" fill="#2563EB"/><circle cx="20" cy="20" r="2" fill="#FFFFFF"/></>,
    finance: <><rect width="40" height="40" rx="8" fill="#1D4ED8"/><rect x="9" y="12" width="14" height="5" rx="2" fill="#FFFFFF"/><rect x="17" y="18.5" width="14" height="5" rx="2" fill="#93C5FD"/><rect x="9" y="25" width="18" height="3.5" rx="1.75" fill="#FFFFFF" fillOpacity=".85"/></>,
    travel: <><rect width="40" height="40" rx="8" fill="#1E40AF"/><path d="M10 27C10 19.5 14.2 13 20 13C25.8 13 30 19.5 30 27H10Z" fill="#FFFFFF"/><circle cx="20" cy="21" r="3" fill="#1E40AF"/><rect x="10" y="29" width="20" height="2.5" rx="1.25" fill="#93C5FD"/></>
  };
  const logo = logos[company.mark];
  return <div className={`company-mark ${large ? 'large' : ''} mark-${company.mark} ${logo ? 'has-stitch-logo' : ''}`}>
    {logo ? <svg className="company-logo-art" viewBox="0 0 40 40" fill="none" aria-hidden="true">{logo}</svg> : <span className="material-symbols-outlined" aria-hidden="true">{icons[company.mark] || 'business'}</span>}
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
  const suggestions = query ? companies.filter(c => `${c.name} ${c.domain}`.toLowerCase().includes(query.toLowerCase())).slice(0,3) : [];
  const visibleSuggestions = searchFocused ? (suggestions.length ? suggestions : companies.slice(0,3)) : [];
  const sampleReviews = [
    { rating:5, verified:true, title:'Solid oak credenza exceeded expectations', body:'Joinery tolerances were exact and the white-glove crew assembled everything cleanly.', reviewer:'Claire Lindqvist', initials:'CL', company:'UrbanNest Interiors', slug:'urbannest-interiors', date:'Dec 14' },
    { rating:3, verified:false, title:'Good hardware, slow firmware support', body:'Studio monitors sound clear, though support took several days to send the macOS patch.', reviewer:'Marcus Vance', initials:'MV', company:'Northwind Audio', slug:'northwind-audio', date:'Dec 14' },
    { rating:4, verified:true, title:'Clean payroll reconciliation in minutes', body:'Tax exports matched our ledger on the first run and support answered within an hour.', reviewer:'Priya Nair', initials:'PN', company:'ClearLedger Finance', slug:'clearledger-finance', date:'Dec 14' },
    { rating:5, verified:true, title:'Linen drapes arrived beautifully finished', body:'The color matched the swatch kit and the custom hem lengths were spot on.', reviewer:'Daniel Cho', initials:'DC', company:'Velour & Loom', slug:'velour-and-loom', date:'Dec 13' },
    { rating:5, verified:true, title:'eSIM activated before landing', body:'Zero roaming surprises across three countries and speeds stayed consistent on trains.', reviewer:'Amara Lewis', initials:'AL', company:'Northwind Audio', slug:'northwind-audio', date:'Dec 13' },
    { rating:4, verified:false, title:'A calm stay in a great location', body:'The apartment was quiet and well kept, though the elevator was under maintenance.', reviewer:'Marcus Vance', initials:'MV', company:'Wayfarer Stays', slug:'wayfarer-stays', date:'Dec 12' },
    { rating:5, verified:true, title:'Roasted to order and still aromatic', body:'The beans arrived fresh, with a roast date just two days before delivery.', reviewer:'Priya Nair', initials:'PN', company:'Hearthstone Roasters', slug:'hearthstone-roasters', date:'Dec 12' },
    { rating:4, verified:true, title:'Helpful advice without sales pressure', body:'The consultation gave us practical options and a clear, useful plan.', reviewer:'Claire Lindqvist', initials:'CL', company:'UrbanNest Interiors', slug:'urbannest-interiors', date:'Dec 11' }
  ];
  const reviewSlides = Array.from({ length: 4 }, (_, index) => sampleReviews.slice(index * 2, index * 2 + 2));
  const categoryCounts = ['24,810','18,430','15,920','19,640','11,280','8,750','14,310','10,190','21,540','36,420'];
  function submit(e) { e.preventDefault(); navigate(`/explore${query ? `?q=${encodeURIComponent(query)}` : ''}`); }
  function showSlide(next) { setCarouselSlide((next + reviewSlides.length) % reviewSlides.length); }
  const categorySlug = name => name.toLowerCase().replaceAll(' & ','-').replaceAll(' ','-');
  const ratingLabels = ['','Poor','Fair','Good','Great','Excellent'];
  return <>
    <section className="hero">
      <div className="container hero-inner">
        <div className="trust-pill"><span></span> Independent · 4.2M+ verified customer experiences</div>
        <h1>Make every decision with confidence.</h1>
        <p>Discover companies, read real customer outcomes, and compare verified ratings before you buy.</p>
        <div className="hero-search-wrap">
          <form className="hero-search" onSubmit={submit}>
            <div className="search-field"><span className="material-symbols-outlined">search</span><input value={query} onFocus={()=>setSearchFocused(true)} onBlur={()=>window.setTimeout(()=>setSearchFocused(false),120)} onChange={e=>setQuery(e.target.value)} placeholder="Search for a company or website..." aria-label="Search for a company or website"/></div>
            <button className="btn primary" type="submit">Search</button>
          </form>
          {visibleSuggestions.length > 0 && <div className="autocomplete">
            <div className="suggestion-head"><span>Suggested companies</span><span>Verity Score</span></div>
            {visibleSuggestions.map(c => <Link key={c.slug} to={`/company/${c.slug}`} className="suggestion">
              <div className="suggestion-company"><CompanyMark company={c}/><div><b>{c.name}</b><small>{c.domain} · {c.category}</small></div></div>
              <strong className="rating-chip">{c.rating.toFixed(1)} ★</strong>
            </Link>)}
          </div>}
        </div>
        <div className="hero-rating-picker" onMouseLeave={()=>setHoverRating(5)}>
          <span>Rate an experience</span>
          <div className="hero-rating-stars" role="group" aria-label="Choose a rating to write a review">
            {[1,2,3,4,5].map(value=><Link key={value} to={`/write-a-review?rating=${value}`} aria-label={`Rate ${value} star${value===1?'':'s'}`} className={value<=hoverRating?'selected':''} onMouseEnter={()=>setHoverRating(value)}>★</Link>)}
          </div>
          <strong>{hoverRating.toFixed(1)} · {ratingLabels[hoverRating]}</strong>
        </div>
        <div className="trust-strip"><span><span className="material-symbols-outlined">verified_user</span>180,000+ businesses</span><span><span className="material-symbols-outlined">gavel</span>Zero paid review removals</span><Link to="/write-a-review">Write a review <span className="material-symbols-outlined">arrow_forward</span></Link></div>
      </div>
    </section>
    <section className="section"><div className="container">
      <div className="section-heading"><div><h2>Popular companies</h2><p>Frequently researched businesses with strong verification records.</p></div><Link className="text-link" to="/explore">Explore all companies <span className="material-symbols-outlined">arrow_forward</span></Link></div>
      <div className="company-grid">{companies.slice(0,6).map(c => <CompanyCard key={c.slug} company={c}/>)}</div>
    </div></section>
    <section className="section category-band" id="categories"><div className="container">
      <div className="category-band-heading"><div><h2>Explore by category</h2><p>Browse independent company profiles across 10 core industries.</p><small>Illustrative directory counts</small></div><Link to="/explore">Explore all <span className="material-symbols-outlined">arrow_forward</span></Link></div>
      <div className="category-grid">{categories.map(([name,icon],index) => <Link key={name} to={`/category/${categorySlug(name)}`} className="category-card"><span className="category-icon material-symbols-outlined">{icon}</span><span className="category-copy"><h3>{name}</h3><small>{categoryCounts[index]} companies</small></span><span className="material-symbols-outlined category-arrow">arrow_forward</span></Link>)}</div>
    </div></section>
    <section className="section"><div className="container activity-layout">
      <div className="trending-panel"><div className="trending-heading"><div><h2>Trending by activity</h2><p>Review volume reflects active discussion—not quality score.</p></div><span className="live-chip"><i/>Activity</span></div>
        <div className="trending-list">{companies.slice(0,3).map((c,i)=><Link to={`/company/${c.slug}`} className="trending-company" key={c.slug}><span className={`trending-logo trend-${c.mark}`}><CompanyMark company={c}/></span><span className="trending-copy"><b>{c.name}</b><small>{['More reviews this week','Active customer discussion','Recently gaining attention'][i]}</small></span><strong className={c.rating<4?'rating-chip caution':'rating-chip'}>{c.rating.toFixed(1)} ★</strong></Link>)}</div>
      </div>
      <div className="reviews-carousel">
        <div className="carousel-heading"><div><h2>Recently reviewed</h2><p>Customer experiences shared with the community.</p><span className="demo-caption">Illustrative review examples</span></div><div className="carousel-controls"><span>{carouselSlide*2+1}–{carouselSlide*2+2} of 8</span><button type="button" onClick={()=>showSlide(carouselSlide-1)} aria-label="Previous reviews"><span className="material-symbols-outlined">chevron_left</span></button><button type="button" onClick={()=>showSlide(carouselSlide+1)} aria-label="Next reviews"><span className="material-symbols-outlined">chevron_right</span></button></div></div>
        <div className="review-slide-grid">{reviewSlides[carouselSlide].map(review=><article className="carousel-review" key={review.title}>
          <div className="carousel-review-top"><Stars rating={review.rating}/><span className={review.verified?'verified-chip':'unverified-chip'}>{review.verified?'Verified':'Unverified'}</span></div>
          <div className="carousel-review-copy"><h3>{review.title}</h3><p>{review.body}</p></div>
          <div className="carousel-review-author"><div className="avatar">{review.initials}</div><div><b>{review.reviewer}</b><small>on <Link to={`/company/${review.slug}`}>{review.company}</Link> · {review.date}</small></div><Link className="review-company-link" to={`/company/${review.slug}`} aria-label={`${review.company} profile`}><CompanyMark company={companies.find(c=>c.slug===review.slug)||companies[0]}/></Link></div>
        </article>)}</div>
        <div className="carousel-dots" aria-label="Review pages">{reviewSlides.map((_,index)=><button type="button" key={index} className={carouselSlide===index?'active':''} onClick={()=>showSlide(index)} aria-label={`Show reviews ${index*2+1} and ${index*2+2}`}/>)}</div>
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
      <div className="audit-card"><div className="audit-header"><div className="audit-company"><CompanyMark company={companies[0]}/><div><b>UrbanNest Interiors · Review audit</b><small>Illustrative verification preview</small></div></div><span className="verified-chip"><span className="material-symbols-outlined">verified</span>Example</span></div>
        <div className="audit-review"><div><Stars rating={5}/><small>Example customer experience</small></div><p>“Joinery tolerances were exact and the white-glove crew assembled everything cleanly.”</p></div>
        <div className="audit-checks">{[
          ['order','receipt_long','Order reference can be checked','Evidence reviewed'],
          ['spam','shield','Safety screening is applied','Screening'],
          ['lock','lock','Published review remains public','Public record']
        ].map(([id,icon,label,status])=><div key={id} className={`audit-check ${verificationStep===id?'active':''}`}><span className="material-symbols-outlined">{verificationStep===id?'check_circle':icon}</span><b>{label}</b><small>{status}</small></div>)}</div>
        <div className="audit-note"><span className="material-symbols-outlined">info</span><p>This panel explains the review process; it does not represent a live audit or guarantee that a review is verified.</p></div>
      </div>
    </div></section>
    <section className="section cta-section"><div className="container cta-grid"><div className="cta blue"><h2>Share your customer experience</h2><p>One honest review can help thousands of consumers choose confidently.</p><Link className="btn white" to="/write-a-review">Write a review</Link></div><div className="cta pale"><h2>Build trust through transparency.</h2><p>Monitor customer feedback and respond to published reviews.</p><Link className="btn primary" to="/about#business">For businesses</Link></div></div></section>
  </>;
}

function CompanyCard({ company }) {
  return <Link to={`/company/${company.slug}`} className="company-card-home">
    <div className="card-top"><div className="card-company"><CompanyMark company={company}/><div><h3>{company.name}</h3><p>{company.category}</p></div></div>{company.claimed && <span className="verified-chip"><span className="material-symbols-outlined">verified</span>Verified</span>}</div>
    <div className="card-bottom"><div><Stars rating={company.rating}/><b>{company.rating.toFixed(1)}</b></div><span>{company.reviews.toLocaleString()} reviews</span></div>
  </Link>;
}

function ExplorePage() {
  const [params, setParams] = useSearchParams();
  const [query,setQuery]=useState(params.get('q')||'');
  const [databaseCompanies,setDatabaseCompanies]=useState([]);
  const [category,setCategory]=useState('all');
  const [rating,setRating]=useState(0);
  const [minReviews,setMinReviews]=useState(0);
  const [location,setLocation]=useState('all');
  const [verifiedOnly,setVerifiedOnly]=useState(false);
  const [claimed,setClaimed]=useState(false);
  const [sort,setSort]=useState('relevance');
  const [filtersOpen,setFiltersOpen]=useState(false);
  useEffect(()=>{ setQuery(params.get('q')||''); },[params]);
  useEffect(() => {
    getCompanies()
      .then(rows => setDatabaseCompanies(rows.map(c => ({ ...c, rating: Number(c.rating), reviews: Number(c.review_count) }))))
      .catch(() => setDatabaseCompanies([]));
  }, []);
  const source=databaseCompanies.length?databaseCompanies:companies;
  let results=source.filter(c => (!query || `${c.name} ${c.domain}`.toLowerCase().includes(query.toLowerCase())) && (category==='all'||c.category===category) && c.rating>=rating && c.reviews>=minReviews && (location==='all'||c.location===location) && (!verifiedOnly||c.verified) && (!claimed||c.claimed));
  if(sort==='highest') results=[...results].sort((a,b)=>b.rating-a.rating);
  if(sort==='most') results=[...results].sort((a,b)=>b.reviews-a.reviews);
  function search(e){ e.preventDefault(); setParams(query?{q:query}:{}); }
  function reset(){setQuery('');setCategory('all');setRating(0);setMinReviews(0);setLocation('all');setVerifiedOnly(false);setClaimed(false);setParams({});}
  const activeFilters=(category!=='all'?1:0)+(rating?1:0)+(minReviews?1:0)+(location!=='all'?1:0)+(verifiedOnly?1:0)+(claimed?1:0);
  return <main className="page-main explore-page">
    <section className="page-search"><div className="container">
      <nav className="breadcrumb" aria-label="Breadcrumb"><Link to="/">Home</Link><span className="material-symbols-outlined">chevron_right</span><b>Explore companies</b></nav>
      <h1>Discover companies.</h1>
      <p>Compare verified ratings, review distributions, and business response rates.</p>
      <form className="discover-search" onSubmit={search}>
        <div className="search-field"><span className="material-symbols-outlined" aria-hidden="true">search</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search by company name, domain, or keyword..." aria-label="Search companies"/></div>
        <button className="btn primary" type="submit">Search</button>
      </form>
    </div></section>
    <section className="section alt explore-section"><div className="container explore-grid">
      <div className="mobile-filter-bar">
        <button type="button" onClick={()=>setFiltersOpen(value=>!value)} aria-expanded={filtersOpen}>
          <span className="material-symbols-outlined" aria-hidden="true">tune</span>Filters{activeFilters>0&&<b>{activeFilters}</b>}
        </button>
        <span>{results.length} {results.length===1?'company':'companies'}</span>
      </div>
      <aside className={`filters ${filtersOpen?'filters-open':''}`}>
        <div className="filter-head"><h2>Filters</h2><button type="button" onClick={reset}>Reset all</button></div>
        <label>Industry / Category<select value={category} onChange={e=>setCategory(e.target.value)}><option value="all">All categories</option>{[...new Set(source.map(c=>c.category))].map(c=><option key={c}>{c}</option>)}</select></label>
        <div><b>Minimum rating</b><div className="rating-filters">{[0,3.5,4,4.5].map(r=><button type="button" key={r} className={rating===r?'active':''} aria-pressed={rating===r} onClick={()=>setRating(r)}>{r===0?'Any':`${r.toFixed(1)}+ ★`}</button>)}</div></div>
        <label>Minimum reviews<select value={minReviews} onChange={e=>setMinReviews(Number(e.target.value))}><option value={0}>Any review count</option><option value={1000}>1,000+ reviews</option><option value={2500}>2,500+ reviews</option></select></label>
        <label>Location<select value={location} onChange={e=>setLocation(e.target.value)}><option value="all">All regions</option>{[...new Set(source.map(c=>c.location))].map(value=><option key={value}>{value}</option>)}</select></label>
        <div className="filter-checks">
          <label className="check-row"><span>Verified reviews available</span><input type="checkbox" checked={verifiedOnly} onChange={e=>setVerifiedOnly(e.target.checked)}/></label>
          <label className="check-row"><span>Claimed business profile</span><input type="checkbox" checked={claimed} onChange={e=>setClaimed(e.target.checked)}/></label>
        </div>
      </aside>
      <div className="results">
        <div className="result-toolbar">
          <p>Showing <b>{results.length}</b> {results.length===1?'company':'companies'}</p>
          <label>Sort by:<select value={sort} onChange={e=>setSort(e.target.value)}><option value="relevance">Relevance</option><option value="highest">Highest rated</option><option value="most">Most reviewed</option></select></label>
        </div>
        {results.length ? results.map(c=><article className="company-row" key={c.slug}>
          <div className="row-company"><CompanyMark company={c}/><div>
            <div className="row-title"><h3>{c.name}</h3>{c.claimed?<span className="verified-chip"><span className="material-symbols-outlined" aria-hidden="true">verified</span>Claimed</span>:<span className="unclaimed">Unclaimed</span>}</div>
            <p>{c.domain} · {c.category} · {c.city}</p><small>{c.description}</small>
          </div></div>
          <div className="row-rating"><div><Stars rating={c.rating}/><b>{c.rating.toFixed(1)}</b></div><p>{c.reviews.toLocaleString()} reviews</p><Link className={c.claimed?'btn primary':'btn'} to={`/company/${c.slug}`}>View company</Link></div>
        </article>) : <div className="empty-state">
          <span className="material-symbols-outlined" aria-hidden="true">search_off</span><h3>No matching companies found</h3><p>Try broadening your search or clearing active filters.</p><button className="btn primary" onClick={reset}>Reset all filters</button>
        </div>}
      </div>
    </div></section>
  </main>;
}

function CategoryPage() {
  const { slug } = useParams();
  const name = slug ? slug.replaceAll('-',' ').replace(/\b\w/g,c=>c.toUpperCase()).replace('Living','Living') : 'Home & Living';
  const matching=companies.filter(c=>c.category.toLowerCase().includes(name.toLowerCase().split(' ')[0]) || name.includes(c.category));
  const list=matching.length?matching:companies.slice(0,4);
  return <main className="page-main"><section className="page-search"><div className="container"><nav className="breadcrumb"><Link to="/">Home</Link><span>›</span><b>{name}</b></nav><h1>{name}</h1><p>Explore customer experiences and compare companies in this category.</p><div className="discover-search"><div className="search-field"><span className="material-symbols-outlined">search</span><input placeholder={`Search within ${name}...`}/></div><Link className="btn primary" to="/explore">Search</Link></div></div></section><section className="section alt"><div className="container"><div className="section-heading"><h2>Popular businesses</h2></div><div className="company-grid">{list.map(c=><CompanyCard key={c.slug} company={c}/>)}</div></div></section></main>;
}

function CompanyPage() {
  const { slug }=useParams();
  const company=companies.find(c=>c.slug===slug)||companies[0];
  const [follow,setFollow]=useState(false);
  const [method,setMethod]=useState(false);
  const [filter,setFilter]=useState('all');
  const [starFilter,setStarFilter]=useState(0);
  const [search,setSearch]=useState('');
  const [sort,setSort]=useState('recent');
  const [withReply,setWithReply]=useState(false);
  const [helpful,setHelpful]=useState({});
  const [report,setReport]=useState(null);
  const reviews=[
    {id:1,name:'Claire Lindqvist',initials:'CL',product:'Walnut Studio Credenza',rating:5,verified:true,date:'Dec 14, 2026',title:'Solid oak credenza exceeded expectations',body:'Ordered the 72-inch credenza in natural oil finish. Delivery arrived ahead of schedule and the white-glove crew leveled everything carefully. The finish and soft-close drawers are excellent.',response:'Thank you for sharing this, Claire. We are delighted the Portland assembly crew exceeded your expectations.',responseDate:'Dec 15, 2026',helpful:28,theme:'oak delivery'},
    {id:2,name:'Daniel Kowalski',initials:'DK',product:'Acoustic Desk Partition',rating:3,verified:true,date:'Dec 9, 2026',title:'Great build quality, delayed custom stain',body:'The acoustic felt and oak frame feel sturdy and look sharp in my study. The custom finish took six weeks instead of three, with limited status updates.',response:'We apologise for the update gap, Daniel. Your feedback has been shared with our custom-finish team.',responseDate:'Dec 10, 2026',helpful:19,theme:'lead times finish support'},
    {id:3,name:'Amelia Hart',initials:'AH',product:'Showroom Design Consultation',rating:4,verified:false,date:'Dec 4, 2026',title:'Thoughtful advice without sales pressure',body:'The design consultation was helpful and practical. I received clear options and no pressure to choose the most expensive configuration.',response:null,responseDate:null,helpful:11,theme:'advice service consultation'}
  ];
  let visible=reviews.filter(r=>(filter==='all'||(filter==='verified'&&r.verified)||(filter==='positive'&&r.rating>=4)||(filter==='critical'&&r.rating<=3))&&(!starFilter||r.rating===starFilter)&&(!withReply||Boolean(r.response))&&(!search||`${r.title} ${r.body} ${r.theme} ${r.product}`.toLowerCase().includes(search.toLowerCase())));
  if(sort==='helpful') visible=[...visible].sort((a,b)=>b.helpful-a.helpful);
  const distribution=[[5,77,1100],[4,14,200],[3,5,71],[2,2,29],[1,2,28]];
  const hasReviewFilters=filter!=='all'||starFilter>0||Boolean(search)||withReply;
  function clearReviewFilters(){setFilter('all');setStarFilter(0);setSearch('');setWithReply(false);}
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
            <Stars rating={company.rating} size="large"/>
            <b>Excellent</b>
            <small>Based on {company.reviews.toLocaleString()} reviews · Illustrative profile data</small>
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
          <div className="card-title"><span className="material-symbols-outlined" aria-hidden="true">auto_awesome</span><h2>Review insights</h2><span className="chip">Illustrative summary</span></div>
          <div className="insight-grid">
            <div className="positive"><h3><span className="material-symbols-outlined" aria-hidden="true">thumb_up</span>Common positive themes</h3><ul><li>Solid oak joinery and finish accuracy</li><li>Punctual white-glove delivery</li><li>Fast replacement of transit damage</li></ul></div>
            <div className="negative"><h3><span className="material-symbols-outlined" aria-hidden="true">info</span>Common negative themes</h3><ul><li>Custom stain lead-time extensions</li><li>Limited rural delivery windows</li></ul></div>
          </div>
          <div className="review-topics"><span>Frequently mentioned topics:</span>{[['Solid oak','oak'],['White-glove delivery','delivery'],['Lead times','lead time'],['Customer support','support']].map(([label,term])=><button type="button" key={term} onClick={()=>setSearch(term)}>{label}</button>)}</div>
        </div>

        <div className="review-toolbar">
          <div className="review-tabs" role="tablist" aria-label="Filter customer reviews">{[['all','All reviews'],['verified','Verified experiences'],['positive','Positive (4–5★)'],['critical','Critical (1–3★)']].map(([id,label])=><button type="button" role="tab" aria-selected={filter===id} key={id} className={filter===id?'active':''} onClick={()=>setFilter(id)}>{label}</button>)}</div>
          <div className="review-search-sort">
            <div className="search-field"><span className="material-symbols-outlined" aria-hidden="true">search</span><input value={search} onChange={event=>setSearch(event.target.value)} placeholder="Search reviews (e.g. delivery, oak, warranty)..." aria-label="Search reviews"/></div>
            <select value={sort} onChange={event=>setSort(event.target.value)} aria-label="Sort reviews"><option value="recent">Most recent</option><option value="helpful">Most helpful</option></select>
          </div>
          <div className="review-meta-toolbar">
            <p>Showing {visible.length?`1–${visible.length}`:'0'} of {reviews.length} illustrative reviews</p>
            <div>
              <button type="button" className={`reply-filter ${withReply?'active':''}`} onClick={()=>setWithReply(value=>!value)} aria-pressed={withReply}><span className="material-symbols-outlined" aria-hidden="true">forum</span>With company reply</button>
              {hasReviewFilters&&<button type="button" className="clear-review-filters" onClick={clearReviewFilters}><span className="material-symbols-outlined" aria-hidden="true">close</span>Clear filters</button>}
            </div>
          </div>
        </div>
        {visible.length ? <div className="reviews-list">{visible.map(review=><article className="card review-card" key={review.id}>
          <div className="review-head">
            <div className="reviewer"><div className="avatar">{review.initials}</div><div><b>{review.name}</b><small>Purchase · {review.product}</small></div></div>
            <div className="review-date">{review.verified?<span className="verified-chip"><span className="material-symbols-outlined" aria-hidden="true">verified</span>Verified experience</span>:<span className="unverified">Unverified review</span>}<small>{review.date}</small></div>
          </div>
          <Stars rating={review.rating}/><h3>{review.title}</h3><p>{review.body}</p>
          {review.response&&<div className="business-response"><div className="business-response-head"><div><CompanyMark company={company}/><b>Response from {company.name}</b></div><small>{review.responseDate}</small></div><p>{review.response}</p></div>}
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
          <div className="company-about-copy"><span>Illustrative profile</span><h2>About {company.name}</h2><p>{company.description}</p></div>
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

function ReviewPage() {
  const [reviewParams]=useSearchParams();
  const initialRating=Number(reviewParams.get('rating'));
  const initialCompany=companies.find(item=>item.slug===reviewParams.get('company'))?.name||companies[0].name;
  const [rating,setRating]=useState(initialRating>=1&&initialRating<=5?initialRating:0);
  const [exp,setExp]=useState('Purchase');
  const [company,setCompany]=useState(initialCompany);
  const [headline,setHeadline]=useState('');
  const [body,setBody]=useState('');
  const [error,setError]=useState('');
  const [published,setPublished]=useState(false);
  async function submit(e){
    e.preventDefault();
    if(!rating){setError('Please select a star rating from 1 to 5.');return;}
    if(!headline.trim()){setError('Please enter a short headline for your review.');return;}
    if(!body.trim()){setError('Please add details about your experience.');return;}
    setError('');
    const companySlugs = {
      'UrbanNest Interiors': 'urbannest-interiors',
      'Northwind Audio': 'northwind-audio',
      'ClearLedger Finance': 'clearledger-finance',
      'Wayfarer Stays': 'wayfarer-stays',
      'Velour & Loom': 'velour-and-loom',
      'Hearthstone Roasters': 'hearthstone-roasters'
    };
    const companySlug = companySlugs[company];
    if(!companySlug){setError('Choose one of the listed companies before publishing.');return;}
    try {
      await publishReview({ companySlug, reviewerName: 'Verity customer', rating, title: headline.trim(), body: body.trim(), experienceType: exp });
      setPublished(true);
    } catch (error) {
      setError(error.message);
    }
  }
  if(published)return <main className="auth-page"><div className="review-card-confirm"><div className="confirm-icon">✓</div><h1>Your review is published</h1><p>Thank you for sharing an independent review. It is now live on {company}&apos;s profile.</p><div><Link className="btn primary" to={`/company/${companies.find(item=>item.name===company)?.slug||companies[0].slug}`}>View company profile</Link><button className="btn" onClick={()=>{setPublished(false);setRating(0);setHeadline('');setBody('');}}>Write another review</button></div></div></main>;
  return <main className="review-page"><div className="review-form-wrap"><h1>Share your experience</h1><p>Write an honest review to help other consumers make informed decisions.</p><form className="card review-form" onSubmit={submit} noValidate>
    <label>Company<div className="search-field"><span className="material-symbols-outlined">search</span><input value={company} onChange={e=>setCompany(e.target.value)} placeholder="Search by company name or website"/></div></label>
    <div><div className="field-head"><b>Your rating</b><span>{rating?`${rating} star${rating>1?'s':''} selected`:'Select 1 to 5 stars'}</span></div><div className="star-picker">{[1,2,3,4,5].map(n=><button type="button" key={n} className={n<=rating?'active':''} onClick={()=>{setRating(n);setError('')}} aria-label={`${n} star${n>1?'s':''}`}>★</button>)}</div></div>
    <div><b>Experience type</b><div className="experience-types">{['Purchase','Service','Booking','Subscription','Other'].map(x=><button type="button" key={x} className={exp===x?'active':''} onClick={()=>setExp(x)}>{x}</button>)}</div><label className="date-field">Date of experience<input type="date" defaultValue="2026-12-10"/></label></div>
    <label>Review headline<input value={headline} onChange={e=>setHeadline(e.target.value)} placeholder="Summarize your experience in one line"/></label>
    <label>Your review<textarea value={body} onChange={e=>setBody(e.target.value)} rows="5" placeholder="What went well? What could have been better?"/></label>
    <label>Order or booking reference <small>(optional)</small><input placeholder="e.g. UN-482910"/></label>
    {error&&<p className="form-error" role="alert">{error}</p>}
    <div className="form-submit"><p>Companies cannot edit or remove published reviews.</p><button className="btn primary" type="submit">Publish review</button></div>
  </form></div></main>;
}

function AuthPage({ mode }) {
  const [loading,setLoading]=useState(false);
  const [sent,setSent]=useState(false);
  const [error,setError]=useState('');
  function submit(e){e.preventDefault();const data=new FormData(e.currentTarget);const email=data.get('email');if(!email||!email.includes('@')){setError('Enter a valid email address.');return;}setError('');setLoading(true);setTimeout(()=>{setLoading(false);if(mode==='forgot')setSent(true);},700);}
  if(sent)return <main className="auth-page"><div className="auth-card"><div className="confirm-icon">✓</div><h1>Check your email</h1><p>We sent password reset instructions if this account exists.</p><Link className="btn primary" to="/login">Back to log in</Link></div></main>;
  const isSignup=mode==='signup', isForgot=mode==='forgot';
  return <main className="auth-page"><form className="auth-card" onSubmit={submit}><h1>{isForgot?'Reset your password':isSignup?'Create your account':'Welcome back'}</h1><p>{isForgot?'Enter your email to receive reset instructions':isSignup?'Join Verity to follow companies and share experiences':'Log in to manage your reviews and followed companies.'}</p>{isSignup&&<label>Full name<input name="name" required placeholder="Alex Morgan"/></label>}<label>Email address<input name="email" type="email" required placeholder="you@example.com"/></label>{!isForgot&&<label>Password<input name="password" type="password" minLength="6" required placeholder="At least 6 characters"/></label>}<button className="btn primary" disabled={loading}>{loading?'Please wait...':isForgot?'Send reset link':isSignup?'Create account':'Log in'}</button>{error&&<p className="form-error">{error}</p>}<div className="auth-links">{isForgot?<Link to="/login">Back to log in</Link>:<><Link to="/forgot-password">Forgot password?</Link>{isSignup?<span>Already have an account? <Link to="/login">Log in</Link></span>:<span>New to Verity? <Link to="/signup">Create account</Link></span>}</>}</div></form></main>;
}

function InfoPage({ type }) {
  const copy={
    about:{title:'About Verity',text:'Verity is an independent consumer review and business discovery platform designed to make public experiences easier to understand.'},
    help:{title:'Help centre',text:'Find answers about publishing reviews, verification, reporting content, and keeping your account secure.'},
    how:{title:'How it works',text:'Search for a company, compare published experiences, and share your own outcome with the community.'}
  };
  const c=copy[type];
  return <main className="info-page"><section className="info-hero"><div className="container"><span>VERITY</span><h1>{c.title}</h1><p>{c.text}</p></div></section><section className="section"><div className="container info-grid"><article className="card"><h2>For consumers</h2><p>Discover companies, compare ratings, read complete experiences, and submit an honest review.</p><Link className="text-link" to="/explore">Explore companies</Link></article><article className="card"><h2>For businesses</h2><p>Claim a profile, share public information, and respond transparently to customer reviews.</p><Link className="text-link" to="/help">Learn about business profiles</Link></article><article className="card"><h2>Trust and safety</h2><p>Verification badges, reporting tools, and clear review guidelines protect the integrity of published experiences.</p><Link className="text-link" to="/help">Read community guidelines</Link></article></div></section></main>;
}

function App() {
  const location=useLocation();
  useEffect(()=>{
    const titles={ '/':'VERITY — Make every decision with confidence','/explore':'Discover companies — VERITY','/write-a-review':'Write a review — VERITY','/login':'Log in — VERITY','/signup':'Sign up — VERITY','/forgot-password':'Reset password — VERITY','/about':'About — VERITY','/help':'Help centre — VERITY','/how-it-works':'How it works — VERITY'};
    document.title=titles[location.pathname]||'VERITY';
  },[location.pathname]);
  return <><ScrollTop/><Header/><Routes><Route path="/" element={<HomePage/>}/><Route path="/explore" element={<ExplorePage/>}/><Route path="/category/:slug" element={<CategoryPage/>}/><Route path="/company/:slug" element={<CompanyPage/>}/><Route path="/write-a-review" element={<ReviewPage/>}/><Route path="/login" element={<AuthPage mode="login"/>}/><Route path="/signup" element={<AuthPage mode="signup"/>}/><Route path="/forgot-password" element={<AuthPage mode="forgot"/>}/><Route path="/about" element={<InfoPage type="about"/>}/><Route path="/help" element={<InfoPage type="help"/>}/><Route path="/how-it-works" element={<InfoPage type="how"/>}/><Route path="*" element={<InfoPage type="about"/>}/></Routes><Footer/></>;
}

createRoot(document.getElementById('root')).render(<BrowserRouter><App/></BrowserRouter>);
