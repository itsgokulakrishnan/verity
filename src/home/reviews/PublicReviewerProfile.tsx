import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import type { FormEvent } from 'react';
import { ArrowRight, BadgeCheck, CalendarDays, ChevronLeft, ChevronRight, Flag, MapPin, Search, Share2, ShieldQuestion, Star, X } from 'lucide-react';
import { demoReviewerProfiles } from './publicReviewerData';
import './public-reviewer-profile.css';

type ReviewItem = (typeof demoReviewerProfiles)[number]['reviews'][number];

function Rating({ score }: { score: number }) {
  return <div className="prp-rating" aria-label={`${score} out of 5 stars`}>
    <span aria-hidden="true">{[1, 2, 3, 4, 5].map(value => <Star key={value} size={15} fill={value <= score ? 'currentColor' : 'none'} />)}</span>
    <b>{score.toFixed(1)}</b>
  </div>;
}

function ReviewCard({ review }: { review: ReviewItem }) {
  const verificationLabel = review.verificationStatus === 'verified'
    ? 'Customer relationship verified'
    : review.verificationStatus === 'unverified' ? 'Not verified' : 'Verification not available in sample';
  return <article className="prp-review-card">
    <div className="prp-review-business">
      <div className="prp-business-mark" aria-hidden="true">{review.business.initials}</div>
      <div><b>{review.business.name}</b><small>{review.business.category}</small></div>
      <Rating score={review.score}/>
    </div>
    <h3>{review.title}</h3>
    <p className="prp-review-body">{review.body}</p>
    <div className="prp-review-meta">
      <span><CalendarDays size={14}/>{review.experienceDate || 'Experience date not provided'}</span>
      <Link to="/trust#verification-labels" className={review.verificationStatus === 'verified' ? 'prp-verified' : ''}>
        {review.verificationStatus === 'verified' ? <BadgeCheck size={14}/> : <ShieldQuestion size={14}/>}
        {verificationLabel}
      </Link>
    </div>
    <div className="prp-living-review"><b>Living Review updates</b><span>{review.updates?.length ? `${review.updates.length} updates` : 'Update history not available in this sample'}</span></div>
    <small className="prp-review-context">{review.context} · Publication date not provided in sample</small>
  </article>;
}

export default function PublicReviewerProfile() {
  const { reviewerId } = useParams();
  const profile = demoReviewerProfiles.find(item => item.id === reviewerId);
  const [activeTab, setActiveTab] = useState<'overview' | 'reviews'>('overview');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [verification, setVerification] = useState('all');
  const [sort, setSort] = useState('recent');
  const [page, setPage] = useState(1);
  const [shareOpen, setShareOpen] = useState(false);
  const [shareMessage, setShareMessage] = useState('');
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportPrepared, setReportPrepared] = useState(false);
  const reviews = profile?.reviews ?? [];
  const categories = [...new Set(reviews.map(review => review.business.category))];
  const pageSize = 5;

  const matchingReviews = useMemo(() => {
    const search = query.trim().toLowerCase();
    return reviews.filter(review => {
      const matchesQuery = !search || `${review.title} ${review.body} ${review.business.name} ${review.business.category} ${review.context}`.toLowerCase().includes(search);
      const matchesCategory = category === 'all' || review.business.category === category;
      const status = review.verificationStatus || 'unknown';
      const matchesVerification = verification === 'all' || status === verification;
      return matchesQuery && matchesCategory && matchesVerification;
    }).sort((left, right) => {
      if (sort === 'highest') return right.score - left.score;
      if (sort === 'lowest') return left.score - right.score;
      return (right.publishedAt || '').localeCompare(left.publishedAt || '');
    });
  }, [reviews, query, category, verification, sort]);

  const pageCount = Math.max(1, Math.ceil(matchingReviews.length / pageSize));
  const visibleReviews = matchingReviews.slice((page - 1) * pageSize, page * pageSize);
  const shareUrl = typeof window === 'undefined' ? '' : window.location.href;

  function updateFilter(update: () => void) {
    update();
    setPage(1);
  }

  async function shareProfile() {
    setShareMessage('');
    if (navigator.share) {
      try {
        await navigator.share({ title: `${profile?.name} — VERITY reviewer profile`, url: shareUrl });
        return;
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') return;
        setShareMessage('Sharing is unavailable here. You can copy the profile link instead.');
      }
    }
    setShareOpen(true);
  }

  async function copyProfileLink() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setShareMessage('Profile link copied.');
    } catch {
      setShareMessage('Copy is unavailable here. Select and copy the link above.');
    }
  }

  function prepareReport(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (reportReason) setReportPrepared(true);
  }

  if (!profile) {
    return <main className="page-main prp-page"><section className="container prp-state">
      <ShieldQuestion size={32}/><h1>Sample profile not found</h1>
      <p>This public reviewer profile isn’t part of the current fictional sample dataset.</p>
      <Link className="btn primary" to="/">Back to VERITY</Link>
    </section></main>;
  }

  const verifiedCount = profile.verifiedReviewCount;
  const helpfulCount = profile.helpfulVotesReceived;

  return <main className="page-main prp-page">
    <section className="prp-hero"><div className="container">
      <nav className="breadcrumb" aria-label="Breadcrumb"><Link to="/">Home</Link><span aria-hidden="true">›</span><b>Reviewer profile</b></nav>
      <div className="prp-demo-notice"><ShieldQuestion size={16}/><span>Fictional local profile · Not connected to a reviewer account</span></div>
      <div className="prp-profile-heading">
        <div className="prp-avatar" aria-hidden="true">{profile.initials}</div>
        <div className="prp-profile-identity">
          <span className="prp-eyebrow">PUBLIC REVIEWER PROFILE</span>
          <h1>{profile.name}</h1>
          <div className="prp-profile-meta">
            <span><MapPin size={15}/>{profile.city && profile.country ? `${profile.city}, ${profile.country}` : 'Location not provided'}</span>
            <span><CalendarDays size={15}/>{profile.memberSince ? `Member since ${profile.memberSince}` : 'Member date unavailable'}</span>
          </div>
        </div>
        <div className="prp-profile-actions">
          <button type="button" className="btn" onClick={shareProfile}><Share2 size={16}/>Share Profile</button>
          <button type="button" className="btn" onClick={()=>{setReportOpen(true);setReportPrepared(false);setReportReason('');}}><Flag size={16}/>Report Profile</button>
        </div>
      </div>
      <dl className="prp-metrics">
        <div><dt>Reviews in this sample</dt><dd>{reviews.length}</dd></div>
        <div><dt>Verified purchase reviews</dt><dd>{verifiedCount === null ? 'Not provided' : verifiedCount}</dd></div>
        <div><dt>Helpful votes received</dt><dd>{helpfulCount === null ? 'Not provided' : helpfulCount}</dd></div>
        <p>These are fictional sample entries, not a complete contribution record or reviewer credibility score.</p>
      </dl>
    </div></section>

    <section className="section alt prp-content"><div className="container">
      <div className="prp-tabs" role="tablist" aria-label={`${profile.name} profile sections`}>
        <button type="button" role="tab" id="prp-tab-overview" aria-selected={activeTab === 'overview'} aria-controls="prp-panel-overview" onClick={()=>setActiveTab('overview')}>Overview</button>
        <button type="button" role="tab" id="prp-tab-reviews" aria-selected={activeTab === 'reviews'} aria-controls="prp-panel-reviews" onClick={()=>setActiveTab('reviews')}>Reviews <span>{reviews.length}</span></button>
      </div>

      {activeTab === 'overview' ? <div id="prp-panel-overview" role="tabpanel" aria-labelledby="prp-tab-overview" className="prp-overview">
        <div className="prp-overview-main">
          <section className="card prp-section-card">
            <div className="prp-section-title"><div><span className="prp-eyebrow">CONTRIBUTION SUMMARY</span><h2>Experiences shared</h2></div><span className="prp-subtle-count">{reviews.length} sample {reviews.length === 1 ? 'review' : 'reviews'}</span></div>
            <p className="prp-muted-copy">This preview contains {reviews.length} published sample {reviews.length === 1 ? 'experience' : 'experiences'} for {profile.name}. It may not represent a full history. No credibility score or popularity ranking is calculated.</p>
            <div className="prp-category-list"><b>Categories reviewed</b>{categories.length ? <div>{categories.map(item=><button type="button" key={item} onClick={()=>{setCategory(item);setActiveTab('reviews');setPage(1);}}>{item}<ArrowRight size={14}/></button>)}</div> : <span>Not available in sample data</span>}</div>
          </section>
          <section className="card prp-section-card">
            <div className="prp-section-title"><div><span className="prp-eyebrow">LIVING REVIEW</span><h2>Updates over time</h2></div></div>
            <p className="prp-muted-copy">Follow-up experiences, rating changes, and customer updates are not included in the sample dataset.</p>
          </section>
        </div>
        <aside className="card prp-profile-aside">
          <span className="prp-eyebrow">REVIEW HISTORY</span><h2>Published experiences</h2>
          {reviews.slice(0, 2).map(review=><div className="prp-aside-review" key={review.id}><Rating score={review.score}/><b>{review.title}</b><span>{review.business.name}</span></div>)}
          <button type="button" className="prp-text-action" onClick={()=>setActiveTab('reviews')}>View all sample reviews<ArrowRight size={16}/></button>
        </aside>
      </div> : <div id="prp-panel-reviews" role="tabpanel" aria-labelledby="prp-tab-reviews" className="prp-reviews-panel">
        <div className="prp-reviews-heading"><div><span className="prp-eyebrow">PUBLIC CONTRIBUTIONS</span><h2>Reviews by {profile.name}</h2><p>Search, filter, and sort this local sample history.</p></div><span className="prp-subtle-count">{matchingReviews.length} found</span></div>
        <div className="prp-filters">
          <label className="prp-search"><Search size={17}/><input value={query} onChange={event=>updateFilter(()=>setQuery(event.target.value))} placeholder="Search reviews" aria-label="Search reviews"/></label>
          <label>Category<select value={category} onChange={event=>updateFilter(()=>setCategory(event.target.value))}><option value="all">All categories</option>{categories.map(item=><option key={item} value={item}>{item}</option>)}</select></label>
          <label>Verification<select value={verification} onChange={event=>updateFilter(()=>setVerification(event.target.value))}><option value="all">Any status</option><option value="verified">Verified</option><option value="unverified">Not verified</option><option value="unknown">Not provided</option></select></label>
          <label>Sort<select value={sort} onChange={event=>updateFilter(()=>setSort(event.target.value))}><option value="recent">Most recent</option><option value="highest">Highest rated</option><option value="lowest">Lowest rated</option></select></label>
        </div>
        {visibleReviews.length ? <div className="prp-review-list">{visibleReviews.map(review=><ReviewCard key={review.id} review={review}/>)}</div> : <div className="prp-empty"><Search size={24}/><h3>No matching reviews</h3><p>Try changing the search or filters.</p><button className="btn" type="button" onClick={()=>{setQuery('');setCategory('all');setVerification('all');setSort('recent');setPage(1);}}>Clear filters</button></div>}
        <nav className="prp-pagination" aria-label="Review pages"><button className="btn" type="button" aria-label="Previous page" disabled={page <= 1} onClick={()=>setPage(value=>Math.max(1,value-1))}><ChevronLeft size={17}/>Previous</button><span>Page {page} of {pageCount}</span><button className="btn" type="button" aria-label="Next page" disabled={page >= pageCount} onClick={()=>setPage(value=>Math.min(pageCount,value+1))}>Next<ChevronRight size={17}/></button></nav>
      </div>}
    </div></section>

    {shareOpen&&<div className="prp-modal-backdrop" role="presentation" onMouseDown={()=>setShareOpen(false)}><div className="prp-modal" role="dialog" aria-modal="true" aria-labelledby="prp-share-title" onMouseDown={event=>event.stopPropagation()}>
      <button type="button" className="prp-modal-close" aria-label="Close share dialog" onClick={()=>setShareOpen(false)}><X size={18}/></button><h2 id="prp-share-title">Share reviewer profile</h2><p>Share this fictional sample profile link.</p><label htmlFor="prp-share-link">Profile link</label><input id="prp-share-link" readOnly value={shareUrl} onFocus={event=>event.target.select()}/>{shareMessage&&<p className="prp-modal-status" role="status">{shareMessage}</p>}<div className="prp-modal-actions"><button type="button" className="btn" onClick={()=>setShareOpen(false)}>Close</button><button type="button" className="btn primary" onClick={copyProfileLink}>Copy link</button></div>
    </div></div>}

    {reportOpen&&<div className="prp-modal-backdrop" role="presentation" onMouseDown={()=>setReportOpen(false)}><div className="prp-modal" role="dialog" aria-modal="true" aria-labelledby="prp-report-title" onMouseDown={event=>event.stopPropagation()}>
      {reportPrepared?<><button type="button" className="prp-modal-close" aria-label="Close report dialog" onClick={()=>setReportOpen(false)}><X size={18}/></button><h2 id="prp-report-title">Report prepared</h2><p className="prp-modal-status" role="status">This report has not been sent. Profile reporting is not connected in this preview.</p><div className="prp-modal-actions"><button type="button" className="btn primary" onClick={()=>setReportOpen(false)}>Done</button></div></>:<form onSubmit={prepareReport}><button type="button" className="prp-modal-close" aria-label="Close report dialog" onClick={()=>setReportOpen(false)}><X size={18}/></button><h2 id="prp-report-title">Report this profile</h2><p>This fictional profile is not linked to an account. Reports are not sent from this preview.</p><label htmlFor="prp-report-reason">Reason</label><select required id="prp-report-reason" value={reportReason} onChange={event=>setReportReason(event.target.value)}><option value="" disabled>Select a reason</option><option value="impersonation">Impersonation</option><option value="privacy">Private information</option><option value="abuse">Abusive content</option><option value="other">Something else</option></select><div className="prp-modal-actions"><button type="button" className="btn" onClick={()=>setReportOpen(false)}>Cancel</button><button type="submit" className="btn primary">Prepare report</button></div></form>}
    </div></div>}
  </main>;
}
