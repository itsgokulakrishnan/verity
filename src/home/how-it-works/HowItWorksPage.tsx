import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight, BadgeCheck, Building2, Check, ChevronRight, FileCheck2, Info,
  LockKeyhole, PenLine, Scale, Search, ShieldCheck, Star, X
} from 'lucide-react';
import { Footer, Header } from '../components/Layout';
import { EvidenceBadge, StarRating } from '../components/Cards';
import { SearchBar } from '../components/SearchBar';
import { directory, type DiscoveryBusiness } from '../discover/data';
import { experiences } from '../website/data';
import './how-it-works.css';
import '../india.css';

const knownRoutes = [
  '/', '/businesses', '/categories', '/search', '/compare', '/check-website',
  '/write-a-review', '/login', '/signup', '/forgot-password', '/reset-password',
  '/explore', '/for-businesses', '/about', '/help', '/how-it-works', '/terms', '/privacy'
];

const compareIds = ['sukoon-space', 'aangan-wares'];
const comparisonBusinesses = compareIds
  .map(id => directory.find(business => business.id === id))
  .filter((business): business is DiscoveryBusiness => Boolean(business));

const faqItems = [
  {
    question: 'What does a verified-purchase label tell me?',
    answer: 'It indicates that a customer relationship was checked using available purchase information. It does not confirm that every statement in a review is accurate or that a business is right for you.'
  },
  {
    question: 'Do I need to provide a receipt to write a review?',
    answer: 'No. Purchase evidence is optional. Reviews without a checked purchase can still share a customer’s account, and the verification status should remain clear.'
  },
  {
    question: 'Can I compare businesses with different ratings?',
    answer: 'Yes. Compare up to four businesses from compatible categories. The comparison shows available details side by side; it does not declare an overall winner or generate a trust score.'
  },
  {
    question: 'Are the businesses and reviews on this page real?',
    answer: 'No. This frontend preview uses fictional sample businesses, ratings, review excerpts and verification labels. They illustrate the interface and are not live assessments.'
  },
  {
    question: 'Does VERITY guarantee that a review is true?',
    answer: 'No. Verification can provide context about a customer relationship, not prove every claim. Read the full experience, note what information is missing and use your own judgement.'
  }
];

function percentage(business: DiscoveryBusiness) {
  return business.evidence.total
    ? Math.round(business.evidence.count / business.evidence.total * 100)
    : null;
}

export default function HowItWorksPage() {
  const navigate = useNavigate();
  const futureDialog = useRef<HTMLDialogElement>(null);
  const [futurePath, setFuturePath] = useState('');
  const featured = directory.find(business => business.id === 'raag-audio') || directory[0];
  const reviewExamples = experiences[featured.id]?.reviews || [];

  function open(path: string) {
    if (knownRoutes.some(route => path === route || path.startsWith(`${route}?`) || path.startsWith(`${route}/`))) {
      navigate(path);
      return;
    }
    setFuturePath(path);
    futureDialog.current?.showModal();
  }

  return <div className="verity-home hiw-page" lang="en-IN">
    <a className="v-skip" href="#hiw-main">Skip to content</a>
    <Header onOpen={open}/>
    <main id="hiw-main">
      <section className="hiw-hero">
        <div className="v-container hiw-hero-grid">
          <div className="hiw-hero-copy">
            <nav className="hiw-breadcrumb" aria-label="Breadcrumb"><Link to="/">Home</Link><ChevronRight size={13}/><span aria-current="page">How VERITY works</span></nav>
            <p className="v-eyebrow"><span/>A clearer way to choose</p>
            <h1>Better information.<br/><em>Better decisions.</em></h1>
            <p className="hiw-lede">Search businesses, read the experiences behind the numbers and compare what matters to you—without treating a rating as the whole story.</p>
            <div className="hiw-hero-actions">
              <Link className="v-button" to="/businesses">Explore businesses<ArrowRight size={16}/></Link>
              <Link className="hiw-secondary-link" to="/write-a-review">Share your experience<ArrowRight size={15}/></Link>
            </div>
            <p className="hiw-preview-note"><Info size={15}/>This page uses fictional local sample data to demonstrate the experience.</p>
          </div>

          <article className="hiw-hero-preview" aria-label="Sample business profile preview">
            <div className="hiw-preview-top"><span>BUSINESS SNAPSHOT</span><span className="hiw-sample-tag">Sample data</span></div>
            <div className="hiw-business-head">
              <span className="v-initials tone-raag-audio">{featured.initials}</span>
              <div><h2>{featured.name}</h2><p>{featured.category} · {featured.location}</p></div>
              <Building2 size={18} aria-hidden="true"/>
            </div>
            <StarRating rating={featured.rating}/>
            <EvidenceBadge evidence={featured.evidence}/>
            <div className="hiw-preview-strength"><Check size={15}/><span><small>Customer-reported strength</small>{featured.strength}</span></div>
            <div className="hiw-preview-footer"><ShieldCheck size={15}/><span>Signals add context; they are not endorsements.</span></div>
          </article>
        </div>
      </section>

      <section className="v-container hiw-section hiw-discover" aria-labelledby="hiw-discover-title">
        <div className="hiw-section-copy">
          <span className="hiw-step"><Search size={16}/>01 · DISCOVER</span>
          <h2 id="hiw-discover-title">Start with the business you’re considering.</h2>
          <p>Search by business name, website or category. Explore matching businesses and open a profile to see its overall rating, review count and customer-reported experiences.</p>
          <Link className="hiw-text-link" to="/businesses">Browse the business directory<ArrowRight size={15}/></Link>
        </div>
        <div className="hiw-search-preview">
          <div className="hiw-preview-top"><span>SEARCH THE DIRECTORY</span><span className="hiw-sample-tag">Local sample</span></div>
          <SearchBar onOpen={open}/>
          <div className="hiw-search-result">
            <span className="v-initials tone-raag-audio">{featured.initials}</span>
            <div><b>{featured.name}</b><small>{featured.category} · {featured.domain}</small></div>
            <ArrowRight size={15}/>
          </div>
          <p>Search suggestions and this result are examples, not live listings.</p>
        </div>
      </section>

      <section className="hiw-band">
        <div className="v-container hiw-section hiw-read" aria-labelledby="hiw-read-title">
          <div className="hiw-section-copy">
            <span className="hiw-step"><Star size={16}/>02 · READ THE EXPERIENCE</span>
            <h2 id="hiw-read-title">A rating is a starting point, not the full picture.</h2>
            <p>Look at the number of reviews, when experiences happened, what customers describe and whether supporting evidence is indicated. Positive and critical details can sit side by side.</p>
            <p className="hiw-caveat">A review reflects one person’s account. Evidence can add context, but no label guarantees that every claim is accurate.</p>
          </div>
          <div className="hiw-review-list" aria-label="Fictional example reviews">
            <div className="hiw-preview-top"><span>RECENT EXPERIENCES</span><span className="hiw-sample-tag">Fictional examples</span></div>
            {reviewExamples.slice(0, 2).map(review => (
              <article className="hiw-review" key={`${review.name}-${review.date}`}>
                <div className="hiw-review-top">
                  <span className="hiw-mini-stars" role="img" aria-label={`${review.rating} out of 5 stars`}>
                    {[1, 2, 3, 4, 5].map(star => <Star key={star} size={13} fill={star <= review.rating ? 'currentColor' : 'none'} aria-hidden="true"/> )}
                  </span>
                  {review.purchase
                    ? <span className="hiw-purchase-tag"><BadgeCheck size={13}/>Verified purchase · sample</span>
                    : <span className="hiw-unverified-tag">Not verified · sample</span>}
                </div>
                <p>“{review.text}”</p>
                <small>{review.name} · {review.date}</small>
              </article>
            ))}
            <p className="hiw-preview-disclosure"><Info size={14}/>Purchase verification indicates a customer relationship, not the truth of every statement.</p>
          </div>
        </div>
      </section>

      <section className="v-container hiw-section hiw-verify" aria-labelledby="hiw-verify-title">
        <div className="hiw-section-copy">
          <span className="hiw-step"><FileCheck2 size={16}/>03 · UNDERSTAND VERIFICATION</span>
          <h2 id="hiw-verify-title">Evidence can confirm a transaction—not certify an opinion.</h2>
          <p>When a purchase is checked, its label helps distinguish a customer relationship from an unverified account. It is one useful signal among many, not a quality score or guarantee.</p>
          <p className="hiw-caveat">Business identity checks and purchase checks are different. Neither is an endorsement of a business.</p>
        </div>
        <div className="hiw-privacy-preview">
          <div className="hiw-privacy-row"><span><FileCheck2 size={17}/></span><div><b>Purchase evidence</b><small>Optional · may support a customer relationship</small></div><span className="hiw-privacy-status">Context</span></div>
          <div className="hiw-privacy-row"><span><LockKeyhole size={17}/></span><div><b>Receipts and order details</b><small>Private supporting documents</small></div><span className="hiw-privacy-status">Not public</span></div>
          <div className="hiw-privacy-row"><span><ShieldCheck size={17}/></span><div><b>Review statements</b><small>Remain the reviewer’s own account</small></div><span className="hiw-privacy-status">Not certified</span></div>
          <p><Info size={14}/>In this local preview, files are not uploaded or verified. Reviews can be submitted without evidence.</p>
        </div>
      </section>

      <section className="hiw-band" aria-labelledby="hiw-compare-title">
        <div className="v-container hiw-section hiw-compare">
          <div className="hiw-section-copy">
            <span className="hiw-step"><Scale size={16}/>04 · COMPARE</span>
            <h2 id="hiw-compare-title">Compare the details that matter to you.</h2>
            <p>Place up to four businesses from compatible categories side by side. Compare ratings, review counts, evidence coverage and customer-reported strengths or concerns.</p>
            <p className="hiw-caveat">No overall winner or trust score is generated. Missing information is shown as unavailable, not as a poor result.</p>
            <Link className="hiw-text-link" to={`/compare?businesses=${comparisonBusinesses.map(business => business.id).join(',')}`}>Open this sample comparison<ArrowRight size={15}/></Link>
          </div>
          <div className="hiw-compare-preview">
            <div className="hiw-preview-top"><span>SIDE-BY-SIDE VIEW</span><span className="hiw-sample-tag">Fictional examples</span></div>
            <p className="hiw-table-hint">Scroll horizontally to compare both businesses.</p>
            <div className="hiw-table-scroll" role="region" aria-label="Sample business comparison" tabIndex={0}>
              <table>
                <caption className="v-sr">Sample comparison of two Home and Living businesses</caption>
                <thead><tr><th scope="col">Experience</th>{comparisonBusinesses.map(business => <th scope="col" key={business.id}>{business.name}</th>)}</tr></thead>
                <tbody>
                  <tr><th scope="row">Overall rating</th>{comparisonBusinesses.map(business => <td key={business.id}><b>{business.rating.score?.toFixed(1) ?? 'Not rated'}</b><small>{business.rating.count} reviews</small></td>)}</tr>
                  <tr><th scope="row">Evidence-supported</th>{comparisonBusinesses.map(business => <td key={business.id}>{percentage(business) === null ? 'Not available' : `${percentage(business)}%`}<small>of sample reviews</small></td>)}</tr>
                  <tr><th scope="row">Customer-reported strength</th>{comparisonBusinesses.map(business => <td key={business.id}>{business.strength || 'Not available'}</td>)}</tr>
                  <tr><th scope="row">Customer-reported concern</th>{comparisonBusinesses.map(business => <td key={business.id}>{business.concern || 'Not available'}</td>)}</tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      <section className="v-container hiw-section hiw-share" aria-labelledby="hiw-share-title">
        <div className="hiw-section-copy">
          <span className="hiw-step"><PenLine size={16}/>05 · SHARE YOUR EXPERIENCE</span>
          <h2 id="hiw-share-title">Help the next person decide with more context.</h2>
          <p>Write about your first-hand experience: what happened, when it happened and what stood out. Category ratings, photos and purchase evidence are optional where they apply.</p>
          <p className="hiw-caveat">A purchase check supports the customer relationship; it does not validate every detail in the review. Private purchase documents are never shown publicly.</p>
          <Link className="v-button" to="/write-a-review">Write a business review<ArrowRight size={16}/></Link>
        </div>
        <div className="hiw-composer-preview" aria-label="Preview of the review-writing steps">
          <div className="hiw-preview-top"><span>WRITE A REVIEW</span><span className="hiw-sample-tag">5 guided steps</span></div>
          <ol>
            {[
              ['Select a business', 'Find the business you want to review.'],
              ['Rate your experience', 'Share an overall rating and optional details.'],
              ['Describe what happened', 'Add dates, context, strengths or concerns.'],
              ['Add optional evidence', 'Purchase evidence stays private.'],
              ['Preview and submit', 'Check your review before you send it.']
            ].map(([title, detail], index) => <li key={title}><span>{index < 4 ? <Check size={14}/> : index + 1}</span><div><b>{title}</b><small>{detail}</small></div></li>)}
          </ol>
          <p><Info size={14}/>The local review preview does not publish or send submissions.</p>
        </div>
      </section>

      <section className="hiw-integrity" aria-labelledby="hiw-integrity-title">
        <div className="v-container">
          <div className="hiw-integrity-heading">
            <span className="hiw-step"><ShieldCheck size={16}/>REVIEW INTEGRITY</span>
            <h2 id="hiw-integrity-title">Clear signals. Independent perspectives.</h2>
            <p>VERITY is designed to help people understand what a review can—and cannot—tell them.</p>
          </div>
          <div className="hiw-principles">
            <article><span><Star size={18}/></span><h3>Keep ratings precise</h3><p>Show the available score and review count. A rating is never a substitute for reading the experiences behind it.</p></article>
            <article><span><FileCheck2 size={18}/></span><h3>Separate evidence from opinion</h3><p>Verification labels describe the check performed. They do not prove every customer statement.</p></article>
            <article><span><Info size={18}/></span><h3>Make gaps visible</h3><p>Unavailable information should be identified clearly instead of being presented as a negative result.</p></article>
          </div>
          <p className="hiw-independence-note"><LockKeyhole size={15}/>VERITY’s stated policy is not to offer paid removal of customer reviews. Sample content on this page is fictional.</p>
        </div>
      </section>

      <section className="v-container hiw-faq" aria-labelledby="hiw-faq-title">
        <div className="hiw-faq-heading"><span className="hiw-step">COMMON QUESTIONS</span><h2 id="hiw-faq-title">A little more clarity.</h2></div>
        <div className="hiw-faq-list">
          {faqItems.map(item => <details key={item.question}>
            <summary>{item.question}<ChevronRight size={17}/></summary>
            <p>{item.answer}</p>
          </details>)}
        </div>
      </section>

      <section className="hiw-final-cta">
        <div className="v-container">
          <div><span className="hiw-step">YOUR NEXT STEP</span><h2>Make your next choice with more context.</h2><p>Explore business experiences or add your own first-hand perspective.</p></div>
          <div className="hiw-final-actions"><Link className="v-button" to="/businesses">Explore businesses<ArrowRight size={16}/></Link><Link className="hiw-final-secondary" to="/write-a-review">Write a review<ArrowRight size={15}/></Link></div>
        </div>
      </section>
    </main>
    <Footer onOpen={open}/>
    <dialog ref={futureDialog} className="v-dialog" aria-labelledby="hiw-future-title"><button type="button" className="v-icon-button v-dialog-close" aria-label="Close notice" onClick={()=>futureDialog.current?.close()}><X/></button><p className="v-eyebrow">NOT AVAILABLE IN THIS PREVIEW</p><h2 id="hiw-future-title">This destination is coming later</h2><p>No information has been submitted.</p><p className="v-route"><small>Prepared destination</small><code>{futurePath}</code></p><button type="button" className="v-button" onClick={()=>futureDialog.current?.close()}>Back to How VERITY works</button></dialog>
  </div>;
}
