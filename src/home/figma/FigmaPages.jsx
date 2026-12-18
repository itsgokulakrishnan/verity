import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight, BadgeCheck, Building2, Check, ChevronRight, CircleHelp,
  Clock3, Heart, Image, Package, Search, ShieldCheck, SlidersHorizontal,
  Star, UsersRound, Wrench, X,
} from 'lucide-react';
import './figma-pages.css';

const productRows = [
  { id: 'astra-one-x5', kind: 'Smartphones', brand: 'Astra Mobile', name: 'Astra One X5', price: '₹18,999', rating: '4.5', strength: 'Bright outdoor display', concern: 'Low-light photos lose detail' },
  { id: 'svara-air-buds-pro', kind: 'Earbuds', brand: 'Svara Audio', name: 'Svara Air Buds Pro', price: '₹3,499', rating: '4.4', strength: 'Clear calls indoors', concern: 'Wind noise on calls' },
  { id: 'crisp-air-fryer', kind: 'Air fryers', brand: 'Tava Home', name: 'Crisp 4.5L Air Fryer', price: '₹6,299', rating: '4.6', strength: 'Even cooking for small batches', concern: 'Basket coating needs gentle cleaning' },
  { id: 'kite-nova-5g', kind: 'Smartphones', brand: 'Kite Digital', name: 'Kite Nova 5G', price: '₹22,999', rating: '4.3', strength: 'Battery lasts through a workday', concern: 'Preinstalled apps' },
];

const serviceRows = [
  { id: 'doorstep-ac-care', kind: 'AC servicing', name: 'Doorstep AC Care', brand: 'CoolSet Services', city: 'Bengaluru', price: '₹899', rating: '4.6', strength: 'Explained the work before starting', concern: 'Arrival window moved by an hour' },
  { id: 'breezecare-standard', kind: 'AC servicing', name: 'BreezeCare Standard', brand: 'BreezeCare India', city: 'Bengaluru', price: '₹1,099', rating: '4.4', strength: 'Technician cleaned up afterwards', concern: 'Extra parts charged separately' },
  { id: 'ghar-saaf-clean', kind: 'Home cleaning', name: 'Ghar Saaf Deep Clean', brand: 'Ghar Saaf', city: 'Delhi', price: '₹2,499', rating: '4.5', strength: 'Careful work in the kitchen', concern: 'Some fixtures needed a second pass' },
];

function DemoNotice({ children }) {
  return <div className="fg-demo-notice" role="note"><CircleHelp size={16}/><span>{children}</span></div>;
}

function PageHeading({ eyebrow, title, description, children }) {
  return <section className="fg-page-heading"><div className="fg-container fg-heading-inner">
    <p className="fg-eyebrow">{eyebrow}</p>
    <h1>{title}</h1>
    {description && <p className="fg-lede">{description}</p>}
    {children}
  </div></section>;
}

export function ProductDiscovery() {
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState(params.get('q') || '');
  const [kind, setKind] = useState(params.get('kind') || '');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const list = useMemo(() => productRows.filter(item =>
    (!kind || item.kind === kind)
    && (!query.trim() || `${item.name} ${item.brand} ${item.kind}`.toLowerCase().includes(query.trim().toLowerCase()))
  ), [kind, query]);

  function submit(event) {
    event.preventDefault();
  }

  function reset() {
    setQuery('');
    setKind('');
    setParams({});
  }

  return <main className="fg-page">
    <PageHeading eyebrow="Product research" title={<>Discover <em>products.</em></>} description="See how products hold up in everyday use. Compare models and understand the strengths and trade-offs customers report.">
      <form className="fg-search" role="search" onSubmit={submit}>
        <Search size={20}/>
        <input value={query} onChange={event => setQuery(event.target.value)} aria-label="Search products" placeholder="Product name, brand or model"/>
        {query && <button type="button" aria-label="Clear search" onClick={() => setQuery('')}><X size={16}/></button>}
        <button type="submit">Search</button>
      </form>
    </PageHeading>
    <section className="fg-content">
      <div className="fg-container">
        <DemoNotice>This is a clearly labelled preview catalogue. Product details and customer experiences are fictional; no retailer listing or booking is connected.</DemoNotice>
        <div className="fg-type-strip" aria-label="Product types">
          {[['All types', ''], ['Smartphones', 'Smartphones'], ['Earbuds', 'Earbuds'], ['Air fryers', 'Air fryers']].map(([label, value]) =>
            <button type="button" aria-pressed={kind === value} key={label} onClick={() => setKind(value)}>{label}</button>
          )}
        </div>
        <div className="fg-results-toolbar">
          <div><h2>Product results</h2><p>{list.length} preview products</p></div>
          <button className="fg-filter-button" type="button" onClick={() => setFiltersOpen(value => !value)} aria-expanded={filtersOpen}><SlidersHorizontal size={16}/>Filters</button>
        </div>
        {filtersOpen && <div className="fg-mobile-filters"><label>Product type<select value={kind} onChange={event => setKind(event.target.value)}><option value="">All types</option><option>Smartphones</option><option>Earbuds</option><option>Air fryers</option></select></label><button type="button" onClick={reset}>Reset filters</button></div>}
        {list.length ? <div className="fg-product-grid">{list.map(item => <article className="fg-product-card" key={item.id}>
          <div className="fg-product-art" role="img" aria-label={`Illustration for ${item.name}`}><Package size={52}/><span>{item.kind}</span></div>
          <div className="fg-product-copy"><p className="fg-brand">{item.brand}</p><h3>{item.name}</h3><p className="fg-price">{item.price}<small> indicative</small></p>
            <div className="fg-rating"><Star size={15} fill="currentColor"/><strong>{item.rating}</strong><span>preview rating</span></div>
            <div className="fg-product-facts"><p><Check size={15}/><span><b>Strength:</b> {item.strength}</span></p><p><CircleHelp size={15}/><span><b>Concern:</b> {item.concern}</span></p></div>
            <button type="button" className="fg-card-link">View product<ArrowRight size={15}/></button>
          </div>
        </article>)}</div> : <div className="fg-empty"><Package size={28}/><h3>No matching products</h3><p>Try a broader name or select another product type.</p><button type="button" onClick={reset}>Clear filters</button></div>}
      </div>
    </section>
  </main>;
}

export function ServiceDiscovery() {
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState(params.get('q') || '');
  const [kind, setKind] = useState(params.get('kind') || '');
  const [city, setCity] = useState('');
  const list = serviceRows.filter(item =>
    (!kind || item.kind === kind)
    && (!city || item.city === city)
    && (!query.trim() || `${item.name} ${item.brand} ${item.kind} ${item.city}`.toLowerCase().includes(query.trim().toLowerCase()))
  );

  function reset() {
    setQuery('');
    setKind('');
    setCity('');
    setParams({});
  }

  return <main className="fg-page">
    <PageHeading eyebrow="Service research" title="Discover services" description="Compare providers by what customers experienced, from arrival times to how concerns were handled. No bookings are made on VERITY."/>
    <section className="fg-content">
      <div className="fg-container fg-discovery-layout">
        <aside className="fg-filter-panel">
          <h2><SlidersHorizontal size={17}/>Filters</h2>
          <label>Search services<input value={query} onChange={event => setQuery(event.target.value)} placeholder="Try home cleaning or Bengaluru"/></label>
          <label>Category<select value={kind} onChange={event => setKind(event.target.value)}><option value="">All services</option><option>AC servicing</option><option>Home cleaning</option></select></label>
          <label>City<select value={city} onChange={event => setCity(event.target.value)}><option value="">All cities</option><option>Bengaluru</option><option>Delhi</option></select></label>
          <button type="button" onClick={reset}>Clear filters</button>
        </aside>
        <div className="fg-results">
          <DemoNotice>This preview uses fictional services and experiences. Confirm real providers and prices independently before booking.</DemoNotice>
          <div className="fg-results-toolbar"><div><h2>Service results</h2><p>{list.length} preview services</p></div></div>
          {list.length ? <div className="fg-service-grid">{list.map(item => <article className="fg-service-card" key={item.id}>
            <span className="fg-service-icon"><Wrench size={22}/></span><p className="fg-brand">{item.brand}</p><h3>{item.name}</h3><p>{item.kind} · {item.city}</p>
            <div className="fg-rating"><Star size={15} fill="currentColor"/><strong>{item.rating}</strong><span>preview rating</span></div>
            <p className="fg-service-price">{item.price}<small> indicative</small></p>
            <p className="fg-service-copy"><b>Customers mention:</b> {item.strength}.</p>
            <Link to="/request-listing?type=services">Request an unlisted service<ArrowRight size={15}/></Link>
          </article>)}</div> : <div className="fg-empty"><Wrench size={28}/><h3>No matching services</h3><p>Try another term or broaden the filters.</p><button type="button" onClick={reset}>Show all services</button></div>}
        </div>
      </div>
    </section>
  </main>;
}

export function AskVerity() {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  function submit(event) {
    event.preventDefault();
    if (question.trim().length < 10) return;
    setAnswer('Look for the exact purchase, location and timeframe in the review detail, then compare similar experiences rather than relying on one rating. Verify the business independently before making a decision.');
  }
  return <main className="fg-page">
    <PageHeading eyebrow="Ask VERITY" title="Ask a research question" description="Explore a question across sample business, product and service experiences."/>
    <section className="fg-content"><div className="fg-container fg-narrow">
      <DemoNotice>This demo response is general guidance. It does not verify a business or generate a confirmed answer from uploaded evidence.</DemoNotice>
      <form className="fg-question" onSubmit={submit}>
        <label htmlFor="fg-question">Your question<textarea id="fg-question" minLength={10} required value={question} onChange={event => setQuestion(event.target.value)} placeholder="For example: What should I check about delivery and refunds?"/></label>
        <button type="submit">Ask VERITY<ArrowRight size={16}/></button>
      </form>
      {answer && <article className="fg-answer"><span><ShieldCheck size={18}/>VERITY guidance</span><p>{answer}</p></article>}
    </div></section>
  </main>;
}

export function ListingRequest() {
  const [params] = useSearchParams();
  const [type, setType] = useState(params.get('type') || 'business');
  const [name, setName] = useState('');
  const [done, setDone] = useState(false);
  function submit(event) {
    event.preventDefault();
    setDone(true);
  }
  return <main className="fg-page">
    <PageHeading eyebrow="Request a listing" title="Can’t find it on VERITY?" description="Suggest a business, product or service that should have a profile."/>
    <section className="fg-content"><div className="fg-container fg-narrow">
      {done ? <article className="fg-request-success"><BadgeCheck size={30}/><h2>Request preview saved</h2><p>This is a frontend preview. No listing request was sent or stored for review.</p><button type="button" onClick={() => { setDone(false); setName(''); }}>Submit another preview</button></article> :
      <form className="fg-request-form" onSubmit={submit}>
        <label>Listing type<select value={type} onChange={event => setType(event.target.value)}><option value="business">Business</option><option value="products">Product</option><option value="services">Service</option></select></label>
        <label>{type === 'business' ? 'Business name' : type === 'products' ? 'Product name' : 'Service or provider name'}<input required value={name} onChange={event => setName(event.target.value)} placeholder="Enter the name"/></label>
        <label>Website or source <span>(optional)</span><input type="url" placeholder="https://"/></label>
        <label>Additional information <span>(optional)</span><textarea placeholder="Category, location or details that may help"/></label>
        <button type="submit">Submit preview request<ArrowRight size={16}/></button>
        <p>This form does not submit a real listing request.</p>
      </form>}
    </div></section>
  </main>;
}

export function CookiePreferences() {
  const [analytics, setAnalytics] = useState(false);
  const [personalisation, setPersonalisation] = useState(false);
  const [saved, setSaved] = useState(false);
  return <main className="fg-page"><PageHeading eyebrow="Your choices" title="Cookie preferences" description="Preview optional preference categories. This prototype does not enable analytics or advertising."/><section className="fg-content"><div className="fg-container fg-narrow"><form className="fg-request-form" onSubmit={event => { event.preventDefault(); setSaved(true); }}>
    <div className="fg-preference-row"><div><h2>Essential</h2><p>Required for the website to work.</p></div><strong>Always on</strong></div>
    <label className="fg-toggle-row"><span><b>Analytics</b><small>Understand how people navigate the website.</small></span><input type="checkbox" checked={analytics} onChange={event => { setAnalytics(event.target.checked); setSaved(false); }}/></label>
    <label className="fg-toggle-row"><span><b>Personalisation</b><small>Remember optional display preferences.</small></span><input type="checkbox" checked={personalisation} onChange={event => { setPersonalisation(event.target.checked); setSaved(false); }}/></label>
    <button type="submit">Save preferences</button>{saved && <p role="status" className="fg-saved">Preferences saved for this session.</p>}
  </form></div></section></main>;
}
