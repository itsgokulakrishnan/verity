import { useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight, BookOpenText, Building2, ChevronDown, ChevronRight, CircleHelp,
  FileCheck2, Flag, Globe2, KeyRound, LifeBuoy, LockKeyhole,
  PenLine, Scale, Search, X, type LucideIcon
} from 'lucide-react';
import { Footer, Header } from '../components/Layout';
import './help-centre.css';
import '../india.css';

type HelpCategory = {
  id: string;
  name: string;
  description: string;
  Icon: LucideIcon;
};

type HelpArticle = {
  slug: string;
  title: string;
  summary: string;
  category: string;
  keywords: string[];
  popular?: boolean;
};

type HelpDestination = { kind: 'article'; slug: string } | { kind: 'contact' };

const categories: HelpCategory[] = [
  { id: 'getting-started', name: 'Getting Started', description: 'VERITY basics and how to get around.', Icon: BookOpenText },
  { id: 'finding-businesses', name: 'Finding Businesses', description: 'Search listings, categories and new businesses.', Icon: Building2 },
  { id: 'writing-reviews', name: 'Writing & Managing Reviews', description: 'Share an experience and understand review status.', Icon: PenLine },
  { id: 'verification', name: 'Purchase & Evidence Verification', description: 'What evidence can—and cannot—confirm.', Icon: FileCheck2 },
  { id: 'website-checker', name: 'Website Trust Checker', description: 'Understand what a website lookup checks.', Icon: Globe2 },
  { id: 'business-comparison', name: 'Business Comparison', description: 'Compare available information side by side.', Icon: Scale },
  { id: 'account-security', name: 'Account & Security', description: 'Sign-in, verification codes and password help.', Icon: KeyRound },
  { id: 'privacy-guidelines', name: 'Privacy & Review Guidelines', description: 'Public review details and private information.', Icon: LockKeyhole },
  { id: 'reporting-disputes', name: 'Reporting & Disputes', description: 'Reporting concerns and business responses.', Icon: Flag }
];

const articles: HelpArticle[] = [
  { slug: 'what-is-verity', title: 'What is VERITY?', summary: 'Learn how VERITY brings customer experiences together to help people make informed decisions.', category: 'getting-started', keywords: ['purpose', 'platform', 'overview'], popular: true },
  { slug: 'how-to-use-verity', title: 'How do I use VERITY?', summary: 'Search a business, read experiences in context, and compare details that matter to you.', category: 'getting-started', keywords: ['start', 'discover', 'browse'], popular: true },
  { slug: 'find-a-business', title: 'How do I find a business?', summary: 'Search by business name, website or category in the business directory.', category: 'finding-businesses', keywords: ['search', 'lookup', 'domain', 'category'], popular: true },
  { slug: 'business-not-listed', title: 'What if a business is not listed?', summary: 'Send a local demonstration request to suggest a business for the directory.', category: 'finding-businesses', keywords: ['missing', 'request', 'add', 'listing'] },
  { slug: 'write-a-review', title: 'How do I write a business review?', summary: 'The guided form helps you describe your own experience. Purchase evidence is optional.', category: 'writing-reviews', keywords: ['submit', 'share', 'experience', 'review'], popular: true },
  { slug: 'edit-or-update-review', title: 'Can I edit or update a review?', summary: 'Review editing and follow-up updates are not connected in the current preview.', category: 'writing-reviews', keywords: ['change', 'delete', 'living review', 'follow-up'] },
  { slug: 'verified-purchase-label', title: 'What does “verified purchase” mean?', summary: 'A purchase check relates to a customer relationship; it does not prove every review statement.', category: 'verification', keywords: ['evidence', 'receipt', 'proof', 'verified', 'accuracy'], popular: true },
  { slug: 'purchase-evidence-privacy', title: 'Is my receipt or order information public?', summary: 'Purchase evidence is not uploaded by the current review form and should never be included in public review text.', category: 'verification', keywords: ['private', 'privacy', 'invoice', 'order'] },
  { slug: 'website-checker-scope', title: 'What does Website Trust Checker check?', summary: 'The current checker matches known sample businesses; it does not scan websites or assess their security.', category: 'website-checker', keywords: ['scan', 'security', 'safe', 'domain', 'url'] },
  { slug: 'compare-businesses', title: 'How do I compare businesses?', summary: 'Select up to four businesses from compatible categories and review the available details.', category: 'business-comparison', keywords: ['side by side', 'winner', 'selection'], popular: true },
  { slug: 'comparison-missing-information', title: 'Why is some comparison information unavailable?', summary: 'Missing information is shown as unavailable, not as a poor result or a business weakness.', category: 'business-comparison', keywords: ['not enough', 'missing', 'data', 'rating'] },
  { slug: 'sign-in-and-otp', title: 'Can I sign in or receive an OTP?', summary: 'Authentication screens are demonstrations. They do not send OTPs, emails or Google sign-in requests.', category: 'account-security', keywords: ['login', 'password', 'code', 'email', 'google', 'sign in'] },
  { slug: 'reset-password', title: 'How do I reset my password?', summary: 'Password reset is not connected in the current preview; no reset message is sent.', category: 'account-security', keywords: ['forgot', 'reset', 'email', 'security'] },
  { slug: 'public-review-information', title: 'What information appears in a public review?', summary: 'Use only a public display name and details you are comfortable sharing. Keep contact and order details private.', category: 'privacy-guidelines', keywords: ['name', 'public', 'personal', 'guidelines'] },
  { slug: 'privacy-and-review-guidelines', title: 'Where can I read VERITY’s review guidelines?', summary: 'The Trust Centre explains current review handling, privacy limits and which safeguards are not connected.', category: 'privacy-guidelines', keywords: ['policy', 'rules', 'community', 'trust'] },
  { slug: 'report-a-review', title: 'How do I report a review?', summary: 'Report controls are demonstration-only and do not send a report. See the Trust Centre for current status.', category: 'reporting-disputes', keywords: ['concern', 'flag', 'inaccurate', 'misleading'] },
  { slug: 'business-replies-and-disputes', title: 'Can a business reply to or dispute a review?', summary: 'Official business replies and formal dispute workflows are not connected in this build.', category: 'reporting-disputes', keywords: ['response', 'business', 'claim', 'remove', 'dispute'] }
];

const faqItems = [
  {
    question: 'Does a verified-purchase label mean a review is accurate?',
    answer: 'No. It relates to a customer relationship check when that process is available. It cannot verify every opinion or factual claim.',
    article: 'verified-purchase-label'
  },
  {
    question: 'Can I write a review without uploading evidence?',
    answer: 'Yes. Evidence is optional. In this preview, the form does not upload or verify receipts, order references, photos or videos.',
    article: 'purchase-evidence-privacy'
  },
  {
    question: 'Does Website Trust Checker scan a website for security issues?',
    answer: 'No. It can match a URL against the local sample directory. It does not visit or scan a website, check ownership, or assess payment security.',
    article: 'website-checker-scope'
  },
  {
    question: 'Can I report a concern or dispute a review?',
    answer: 'The review-report control is a local demonstration and does not send anything. Formal business replies and dispute handling are not connected.',
    article: 'report-a-review'
  },
  {
    question: 'Are sign-in, OTP and password reset working?',
    answer: 'No. Account pages are demonstrations; they do not authenticate users or send codes, emails or password reset messages.',
    article: 'sign-in-and-otp'
  }
];

const popularArticles = articles.filter(article => article.popular);
const articlePath = (slug: string) => `/help/articles/${slug}`;
const categoryLabel = (id: string) => categories.find(category => category.id === id)?.name || 'Help';

function HelpDestinationNotice({ destination }: { destination: HelpDestination }) {
  const isContact = destination.kind === 'contact';
  const route = isContact ? '/contact' : articlePath(destination.slug);
  return <section className="v-container hc-destination">
    <div className="hc-destination-icon">{isContact ? <LifeBuoy size={22}/> : <BookOpenText size={22}/>}</div>
    <p className="v-eyebrow"><span/>{isContact ? 'CONTACT SUPPORT' : 'HELP ARTICLE'}</p>
    <h1>{isContact ? 'Support contact is not connected yet.' : 'This help article is being prepared.'}</h1>
    <p>{isContact
      ? 'No support message has been sent. For current platform limits and reporting status, visit the Trust Centre.'
      : 'This article route is reserved, but the guide is not published in this preview. Browse the Help Centre for current answers.'}</p>
    <code>{route}</code>
    <div><Link className="v-button" to="/help">Back to Help Centre<ArrowRight size={16}/></Link>{isContact&&<Link className="hc-destination-secondary" to="/trust">Visit Trust Centre</Link>}</div>
  </section>;
}

export default function HelpCentrePage({ destination }: { destination?: HelpDestination }) {
  const navigate = useNavigate();
  const location = useLocation();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLElement>(null);
  const [dialogPath, setDialogPath] = useState('');
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeSuggestion, setActiveSuggestion] = useState(-1);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  const scopedArticles = useMemo(() => articles.filter(article => activeCategory === 'all' || article.category === activeCategory), [activeCategory]);
  const matchingArticles = useMemo(() => {
    const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) return scopedArticles;
    return scopedArticles.filter(article => {
      const searchable = `${article.title} ${article.summary} ${article.keywords.join(' ')} ${categoryLabel(article.category)}`.toLowerCase();
      return terms.every(term => searchable.includes(term));
    });
  }, [query, scopedArticles]);
  const suggestions = (query.trim() ? matchingArticles : popularArticles).slice(0, 5);
  const isArticleRoute = (path: string) => /^\/help\/articles\/[^/]+$/.test(path);

  function open(path: string) {
    if (path === '/help' || path === '/contact' || isArticleRoute(path) || path === '/businesses' || path === '/categories' || path === '/search' || path === '/compare' || path === '/check-website' || path === '/trust' || path === '/write-a-review' || path === '/login' || path === '/signup' || path === '/forgot-password' || path === '/reset-password' || path === '/explore' || path === '/for-businesses' || path === '/about' || path === '/how-it-works' || path === '/terms' || path === '/privacy') {
      navigate(path);
      return;
    }
    setDialogPath(path);
    dialogRef.current?.showModal();
  }

  function selectCategory(id: string) {
    setActiveCategory(id);
    setQuery('');
    setSubmitted(true);
    setSearchOpen(false);
    setActiveSuggestion(-1);
    requestAnimationFrame(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    setSearchOpen(false);
    setActiveSuggestion(-1);
  }

  function onSearchKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown' && suggestions.length) {
      event.preventDefault();
      setSearchOpen(true);
      setActiveSuggestion(index => (index + 1) % suggestions.length);
    } else if (event.key === 'ArrowUp' && suggestions.length) {
      event.preventDefault();
      setActiveSuggestion(index => index <= 0 ? suggestions.length - 1 : index - 1);
    } else if (event.key === 'Enter' && searchOpen && activeSuggestion >= 0) {
      event.preventDefault();
      navigate(articlePath(suggestions[activeSuggestion].slug));
    } else if (event.key === 'Escape') {
      setSearchOpen(false);
      setActiveSuggestion(-1);
    }
  }

  function clearSearch() {
    setQuery('');
    setActiveCategory('all');
    setSubmitted(false);
    setSearchOpen(false);
    searchRef.current?.focus();
  }

  return <div className="verity-home hc-page" lang="en-IN">
    <a className="v-skip" href="#hc-main">Skip to content</a>
    <Header onOpen={open}/>
    {destination
      ? <main id="hc-main"><HelpDestinationNotice destination={destination}/></main>
      : <main id="hc-main">
        <section className="hc-hero">
          <div className="v-container">
            <nav className="hc-breadcrumb" aria-label="Breadcrumb"><Link to="/">Home</Link><ChevronRight size={13}/><span aria-current="page">Help Centre</span></nav>
            <p className="v-eyebrow"><span/>VERITY HELP CENTRE</p>
            <h1>How can we help you?</h1>
            <p className="hc-hero-copy">Find clear answers about reviews, business discovery and what VERITY can—and cannot—do today.</p>
            <div className="hc-search-wrap">
              <form className="hc-search" role="search" onSubmit={submitSearch} onBlur={event => {
                const nextTarget = event.relatedTarget as Node | null;
                if (!nextTarget || !event.currentTarget.contains(nextTarget)) setSearchOpen(false);
              }}>
                <Search size={19} aria-hidden="true"/>
                <input
                  ref={searchRef}
                  id="hc-search-input"
                  type="search"
                  value={query}
                  onChange={event => { setQuery(event.target.value); setSubmitted(false); setActiveSuggestion(-1); }}
                  onFocus={() => setSearchOpen(true)}
                  onKeyDown={onSearchKeyDown}
                  placeholder="Search for an answer"
                  aria-label="Search Help Centre"
                  aria-autocomplete="list"
                  aria-controls={searchOpen ? 'hc-suggestions' : undefined}
                  aria-activedescendant={activeSuggestion >= 0 ? `hc-suggestion-${suggestions[activeSuggestion]?.slug}` : undefined}
                  aria-expanded={searchOpen}
                  role="combobox"
                />
                {query&&<button type="button" className="hc-clear-search" aria-label="Clear search" onClick={clearSearch}><X size={16}/></button>}
                <button className="hc-search-submit" type="submit">Search</button>
                {searchOpen&&<div className="hc-suggestions" id="hc-suggestions" role="listbox" aria-label={query?'Matching help articles':'Suggested help articles'}>
                  <p>{query?'SUGGESTED ANSWERS':'SUGGESTED GUIDES'}</p>
                  {suggestions.length? suggestions.map((article,index)=><button
                    type="button"
                    role="option"
                    id={`hc-suggestion-${article.slug}`}
                    aria-selected={index===activeSuggestion}
                    key={article.slug}
                    onMouseDown={event=>event.preventDefault()}
                    onClick={()=>navigate(articlePath(article.slug))}
                  ><span><BookOpenText size={15}/>{article.title}</span><ArrowRight size={14}/></button>)
                    : <span className="hc-suggestion-empty">No matching articles. Press Search to see alternatives.</span>}
                </div>}
              </form>
              <div className="hc-popular-searches"><span>Quick links:</span>{popularArticles.slice(0,3).map(article=><button type="button" key={article.slug} onClick={()=>{setQuery(article.title);setSubmitted(true);setSearchOpen(false);}}>{article.title}</button>)}</div>
            </div>
          </div>
        </section>

        <div className="v-container hc-body">
          <section className="hc-categories" aria-labelledby="hc-categories-title">
            <div className="hc-section-heading"><div><p className="hc-kicker">BROWSE BY TOPIC</p><h2 id="hc-categories-title">What do you need help with?</h2></div><span>9 topics</span></div>
            <div className="hc-category-grid">
              {categories.map(({id,name,description,Icon})=><button
                type="button"
                key={id}
                className={`hc-category${activeCategory===id?' is-active':''}`}
                aria-pressed={activeCategory===id}
                onClick={()=>selectCategory(id)}
              >
                <span className="hc-category-icon"><Icon size={18}/></span>
                <span className="hc-category-copy"><b>{name}</b><small>{description}</small></span>
                <ChevronRight size={15} aria-hidden="true"/>
              </button>)}
            </div>
          </section>

          {(submitted||activeCategory!=='all')&&<section className="hc-results" id="hc-results" ref={resultsRef} aria-labelledby="hc-results-title" aria-live="polite">
            <div className="hc-section-heading">
              <div><p className="hc-kicker">{activeCategory==='all'?'SEARCH RESULTS':'HELP TOPIC'}</p><h2 id="hc-results-title">{activeCategory==='all'?'Answers that may help':categoryLabel(activeCategory)}</h2></div>
              <button type="button" className="hc-reset" onClick={clearSearch}>Clear filters<X size={14}/></button>
            </div>
            {!query.trim()&&activeCategory==='all'
              ? <div className="hc-empty"><CircleHelp size={20}/><b>Start with a question or choose a topic.</b><span>Search the Help Centre or browse one of the topics above.</span></div>
              : matchingArticles.length
                ? <div className="hc-article-list">{matchingArticles.map(article=><Link className="hc-article-row" to={articlePath(article.slug)} key={article.slug}>
                  <span className="hc-article-icon"><BookOpenText size={16}/></span>
                  <span><b>{article.title}</b><small>{article.summary}</small>                  <em>{categoryLabel(article.category)}</em></span>
                  <ArrowRight size={16}/>
                </Link>)}</div>
                : <div className="hc-empty"><Search size={19}/><b>No help articles found for “{query}”.</b><span>Try a shorter search or browse a topic instead.</span><button type="button" onClick={clearSearch}>Clear search</button></div>}
          </section>}

          <section className="hc-popular" aria-labelledby="hc-popular-title">
            <div className="hc-section-heading"><div><p className="hc-kicker">QUICK ANSWERS</p><h2 id="hc-popular-title">Commonly needed answers</h2></div><span>Curated help guides</span></div>
            <div className="hc-popular-grid">{popularArticles.slice(0,4).map(article=><Link className="hc-popular-card" to={articlePath(article.slug)} key={article.slug}>
              <span><BookOpenText size={16}/></span><b>{article.title}</b><small>{article.summary}</small><i>Read article<ArrowRight size={13}/></i>
            </Link>)}</div>
          </section>

          <section className="hc-faqs" aria-labelledby="hc-faq-title">
            <div className="hc-faq-main">
              <div className="hc-section-heading"><div><p className="hc-kicker">POPULAR QUESTIONS</p><h2 id="hc-faq-title">Answers, without the guesswork.</h2></div></div>
              <div className="hc-faq-list">
                {faqItems.map(item=><details key={item.question}>
                  <summary>{item.question}<ChevronDown size={16}/></summary>
                  <p>{item.answer}</p>
                  <Link to={articlePath(item.article)}>Related help article<ArrowRight size={13}/></Link>
                </details>)}
              </div>
            </div>
            <aside className="hc-related">
              <p className="hc-kicker">RELATED HELP</p>
              <h2>Need a little more detail?</h2>
              <p>These guides explain common tasks and the current limits of the preview.</p>
              {articles.filter(article=>['business-not-listed','comparison-missing-information','public-review-information','business-replies-and-disputes'].includes(article.slug)).map(article=><Link to={articlePath(article.slug)} key={article.slug}>{article.title}<ArrowRight size={14}/></Link>)}
              <Link className="hc-trust-link" to="/trust">Read the Trust Centre<ArrowRight size={14}/></Link>
            </aside>
          </section>

          <section className="hc-contact" aria-labelledby="hc-contact-title">
            <div className="hc-contact-copy"><span><LifeBuoy size={18}/></span><div><h2 id="hc-contact-title">Still looking for an answer?</h2><p>Support messaging is not connected in this preview. Nothing will be sent.</p></div></div>
            <div className="hc-contact-actions">
              <button type="button" onClick={()=>navigate('/contact')}>Contact Support<ArrowRight size={15}/></button>
              <Link to="/trust#reporting"><Flag size={15}/>Report a Concern</Link>
            </div>
          </section>
        </div>
      </main>}
    <Footer onOpen={open}/>
    <dialog ref={dialogRef} className="v-dialog" aria-labelledby="hc-future-title"><button type="button" className="v-icon-button v-dialog-close" aria-label="Close notice" onClick={()=>dialogRef.current?.close()}><X/></button><p className="v-eyebrow">NOT AVAILABLE IN THIS PREVIEW</p><h2 id="hc-future-title">This destination is coming later</h2><p>No information has been submitted.</p><p className="v-route"><small>Prepared destination</small><code>{dialogPath}</code></p><button type="button" className="v-button" onClick={()=>dialogRef.current?.close()}>Back to Help Centre</button></dialog>
  </div>;
}
