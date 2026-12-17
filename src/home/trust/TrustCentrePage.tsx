import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight, BadgeCheck, Building2, Check, ChevronRight, CircleAlert,
  FileCheck2, Flag, Info, LockKeyhole, MessageSquareText, Scale, ShieldCheck, Star, X
} from 'lucide-react';
import { Footer, Header } from '../components/Layout';
import './trust-centre.css';
import '../india.css';

const sections = [
  ['commitment', 'Our commitment'],
  ['moderation', 'Reviews and moderation'],
  ['verification', 'Verification process'],
  ['verification-labels', 'What labels mean'],
  ['review-handling', 'Suspicious content'],
  ['business-responses', 'Business responses'],
  ['privacy', 'Privacy and evidence'],
  ['ratings', 'Ratings and insights'],
  ['independence', 'Independence'],
  ['reporting', 'Report a concern'],
  ['faq', 'FAQs']
] as const;

const knownRoutes = [
  '/', '/businesses', '/categories', '/search', '/compare', '/check-website', '/trust',
  '/write-a-review', '/login', '/signup', '/forgot-password', '/reset-password',
  '/explore', '/for-businesses', '/about', '/help', '/how-it-works', '/terms', '/privacy'
];

export default function TrustCentrePage() {
  const navigate = useNavigate();
  const futureDialog = useRef<HTMLDialogElement>(null);
  const [futurePath, setFuturePath] = useState('');

  function open(path: string) {
    if (knownRoutes.some(route => path === route || path.startsWith(`${route}?`) || path.startsWith(`${route}/`))) {
      navigate(path);
      return;
    }
    setFuturePath(path);
    futureDialog.current?.showModal();
  }

  return <div className="verity-home tc-page" lang="en-IN">
    <a className="v-skip" href="#tc-main">Skip to content</a>
    <Header onOpen={open}/>
    <main id="tc-main">
      <section className="tc-hero">
        <div className="v-container">
          <nav className="tc-breadcrumb" aria-label="Breadcrumb"><Link to="/">Home</Link><ChevronRight size={13}/><span aria-current="page">Trust &amp; Transparency</span></nav>
          <p className="v-eyebrow"><span/>TRUST &amp; TRANSPARENCY CENTRE</p>
          <h1>Trust begins with transparency.</h1>
          <p className="tc-hero-copy">Here’s what VERITY checks, what its labels mean, and what is not connected yet. Clear limits matter as much as clear commitments.</p>
          <div className="tc-hero-status"><Info size={16}/><span><b>Current product status</b> · This preview uses fictional sample data. Some public review APIs are connected; verification, moderation and reporting workflows are not.</span></div>
        </div>
      </section>

      <div className="v-container tc-layout">
        <aside className="tc-sidebar">
          <nav className="tc-section-nav" aria-label="Trust Centre sections">
            <p>ON THIS PAGE</p>
            {sections.map(([id, label]) => <a href={`#${id}`} key={id}>{label}<ChevronRight size={13}/></a>)}
          </nav>
        </aside>

        <div className="tc-content">
          <section className="tc-section" id="commitment" aria-labelledby="tc-commitment-title">
            <div className="tc-section-heading"><span className="tc-section-number">01</span><div><span className="tc-kicker">OUR COMMITMENT</span><h2 id="tc-commitment-title">Customer reviews should stand on their own.</h2></div></div>
            <p className="tc-intro">VERITY is built to present customer experiences openly, with context for readers and without turning a rating into a guarantee. Positive and critical experiences both belong in the public record.</p>
            <div className="tc-policy-row"><span className="tc-icon"><Scale size={18}/></span><div><b>No paid review removal</b><p>VERITY’s stated policy is that businesses cannot pay to hide critical reviews. This is a platform commitment, not an automated moderation control demonstrated by this preview.</p></div><span className="tc-status tc-status-policy">Stated policy</span></div>
          </section>

          <section className="tc-section" id="moderation" aria-labelledby="tc-moderation-title">
            <div className="tc-section-heading"><span className="tc-section-number">02</span><div><span className="tc-kicker">REVIEW COLLECTION</span><h2 id="tc-moderation-title">What happens when someone submits a review?</h2></div></div>
            <p className="tc-intro">The connected review endpoint validates required fields, rating range, dates and text lengths, checks that the business exists, and stores the review with an <code>unverified</code> status.</p>
            <div className="tc-process" aria-label="Current review submission flow">
              <article><span>01</span><div><b>First-hand account</b><small>The review form asks the writer to confirm this is their experience. A confirmation is not independent proof.</small></div><em className="tc-status-live">In the form</em></article>
              <article><span>02</span><div><b>Basic input checks</b><small>The API validates required fields and allowed formats before storing a live submission.</small></div><em className="tc-status-live">Implemented</em></article>
              <article><span>03</span><div><b>Content moderation</b><small>There is no connected moderation queue, fact-checking service or automatic screening in this build.</small></div><em className="tc-status-planned">Not connected</em></article>
            </div>
            <details className="tc-details"><summary>What the input checks do—and do not do<ChevronRight size={16}/></summary><p>They check form structure, not whether a customer’s account is accurate, whether an incentive was offered, or whether a review describes the full context. Structural validation is not content moderation.</p></details>
          </section>

          <section className="tc-section" id="verification" aria-labelledby="tc-verification-title">
            <div className="tc-section-heading"><span className="tc-section-number">03</span><div><span className="tc-kicker">IDENTITY &amp; PURCHASE CHECKS</span><h2 id="tc-verification-title">A verification label should say exactly what was checked.</h2></div></div>
            <p className="tc-intro">Business identity and a customer’s purchase are separate questions. Neither establishes product quality or proves every statement in a review.</p>
            <div className="tc-check-grid">
              <article id="identity-verification"><span className="tc-icon"><Building2 size={18}/></span><div><h3>Business identity</h3><p>The local directory’s identity badges are fictional examples. No business identity review workflow is connected in this preview. A “Claimed” profile status is not a government-registration check or endorsement.</p><span className="tc-status tc-status-planned">Verification workflow not connected</span></div></article>
              <article id="purchase-verification"><span className="tc-icon"><FileCheck2 size={18}/></span><div><h3>Purchase relationship</h3><p>A verified-purchase label is intended to indicate that a customer relationship was checked. The connected review endpoint currently saves new reviews as unverified; it does not receive or process receipts.</p><span className="tc-status tc-status-planned">Evidence check not connected</span></div></article>
            </div>
            <div className="tc-caution"><ShieldCheck size={18}/><p><b>Verification is not a verdict.</b> A check can add context about a business identity or customer relationship. It cannot certify that every opinion or factual claim is true.</p></div>
          </section>

          <section className="tc-section" id="verification-labels" aria-labelledby="tc-labels-title">
            <div className="tc-section-heading"><span className="tc-section-number">04</span><div><span className="tc-kicker">READING THE LABELS</span><h2 id="tc-labels-title">A badge is useful only when its limits are clear.</h2></div></div>
            <div className="tc-label-list">
              <article><span className="tc-label-icon tc-label-verified"><BadgeCheck size={17}/></span><div><h3>Verified experience / customer relationship verified</h3><p>The interface displays this when a review record has the stored status <code>verified</code>. The current review submission API does not perform that check; new API submissions are stored as <code>unverified</code>.</p></div><span className="tc-status tc-status-record">Stored status</span></article>
              <article><span className="tc-label-icon"><Info size={17}/></span><div><h3>Unverified / not verified</h3><p>The record has no verified status. It is not a finding that the account is false, nor a judgement about the experience.</p></div><span className="tc-status tc-status-record">Stored status</span></article>
              <article><span className="tc-label-icon"><FileCheck2 size={17}/></span><div><h3>Evidence-supported reviews</h3><p>Percentages shown in the local business directory are fictional sample values. The live review API has no evidence-file processing or evidence-coverage calculation connected.</p></div><span className="tc-status tc-status-sample">Sample metric</span></article>
              <article><span className="tc-label-icon"><Building2 size={17}/></span><div><h3>Identity verified / claimed</h3><p>Identity badges in the local directory are sample states. “Claimed” describes a profile status; it should not be read as an independent identity check.</p></div><span className="tc-status tc-status-sample">Sample status</span></article>
            </div>
            <p className="tc-footnote"><Info size={14}/>Missing or unavailable information is not a negative result. Review status and business status are different labels.</p>
          </section>

          <section className="tc-section" id="review-handling" aria-labelledby="tc-handling-title">
            <div className="tc-section-heading"><span className="tc-section-number">05</span><div><span className="tc-kicker">SUSPICIOUS OR MISLEADING CONTENT</span><h2 id="tc-handling-title">Reports and moderation are not the same thing.</h2></div></div>
            <p className="tc-intro">The review form asks for a first-hand experience and accepts both positive and critical ratings. This does not detect incentives, coordinated activity, misleading claims or policy violations.</p>
            <div className="tc-policy-row"><span className="tc-icon"><Flag size={18}/></span><div><b>Reporting in this preview</b><p>Report controls on individual review pages only prepare a local demonstration report. Nothing is sent to VERITY, reviewed by a moderation team or used to change a public listing.</p></div><span className="tc-status tc-status-planned">Not connected</span></div>
            <details className="tc-details"><summary>What safeguards are planned?<ChevronRight size={16}/></summary><p>Review assessment, handling of suspicious or incentivised content, and a working report-review process would require operational policies and connected services. They are not represented as active safeguards here.</p></details>
          </section>

          <section className="tc-section" id="business-responses" aria-labelledby="tc-business-title">
            <div className="tc-section-heading"><span className="tc-section-number">06</span><div><span className="tc-kicker">BUSINESS RESPONSES &amp; DISPUTES</span><h2 id="tc-business-title">Business participation is not a moderation shortcut.</h2></div></div>
            <p className="tc-intro">Public business replies, profile-management tools and formal review disputes are not connected in this build. No business dashboard or dispute queue is available.</p>
            <div className="tc-response-grid">
              <article><MessageSquareText size={18}/><h3>Official replies</h3><p>Not available in the current preview. If a response is added in a future release, it should be clearly separated from the customer’s words.</p><span className="tc-status tc-status-planned">Planned capability</span></article>
              <article><CircleAlert size={18}/><h3>Disputes and corrections</h3><p>No formal dispute, appeal or correction workflow is connected. The preview does not accept a dispute or promise an outcome.</p><span className="tc-status tc-status-planned">Not connected</span></article>
            </div>
          </section>

          <section className="tc-section" id="privacy" aria-labelledby="tc-privacy-title">
            <div className="tc-section-heading"><span className="tc-section-number">07</span><div><span className="tc-kicker">PRIVACY &amp; PURCHASE EVIDENCE</span><h2 id="tc-privacy-title">Private documents should stay private.</h2></div></div>
            <p className="tc-intro">When the connected review API receives a submission, it stores the reviewer display name and review content. It does not receive order references, receipts, or evidence files from the current form.</p>
            <div className="tc-policy-row"><span className="tc-icon"><LockKeyhole size={18}/></span><div><b>Purchase documents are not public</b><p>In this frontend preview, receipts and order references remain local and are not uploaded or verified. Do not include account details, contact information or private order data in the public review text.</p></div><span className="tc-status tc-status-live">Not sent by this form</span></div>
            <details className="tc-details"><summary>What is visible on a public review?<ChevronRight size={16}/></summary><p>The review endpoint stores a public display name, rating, title, review text and optional experience details. The current request body has no fields for receipt images or order references.</p></details>
          </section>

          <section className="tc-section" id="ratings" aria-labelledby="tc-ratings-title">
            <div className="tc-section-heading"><span className="tc-section-number">08</span><div><span className="tc-kicker">RATINGS &amp; CUSTOMER INSIGHTS</span><h2 id="tc-ratings-title">Know what the current score actually represents.</h2></div></div>
            <p className="tc-intro">Connected business profiles receive a rating and review count from stored business records; the interface displays the rating to one decimal place. This build does not recalculate a score from individual reviews or apply verified-purchase weighting.</p>
            <div className="tc-policy-row"><span className="tc-icon"><Star size={18}/></span><div><b>Customer experience summaries</b><p>Strengths, concerns and review excerpts in the local directory are fictional sample content. They are not live sentiment analysis or independently measured performance.</p></div><span className="tc-status tc-status-sample">Sample insights</span></div>
            <details className="tc-details"><summary>How are missing ratings or evidence shown?<ChevronRight size={16}/></summary><p>A business with no recorded reviews is shown as not yet rated. Missing evidence or experience details should remain unavailable rather than being treated as poor performance.</p></details>
          </section>

          <section className="tc-section" id="independence" aria-labelledby="tc-independence-title">
            <div className="tc-section-heading"><span className="tc-section-number">09</span><div><span className="tc-kicker">INDEPENDENCE &amp; FAIR TREATMENT</span><h2 id="tc-independence-title">The same public record should be available to everyone.</h2></div></div>
            <p className="tc-intro">VERITY’s stated policy is that businesses cannot pay to remove critical reviews. Business account management, paid plans and response tools are not currently available in this preview.</p>
            <div className="tc-principles">
              <div><Check size={16}/><span>Ratings and review content are presented as public information.</span></div>
              <div><Check size={16}/><span>A claimed profile is not a verified identity or quality endorsement.</span></div>
              <div><Check size={16}/><span>Verification status adds context; it does not decide which business is best.</span></div>
            </div>
            <p className="tc-footnote"><Info size={14}/>These are platform commitments and current product boundaries, not claims that an automated review-integrity system is running.</p>
          </section>

          <section className="tc-section tc-report-section" id="reporting" aria-labelledby="tc-report-title">
            <div className="tc-section-heading"><span className="tc-section-number">10</span><div><span className="tc-kicker">REPORT A CONCERN</span><h2 id="tc-report-title">See something that needs attention?</h2></div></div>
            <p className="tc-intro">You can preview the report options from an individual review. Reports are not transmitted or reviewed in this build, so this page cannot confirm receipt or action.</p>
            <Link className="tc-report-link" to="/search">Find a review in the directory<ArrowRight size={15}/></Link>
          </section>

          <section className="tc-section tc-faq-section" id="faq" aria-labelledby="tc-faq-title">
            <div className="tc-section-heading"><span className="tc-section-number">11</span><div><span className="tc-kicker">FREQUENTLY ASKED QUESTIONS</span><h2 id="tc-faq-title">Straight answers, including what is not live.</h2></div></div>
            <div className="tc-faq-list">
              <details><summary>Does a verified purchase mean a review is accurate?<ChevronRight size={16}/></summary><p>No. It indicates a customer relationship check when that process is available. It cannot verify every opinion or factual claim.</p></details>
              <details><summary>Can businesses pay to remove a review?<ChevronRight size={16}/></summary><p>VERITY’s stated policy is that businesses cannot pay to hide critical reviews. Business accounts and paid plans are not available in this preview.</p></details>
              <details><summary>Are new reviews automatically verified?<ChevronRight size={16}/></summary><p>No. The connected review API stores new submissions as unverified. There is no receipt upload or verification service connected to the form.</p></details>
              <details><summary>How can I report misleading or incentivised content?<ChevronRight size={16}/></summary><p>Review report controls are demonstration-only and do not send a report. A working review moderation and escalation process is not connected yet.</p></details>
              <details><summary>How is the displayed business rating calculated?<ChevronRight size={16}/></summary><p>The current profile interface displays the rating and review count stored in the company record. This build does not recompute a score from individual reviews or apply purchase-verification weighting.</p></details>
            </div>
          </section>
        </div>
      </div>
    </main>
    <Footer onOpen={open}/>
    <dialog ref={futureDialog} className="v-dialog" aria-labelledby="tc-future-title"><button type="button" className="v-icon-button v-dialog-close" aria-label="Close notice" onClick={()=>futureDialog.current?.close()}><X/></button><p className="v-eyebrow">NOT AVAILABLE IN THIS PREVIEW</p><h2 id="tc-future-title">This destination is coming later</h2><p>No information has been submitted.</p><p className="v-route"><small>Prepared destination</small><code>{futurePath}</code></p><button type="button" className="v-button" onClick={()=>futureDialog.current?.close()}>Back to Trust &amp; Transparency</button></dialog>
  </div>;
}
