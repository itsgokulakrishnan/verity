import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowRight, BadgeCheck, Building2, CheckCircle2, ChevronRight, CircleAlert,
  Globe2, MapPin, Search, ShieldCheck, Store, X
} from 'lucide-react';
import { Header, Footer } from '../components/Layout';
import { businessMemberships, categoryForLabel, childrenOf, parents } from '../categories/data';
import { directory, type DiscoveryBusiness } from '../discover/data';
import { normaliseWebsite } from '../website/data';
import './request-business.css';
import '../india.css';

interface LocalRequest {
  key: string;
  name: string;
  domain: string;
  createdAt: string;
  category?: string;
  subcategory?: string;
  businessType?: RequestFormData['businessType'];
  country?: string;
  state?: string;
  city?: string;
  details?: string;
}

interface RequestStore {
  requests: LocalRequest[];
  error: string;
}

interface RequestFormData {
  name: string;
  url: string;
  category: string;
  subcategory: string;
  businessType: 'online' | 'store' | 'both' | '';
  country: string;
  state: string;
  city: string;
  details: string;
}

const requestStorageKey = 'verity:business-add-requests:v1';
const countries = ['India', 'Australia', 'Canada', 'United Kingdom', 'United States'];

function readRequestStore(): RequestStore {
  try {
    const raw = localStorage.getItem(requestStorageKey);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return { requests: [], error: 'Saved preview requests could not be read. Duplicate checks may be incomplete.' };
    const requests = parsed.filter((item): item is LocalRequest => typeof item === 'object'
      && item !== null
      && typeof (item as LocalRequest).key === 'string'
      && typeof (item as LocalRequest).name === 'string'
      && typeof (item as LocalRequest).domain === 'string'
      && typeof (item as LocalRequest).createdAt === 'string');
    return { requests, error: '' };
  } catch {
    return { requests: [], error: 'Browser storage is unavailable. Requests cannot be saved in this local preview.' };
  }
}

function cleanName(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('en-IN').replace(/[^a-z0-9]+/g, ' ').trim();
}

function toWebsiteValue(value: string) {
  const parsed = normaliseWebsite(value);
  return 'domain' in parsed ? `https://${parsed.domain}` : value;
}

function matchScore(business: DiscoveryBusiness, name: string, website: string) {
  const nameQuery = cleanName(name);
  const businessName = cleanName(business.name);
  const websiteDomain = website.trim() ? normaliseWebsite(website) : null;
  const domainQuery = websiteDomain && 'domain' in websiteDomain
    ? websiteDomain.domain
    : cleanName(website).replace(/\s/g, '');
  const businessDomain = (business.domain || '').toLocaleLowerCase('en-IN').replace(/^www\./, '');
  if (domainQuery && domainQuery === businessDomain) return 5;
  if (nameQuery && nameQuery === businessName) return 4;
  if (nameQuery && businessName.startsWith(nameQuery)) return 3;
  if ((nameQuery && businessName.includes(nameQuery)) || (domainQuery && businessDomain.includes(domainQuery))) return 2;
  return 0;
}

function categoryForBusiness(business: DiscoveryBusiness) {
  const membership = businessMemberships[business.id]?.[0];
  if (membership) {
    const [parentId] = membership.split('/');
    return parentId;
  }
  return categoryForLabel(business.category)?.id || '';
}

function identityKey(name: string, domain: string) {
  if (domain) return `domain:${domain}`;
  return `name:${cleanName(name)}`;
}

export default function RequestBusinessPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const initialUrl = params.get('url') || '';
  const initialName = params.get('name') || '';
  const [form, setForm] = useState<RequestFormData>({
    name: initialName,
    url: initialUrl ? toWebsiteValue(initialUrl) : '',
    category: '',
    subcategory: '',
    businessType: '',
    country: 'India',
    state: '',
    city: '',
    details: ''
  });
  const [requestStore, setRequestStore] = useState<RequestStore>(readRequestStore);
  const [submitState, setSubmitState] = useState<'idle' | 'saved' | 'pending' | 'existing' | 'error'>('idle');
  const [submitMessage, setSubmitMessage] = useState('');
  const [destination, setDestination] = useState('');
  const futureDialog = useRef<HTMLDialogElement>(null);
  const formHeading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    formHeading.current?.focus();
  }, []);

  const matches = useMemo(() => directory
    .map(business => ({ business, score: matchScore(business, form.name, form.url) }))
    .filter(match => match.score > 0)
    .sort((left, right) => right.score - left.score || left.business.name.localeCompare(right.business.name))
    .slice(0, 4), [form.name, form.url]);
  const exactMatch = matches.find(match => match.score >= 4)?.business || null;
  const parsedWebsite = form.url.trim() ? normaliseWebsite(form.url) : null;
  const normalizedDomain = parsedWebsite && 'domain' in parsedWebsite ? parsedWebsite.domain : '';
  const matchingPending = requestStore.requests.find(item =>
    (normalizedDomain && item.domain === normalizedDomain) || cleanName(item.name) === cleanName(form.name)
  ) || null;
  const subcategories = form.category ? childrenOf(form.category) : [];

  useEffect(() => {
    if (!exactMatch) return;
    const membership = businessMemberships[exactMatch.id]?.[0] || '';
    setForm(current => ({
      ...current,
      name: current.name.trim() ? current.name : exactMatch.name,
      url: current.url.trim() ? current.url : exactMatch.domain ? `https://${exactMatch.domain}` : '',
      category: current.category || categoryForBusiness(exactMatch),
      subcategory: current.subcategory || membership,
      country: current.country || 'India',
      city: current.city || exactMatch.location || ''
    }));
  }, [exactMatch]);

  function update<K extends keyof RequestFormData>(key: K, value: RequestFormData[K]) {
    setForm(current => ({ ...current, [key]: value }));
    setSubmitState('idle');
    setSubmitMessage('');
  }

  function open(path: string) {
    const available = ['/request-business', '/businesses', '/categories', '/search', '/check-website', '/compare', '/write-a-review', '/login', '/signup', '/forgot-password', '/reset-password', '/explore', '/for-businesses', '/about', '/help', '/how-it-works', '/terms', '/privacy'];
    if (available.includes(path)) {
      navigate(path);
      return;
    }
    setDestination(path);
    futureDialog.current?.showModal();
  }

  function fillFromBusiness(business: DiscoveryBusiness) {
    const membership = businessMemberships[business.id]?.[0] || '';
    const parentId = membership.split('/')[0] || categoryForBusiness(business);
    setForm(current => ({
      ...current,
      name: business.name,
      url: business.domain ? `https://${business.domain}` : '',
      category: parentId,
      subcategory: membership,
      country: 'India',
      city: business.location || ''
    }));
    setSubmitState('idle');
    setSubmitMessage('');
  }

  function viewExistingBusiness(business: DiscoveryBusiness) {
    navigate(`/businesses?q=${encodeURIComponent(business.name)}`);
  }

  function submitRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitState('idle');
    setSubmitMessage('');
    if (exactMatch) {
      setSubmitState('existing');
      setSubmitMessage(`${exactMatch.name} is already in the sample directory.`);
      return;
    }
    if (!form.name.trim()) {
      setSubmitState('error');
      setSubmitMessage('Enter the business name.');
      return;
    }
    if (!form.category) {
      setSubmitState('error');
      setSubmitMessage('Choose the business category.');
      return;
    }
    if (!form.businessType) {
      setSubmitState('error');
      setSubmitMessage('Choose Online, Physical store, or Both.');
      return;
    }
    let domain = '';
    if (form.url.trim()) {
      const website = normaliseWebsite(form.url);
      if ('error' in website) {
        setSubmitState('error');
        setSubmitMessage(website.error);
        return;
      }
      domain = website.domain;
    }
    const duplicate = requestStore.requests.find(item => (domain && item.domain === domain) || cleanName(item.name) === cleanName(form.name));
    if (duplicate) {
      setSubmitState('pending');
      setSubmitMessage('A request for this business is already pending in this browser preview. Nothing has been sent to VERITY.');
      return;
    }
    if (requestStore.error) {
      setSubmitState('error');
      setSubmitMessage('Browser storage is unavailable, so this preview request could not be saved. No request was submitted.');
      return;
    }
    const request: LocalRequest = {
      key: identityKey(form.name, domain),
      name: form.name.trim(),
      domain,
      createdAt: new Date().toISOString(),
      category: form.category,
      subcategory: form.subcategory,
      businessType: form.businessType,
      country: form.country.trim(),
      state: form.state.trim(),
      city: form.city.trim(),
      details: form.details.trim()
    };
    const next = [...requestStore.requests, request];
    try {
      localStorage.setItem(requestStorageKey, JSON.stringify(next));
      setRequestStore({ requests: next, error: '' });
      setSubmitState('saved');
      setSubmitMessage('This request draft is saved in your browser for demonstration only. It has not been submitted to VERITY or sent for review.');
    } catch {
      setSubmitState('error');
      setSubmitMessage('Browser storage is unavailable, so this preview request could not be saved. No request was submitted.');
    }
  }

  const submitLabel = submitState === 'saved' ? 'Request draft saved locally' : submitState === 'pending' ? 'Request already pending' : submitState === 'existing' ? 'Business already listed' : '';

  return <div className="verity-home rb-page" lang="en-IN">
    <a className="v-skip" href="#rb-main">Skip to content</a>
    <Header onOpen={open}/>
    <main id="rb-main" className="v-container rb-main">
      <nav className="rb-breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a><ChevronRight size={14}/><span aria-current="page">Request a business</span></nav>
      <section className="rb-intro">
        <p className="v-eyebrow">HELP COMPLETE THE DIRECTORY</p>
        <h1>Can’t find a business?</h1>
        <p>Suggest a business for the VERITY directory. We’ll check for existing listings first to help avoid duplicates.</p>
        <p className="rb-process"><ShieldCheck size={16}/>Requesting a listing does not claim, verify, or endorse a business. No owner status or personal contact details are needed.</p>
      </section>

      <div className="rb-layout">
        <section className="rb-form-panel" aria-labelledby="rb-form-title">
          <div className="rb-panel-heading"><span className="rb-heading-icon"><Building2 size={19}/></span><div><h2 id="rb-form-title" ref={formHeading} tabIndex={-1}>Business details</h2><p>Share what you know. You can leave optional location details blank.</p></div></div>
          {requestStore.error&&<p className="rb-storage-notice" role="status">{requestStore.error}</p>}
          {exactMatch&&<div className="rb-existing-match" role="status">
            <div className="rb-match-heading"><BadgeCheck size={18}/><div><b>Existing business found</b><span>We found this business in the local directory. You can open its listing instead of submitting a duplicate.</span></div></div>
            <div className="rb-match-business"><span className="rb-match-mark">{exactMatch.initials}</span><div><b>{exactMatch.name}</b><small>{exactMatch.category} · {exactMatch.location || 'Location unavailable'}</small><small>{exactMatch.domain}</small></div></div>
            <button type="button" className="rb-match-action" onClick={()=>viewExistingBusiness(exactMatch)}>View matching business<ArrowRight size={15}/></button>
          </div>}
          {!exactMatch&&matches.length>0&&<div className="rb-suggestions" aria-label="Possible matching businesses">
            <div><Search size={16}/><b>Possible matches</b><span>Check these before requesting a new listing</span></div>
            {matches.map(({ business })=><article key={business.id}><span className="rb-match-mark">{business.initials}</span><span><b>{business.name}</b><small>{business.category} · {business.domain}</small></span><button type="button" onClick={()=>fillFromBusiness(business)}>Use details</button></article>)}
          </div>}
          {matchingPending&&!exactMatch&&submitState==='idle'&&<div className="rb-pending-notice" role="status"><CircleAlert size={18}/><span><b>Request already pending</b><small>A local preview request for this name or website is stored in this browser. No actual request has been sent.</small></span></div>}

          <form className="rb-form" onSubmit={submitRequest} noValidate>
            <div className="rb-form-grid">
              <label className="rb-field rb-full" htmlFor="rb-website">Business website URL <span className="rb-optional">Optional</span>
                <span className="rb-input-wrap"><Globe2 size={17}/><input id="rb-website" type="text" inputMode="url" autoCapitalize="none" autoCorrect="off" autoComplete="url" placeholder="https://example.com" value={form.url} onChange={event=>update('url', event.target.value)} aria-invalid={submitState === 'error' && !!form.url.trim() && !!parsedWebsite && 'error' in parsedWebsite} /></span>
              </label>
              <label className="rb-field rb-full" htmlFor="rb-name">Business name <span className="rb-required">Required</span>
                <input id="rb-name" autoComplete="organization" maxLength={120} placeholder="Enter the public business name" value={form.name} onChange={event=>update('name', event.target.value)} aria-invalid={submitState === 'error' && !form.name.trim()} />
              </label>
              <label className="rb-field" htmlFor="rb-category">Category <span className="rb-required">Required</span>
                <select id="rb-category" value={form.category} onChange={event=>{update('category', event.target.value);setForm(current=>({...current,subcategory:''}));}}>
                  <option value="">Choose a category</option>{parents.map(item=><option key={item.id} value={item.id}>{item.name}</option>)}
                </select>
              </label>
              <label className="rb-field" htmlFor="rb-subcategory">Subcategory <span className="rb-optional">Optional</span>
                <select id="rb-subcategory" value={form.subcategory} onChange={event=>update('subcategory', event.target.value)} disabled={!form.category}>
                  <option value="">Choose if applicable</option>{subcategories.map(item=><option key={item.id} value={item.id}>{item.name}</option>)}
                </select>
              </label>
            </div>

            <fieldset className="rb-business-type">
              <legend>Business type <span className="rb-required">Required</span></legend>
              <div>{[
                { value: 'online', label: 'Online', Icon: Globe2 },
                { value: 'store', label: 'Physical store', Icon: Store },
                { value: 'both', label: 'Both', Icon: Building2 }
              ].map(({ value, label, Icon })=><label key={value} className={form.businessType === value ? 'selected' : ''}><input type="radio" name="businessType" required value={value} checked={form.businessType === value} onChange={()=>update('businessType', value as RequestFormData['businessType'])}/><Icon size={17}/><span>{label}</span></label>)}</div>
            </fieldset>

            <fieldset className="rb-location">
              <legend><MapPin size={16}/>Location <span className="rb-optional">Optional</span></legend>
              <div className="rb-form-grid">
                <label className="rb-field" htmlFor="rb-country">Country
                  <input id="rb-country" list="rb-country-options" autoComplete="country-name" placeholder="e.g. India" value={form.country} onChange={event=>update('country', event.target.value)} />
                  <datalist id="rb-country-options">{countries.map(country=><option key={country} value={country}/>)}</datalist>
                </label>
                <label className="rb-field" htmlFor="rb-state">State or region
                  <input id="rb-state" autoComplete="address-level1" placeholder="e.g. Maharashtra" value={form.state} onChange={event=>update('state', event.target.value)} />
                </label>
                <label className="rb-field rb-full" htmlFor="rb-city">City
                  <input id="rb-city" autoComplete="address-level2" placeholder="e.g. Pune" value={form.city} onChange={event=>update('city', event.target.value)} />
                </label>
              </div>
            </fieldset>

            <label className="rb-field rb-details" htmlFor="rb-details">Additional information <span className="rb-optional">Optional</span>
              <textarea id="rb-details" maxLength={500} rows={3} placeholder="Anything else that could help us identify the business?" value={form.details} onChange={event=>update('details', event.target.value)} />
              <small>{form.details.length} / 500 characters</small>
            </label>

            {submitMessage&&<div className={`rb-submit-notice rb-submit-${submitState}`} role={submitState === 'error' ? 'alert' : 'status'}><span>{submitLabel && <b>{submitLabel}. </b>}{submitMessage}</span>{submitState === 'existing'&&exactMatch&&<button type="button" onClick={()=>viewExistingBusiness(exactMatch)}>View business<ArrowRight size={14}/></button>}</div>}
            <div className="rb-form-footer"><p>We don’t need your name, email, phone number, or proof of ownership.</p><button className="v-button" type="submit">Submit Request<ArrowRight size={16}/></button></div>
          </form>
        </section>

        <aside className="rb-guidance">
          <section><span className="rb-guidance-icon"><Search size={18}/></span><h2>First, we check for matches</h2><p>We compare your business name and website with the local directory and show close matches before you continue.</p></section>
          <section><span className="rb-guidance-icon"><CheckCircle2 size={18}/></span><h2>A listing request isn’t a claim</h2><p>Anyone can suggest a business. This does not claim or verify its identity, and does not publish a review.</p></section>
          <section className="rb-preview-disclosure"><b>Local demonstration</b><p>No request service is connected. A prepared request is saved only in this browser and is not sent for review.</p></section>
        </aside>
      </div>
    </main>
    <Footer onOpen={open}/>
    <dialog ref={futureDialog} className="v-dialog" aria-labelledby="rb-future-title"><button type="button" className="v-icon-button v-dialog-close" aria-label="Close notice" onClick={()=>futureDialog.current?.close()}><X/></button><p className="v-eyebrow">NOT AVAILABLE IN THIS PREVIEW</p><h2 id="rb-future-title">This destination is coming later</h2><p>No listing request has been sent.</p><p className="v-route"><small>Prepared destination</small><code>{destination}</code></p><button type="button" className="v-button" onClick={()=>futureDialog.current?.close()}>Back to request</button></dialog>
  </div>;
}
