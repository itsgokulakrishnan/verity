import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, Check, ChevronRight, CircleAlert, FileText, ImagePlus,
  Info, LockKeyhole, Save, Search, ShieldCheck, Star, Upload, X,
} from 'lucide-react';
import { directory } from '../discover/data';
import { buildRequestBusinessUrlFromQuery } from '../request-business/requestBusinessUtils';
import './write-review.css';

type Step = 1 | 2 | 3 | 4 | 5;
type AspectKey = 'quality' | 'value' | 'delivery' | 'support' | 'refund';
type AspectRatings = Record<AspectKey, number | null>;
type DirectoryMode = 'loading' | 'live' | 'demo';
type Notice = { kind: 'info' | 'error' | 'success'; message: string };

interface ReviewBusiness {
  slug: string;
  name: string;
  domain: string;
  category: string;
  location: string;
  initials: string;
  rating: number | null;
  reviewCount: number;
}

interface ApiBusinessRecord {
  slug: string;
  name: string;
  domain: string;
  category: string;
  location?: string;
  city?: string;
  mark?: string;
  rating?: string | number;
  review_count?: string | number;
}

interface LocalAttachment {
  id: string;
  file: File;
  previewUrl?: string;
}

interface ReviewDraft {
  version: 1;
  step: Step;
  businessSlug: string;
  businessQuery: string;
  rating: number;
  aspects: AspectRatings;
  title: string;
  body: string;
  experienceDate: string;
  purchaseChannel: 'online' | 'offline' | '';
  strengths: string;
  concerns: string;
  reviewerName: string;
  savedAt: string;
}

const DRAFT_KEY = 'verity:business-review-draft:v1';
const MAX_FILE_BYTES = 10 * 1024 * 1024;
const MAX_MEDIA_FILES = 4;
const steps = [
  { number: 1, label: 'Business' },
  { number: 2, label: 'Ratings' },
  { number: 3, label: 'Experience' },
  { number: 4, label: 'Evidence' },
  { number: 5, label: 'Review' },
] as const;
const aspectOptions: { key: AspectKey; label: string }[] = [
  { key: 'quality', label: 'Product or service quality' },
  { key: 'value', label: 'Value for money' },
  { key: 'delivery', label: 'Delivery reliability' },
  { key: 'support', label: 'Customer support' },
  { key: 'refund', label: 'Refund and return experience' },
];
const emptyAspects: AspectRatings = { quality: null, value: null, delivery: null, support: null, refund: null };

function isApiBusiness(value: unknown): value is ApiBusinessRecord {
  if (typeof value !== 'object' || value === null) return false;
  const record = value as Record<string, unknown>;
  return typeof record.slug === 'string'
    && typeof record.name === 'string'
    && typeof record.domain === 'string'
    && typeof record.category === 'string';
}

function toApiBusiness(record: ApiBusinessRecord): ReviewBusiness {
  const initials = record.mark?.trim() || record.name.split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase();
  const rating = Number(record.rating);
  return {
    slug: record.slug,
    name: record.name,
    domain: record.domain,
    category: record.category,
    location: record.city || record.location || '',
    initials,
    rating: Number.isFinite(rating) && rating > 0 ? rating : null,
    reviewCount: Number(record.review_count) || 0,
  };
}

const localBusinesses: ReviewBusiness[] = directory.map(business => ({
  slug: business.id,
  name: business.name,
  domain: business.domain || '',
  category: business.category,
  location: business.location || '',
  initials: business.initials,
  rating: business.rating.score,
  reviewCount: business.rating.count,
}));

function isReviewDraft(value: unknown): value is ReviewDraft {
  if (typeof value !== 'object' || value === null) return false;
  const draft = value as Partial<ReviewDraft>;
  const aspectValues = draft.aspects && Object.values(draft.aspects);
  return draft.version === 1
    && typeof draft.step === 'number' && Number.isInteger(draft.step) && draft.step >= 1 && draft.step <= 5
    && typeof draft.businessSlug === 'string'
    && typeof draft.businessQuery === 'string'
    && typeof draft.rating === 'number' && Number.isInteger(draft.rating) && draft.rating >= 0 && draft.rating <= 5
    && typeof draft.aspects === 'object' && draft.aspects !== null && !Array.isArray(draft.aspects)
    && aspectValues?.length === 5 && aspectValues.every(value => value === null || (typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 5))
    && typeof draft.title === 'string'
    && typeof draft.body === 'string'
    && typeof draft.experienceDate === 'string'
    && (draft.purchaseChannel === '' || draft.purchaseChannel === 'online' || draft.purchaseChannel === 'offline')
    && typeof draft.strengths === 'string'
    && typeof draft.concerns === 'string'
    && typeof draft.reviewerName === 'string'
    && typeof draft.savedAt === 'string';
}

function normalizeSearch(value: string) {
  return value.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0];
}

function BusinessMark({ business }: { business: ReviewBusiness }) {
  return <span className="wr-business-mark" aria-hidden="true">{business.initials}</span>;
}

function RatingControl({
  label,
  value,
  onChange,
  optional = false,
}: {
  label: string;
  value: number | null;
  onChange: (value: number | null) => void;
  optional?: boolean;
}) {
  return (
    <fieldset className="wr-rating-control">
      <legend>{label}{optional && <span>Optional</span>}</legend>
      <div className="wr-star-row" role="group" aria-label={`${label} rating`}>
        {[1, 2, 3, 4, 5].map(star => (
          <button
            type="button"
            className={value !== null && star <= value ? `is-active wr-tone-${value <= 2 ? 'low' : value === 3 ? 'mid' : 'high'}` : ''}
            key={star}
            aria-label={`${label}: ${star} ${star === 1 ? 'star' : 'stars'}`}
            aria-pressed={value === star}
            onClick={() => onChange(star)}
          >
            <Star size={20} aria-hidden="true" fill={value !== null && star <= value ? 'currentColor' : 'none'} />
          </button>
        ))}
        {optional && (
          <button type="button" className={`wr-skip-rating${value === null ? ' is-selected' : ''}`} aria-pressed={value === null} onClick={() => onChange(null)}>
            Skip
          </button>
        )}
      </div>
    </fieldset>
  );
}

function ReviewStars({ rating }: { rating: number }) {
  return (
    <span className="wr-preview-stars" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map(star => (
        <Star key={star} size={15} aria-hidden="true" fill={star <= rating ? 'currentColor' : 'none'} />
      ))}
    </span>
  );
}

function AttachmentList({
  files,
  onRemove,
  kind,
}: {
  files: LocalAttachment[];
  onRemove: (id: string) => void;
  kind: 'media' | 'evidence';
}) {
  if (!files.length) return null;
  return (
    <ul className={`wr-attachment-list wr-attachment-${kind}`}>
      {files.map(item => (
        <li key={item.id}>
          {item.previewUrl && item.file.type.startsWith('image/')
            ? <img src={item.previewUrl} alt={`Local preview of ${item.file.name}`} />
            : item.previewUrl && item.file.type.startsWith('video/')
              ? <video src={item.previewUrl} controls aria-label={`Local preview of ${item.file.name}`} />
              : <span className="wr-file-icon"><FileText size={18} aria-hidden="true" /></span>}
          <span className="wr-file-description"><strong>{item.file.name}</strong><small>{(item.file.size / (1024 * 1024)).toFixed(1)} MB · Local preview only</small></span>
          <button type="button" aria-label={`Remove ${item.file.name}`} onClick={() => onRemove(item.id)}><X size={16} aria-hidden="true" /></button>
        </li>
      ))}
    </ul>
  );
}

export default function WriteReview() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const requestedCompanySlug = searchParams.get('company') || '';
  const initialRating = Number(searchParams.get('rating'));
  const [businesses, setBusinesses] = useState<ReviewBusiness[]>([]);
  const [directoryMode, setDirectoryMode] = useState<DirectoryMode>('loading');
  const [directoryNotice, setDirectoryNotice] = useState('');
  const [selectedSlug, setSelectedSlug] = useState('');
  const [businessQuery, setBusinessQuery] = useState('');
  const [step, setStep] = useState<Step>(1);
  const [highestStep, setHighestStep] = useState<Step>(1);
  const [rating, setRating] = useState(Number.isInteger(initialRating) && initialRating >= 1 && initialRating <= 5 ? initialRating : 0);
  const [aspects, setAspects] = useState<AspectRatings>(emptyAspects);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [experienceDate, setExperienceDate] = useState('');
  const [purchaseChannel, setPurchaseChannel] = useState<'online' | 'offline' | ''>('');
  const [strengths, setStrengths] = useState('');
  const [concerns, setConcerns] = useState('');
  const [orderReference, setOrderReference] = useState('');
  const [reviewerName, setReviewerName] = useState('');
  const [consent, setConsent] = useState(false);
  const [mediaFiles, setMediaFiles] = useState<LocalAttachment[]>([]);
  const [evidenceFiles, setEvidenceFiles] = useState<LocalAttachment[]>([]);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [submissionMode, setSubmissionMode] = useState<'demo' | 'live'>('demo');
  const [uploadAvailability, setUploadAvailability] = useState({
    publicMediaReady: false,
    privateEvidenceReady: false,
  });
  const [submitting, setSubmitting] = useState(false);
  const [draftAvailable, setDraftAvailable] = useState(false);
  const previewUrls = useRef(new Set<string>());
  const mediaInput = useRef<HTMLInputElement>(null);
  const evidenceInput = useRef<HTMLInputElement>(null);
  const selectedBusiness = businesses.find(business => business.slug === selectedSlug) || null;
  const normalizedQuery = normalizeSearch(businessQuery);
  const searchResults = useMemo(() => businesses.filter(business => (
    !normalizedQuery
    || `${business.name} ${business.domain} ${business.category} ${business.location}`.toLowerCase().includes(normalizedQuery)
    || normalizeSearch(business.domain).includes(normalizedQuery)
  )).slice(0, 6), [businesses, normalizedQuery]);

  useEffect(() => {
    let active = true;
    fetch('/api/evidence-status')
      .then(response => response.ok ? response.json() : null)
      .then(result => {
        if (!active || !result || typeof result !== 'object') return;
        setUploadAvailability({
          publicMediaReady: result.publicMediaReady === true,
          privateEvidenceReady: result.privateEvidenceReady === true,
        });
      })
      .catch(() => {
        if (active) setUploadAvailability({ publicMediaReady: false, privateEvidenceReady: false });
      });
    async function loadBusinesses() {
      try {
        const response = await fetch('/api/companies');
        if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) {
          throw new Error('Business directory service is unavailable.');
        }
        const records: unknown = await response.json();
        if (!Array.isArray(records) || !records.every(isApiBusiness)) {
          throw new Error('Business directory response was invalid.');
        }
        const liveBusinesses = records.map(toApiBusiness);
        if (!active) return;
        setBusinesses(liveBusinesses);
        setDirectoryMode('live');
        const requestedBusiness = liveBusinesses.find(business => business.slug === requestedCompanySlug);
        if (requestedBusiness) {
          setSelectedSlug(requestedBusiness.slug);
          setBusinessQuery(requestedBusiness.name);
          setStep(2);
          setHighestStep(2);
        }
      } catch {
        if (!active) return;
        setBusinesses(localBusinesses);
        setDirectoryMode('demo');
        setDirectoryNotice('The live business directory is unavailable. Fictional local businesses are shown for preview; reviews cannot be submitted from this page.');
        const requestedBusiness = localBusinesses.find(business => business.slug === requestedCompanySlug);
        if (requestedBusiness) {
          setSelectedSlug(requestedBusiness.slug);
          setBusinessQuery(requestedBusiness.name);
          setStep(2);
          setHighestStep(2);
        }
      }
    }
    void loadBusinesses();
    return () => { active = false; };
  }, [requestedCompanySlug]);

  useEffect(() => {
    try {
      setDraftAvailable(Boolean(localStorage.getItem(DRAFT_KEY)));
    } catch {
      setNotice({ kind: 'error', message: 'Draft storage is unavailable in this browser. You can continue without saving a draft.' });
    }
  }, []);

  useEffect(() => () => {
    previewUrls.current.forEach(url => URL.revokeObjectURL(url));
    previewUrls.current.clear();
  }, []);

  function makeAttachment(file: File): LocalAttachment {
    const previewUrl = file.type.startsWith('image/') || file.type.startsWith('video/') ? URL.createObjectURL(file) : undefined;
    if (previewUrl) previewUrls.current.add(previewUrl);
    return { id: `${Date.now()}-${Math.random().toString(36).slice(2)}`, file, previewUrl };
  }

  function removeAttachment(id: string, type: 'media' | 'evidence') {
    const items = type === 'media' ? mediaFiles : evidenceFiles;
    const removed = items.find(item => item.id === id);
    if (removed?.previewUrl) {
      URL.revokeObjectURL(removed.previewUrl);
      previewUrls.current.delete(removed.previewUrl);
    }
    if (type === 'media') setMediaFiles(current => current.filter(item => item.id !== id));
    else setEvidenceFiles(current => current.filter(item => item.id !== id));
  }

  function handleMediaSelect(event: ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(event.target.files || []);
    event.target.value = '';
    const supportedTypes = new Set(['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/quicktime']);
    const invalid = selected.find(file => !supportedTypes.has(file.type));
    if (invalid) {
      setNotice({ kind: 'error', message: 'Choose JPEG, PNG, WebP, MP4, or QuickTime files for the customer-experience gallery.' });
      return;
    }
    if (selected.some(file => file.size > MAX_FILE_BYTES)) {
      setNotice({ kind: 'error', message: 'Each photo or video must be 10 MB or smaller.' });
      return;
    }
    if (mediaFiles.length + selected.length > MAX_MEDIA_FILES) {
      setNotice({ kind: 'error', message: `Add up to ${MAX_MEDIA_FILES} supporting photos or videos.` });
      return;
    }
    setNotice(null);
    const additions = selected.map(makeAttachment);
    setMediaFiles(current => [...current, ...additions]);
  }

  function handleEvidenceSelect(event: ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(event.target.files || []);
    event.target.value = '';
    const file = selected[0];
    if (!file) return;
    if (selected.length > 1 || file.size > MAX_FILE_BYTES || !['image/jpeg', 'image/png', 'application/pdf'].includes(file.type)) {
      setNotice({ kind: 'error', message: 'Choose one JPEG, PNG, or PDF invoice, receipt, or order confirmation up to 10 MB.' });
      return;
    }
    setNotice(null);
    const attachment = makeAttachment(file);
    evidenceFiles.forEach(item => {
      if (item.previewUrl) {
        URL.revokeObjectURL(item.previewUrl);
        previewUrls.current.delete(item.previewUrl);
      }
    });
    setEvidenceFiles([attachment]);
  }

  function selectBusiness(business: ReviewBusiness) {
    setSelectedSlug(business.slug);
    setBusinessQuery(business.name);
    setNotice(null);
    setStep(1);
  }

  function validateStep(current: Step): string {
    if (current === 1 && !selectedBusiness) return 'Choose a business from the list before continuing.';
    if (current === 2 && !rating) return 'Select an overall rating from 1 to 5 stars. Any rating is welcome.';
    if (current === 3) {
      if (title.trim().length < 5) return 'Add a short, specific review title (at least 5 characters).';
      if (body.trim().length < 30) return 'Add a little more detail about what happened (at least 30 characters).';
      if (!experienceDate) return 'Choose the date of your experience.';
      if (!purchaseChannel) return 'Choose whether the experience was online or in person.';
    }
    return '';
  }

  function continueStep() {
    const validation = validateStep(step);
    if (validation) {
      setNotice({ kind: 'error', message: validation });
      return;
    }
    setNotice(null);
    if (step < 5) {
      const next = (step + 1) as Step;
      setStep(next);
      setHighestStep(current => Math.max(current, next) as Step);
    }
  }

  function goToStep(next: Step) {
    if (next > highestStep) return;
    setStep(next);
    setNotice(null);
  }

  function saveDraft() {
    const draft: ReviewDraft = {
      version: 1,
      step,
      businessSlug: selectedSlug,
      businessQuery,
      rating,
      aspects,
      title,
      body,
      experienceDate,
      purchaseChannel,
      strengths,
      concerns,
      reviewerName,
      savedAt: new Date().toISOString(),
    };
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
      setDraftAvailable(true);
      setNotice({ kind: 'success', message: 'Draft saved on this device. Order references, consent and attachments were not saved.' });
    } catch {
      setNotice({ kind: 'error', message: 'This browser could not save the draft. Your current entries are still on this page.' });
    }
  }

  function resumeDraft() {
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (!saved) {
        setDraftAvailable(false);
        setNotice({ kind: 'info', message: 'No saved draft was found on this device.' });
        return;
      }
      const parsed: unknown = JSON.parse(saved);
      if (!isReviewDraft(parsed)) {
        setNotice({ kind: 'error', message: 'The saved draft could not be read. Clear it to start a new review.' });
        return;
      }
      setSelectedSlug(parsed.businessSlug);
      setBusinessQuery(parsed.businessQuery);
      setRating(parsed.rating);
      setAspects(parsed.aspects);
      setTitle(parsed.title);
      setBody(parsed.body);
      setExperienceDate(parsed.experienceDate);
      setPurchaseChannel(parsed.purchaseChannel);
      setStrengths(parsed.strengths);
      setConcerns(parsed.concerns);
      setReviewerName(parsed.reviewerName);
      setStep(parsed.step);
      setHighestStep(parsed.step);
      setOrderReference('');
      setMediaFiles([]);
      setEvidenceFiles([]);
      setConsent(false);
      setDraftAvailable(false);
      setNotice({ kind: 'info', message: 'Draft restored. Files, order references and consent were not stored; add them again if needed.' });
    } catch {
      setNotice({ kind: 'error', message: 'The saved draft could not be read. Draft storage may be unavailable in this browser.' });
    }
  }

  function discardDraft() {
    try {
      localStorage.removeItem(DRAFT_KEY);
      setDraftAvailable(false);
      setNotice({ kind: 'info', message: 'Saved draft removed from this device.' });
    } catch {
      setNotice({ kind: 'error', message: 'The saved draft could not be removed from this browser.' });
    }
  }

  function validateReview(): string {
    for (const stepToCheck of [1, 2, 3] as const) {
      const validation = validateStep(stepToCheck);
      if (validation) {
        setStep(stepToCheck);
        setHighestStep(current => Math.max(current, stepToCheck) as Step);
        return validation;
      }
    }
    if (!consent) return 'Confirm that this is your first-hand experience before submitting.';
    if (directoryMode === 'live' && !selectedBusiness) return 'Choose a listed business before submitting this review.';
    if (directoryMode === 'live' && mediaFiles.length && !uploadAvailability.publicMediaReady) {
      return 'Public review media storage is unavailable. Remove the local file previews to submit a text-only review.';
    }
    if (directoryMode === 'live' && evidenceFiles.length && !uploadAvailability.privateEvidenceReady) {
      return 'Private purchase-evidence storage is unavailable. Remove the local file preview to submit without it.';
    }
    return '';
  }

  async function uploadReviewAttachment(uploadToken: string, file: File, kind: 'media' | 'purchase_evidence') {
    const reservationResponse = await fetch('/api/review-media', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Verity-Upload-Token': uploadToken,
      },
      body: JSON.stringify({
        action: 'initiate',
        kind,
        fileName: file.name,
        contentType: file.type,
        byteSize: file.size,
      }),
    });
    const reservation = await reservationResponse.json().catch(() => ({}));
    if (!reservationResponse.ok) throw new Error(reservation.error || 'A secure file upload could not be started.');
    const uploaded = await fetch(reservation.uploadUrl, {
      method: 'PUT',
      headers: reservation.requiredHeaders,
      body: file,
    });
    if (!uploaded.ok) throw new Error('The secure file upload did not complete.');
    const completeResponse = await fetch('/api/review-media', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Verity-Upload-Token': uploadToken,
      },
      body: JSON.stringify({ action: 'complete', uploadId: reservation.uploadId }),
    });
    const completion = await completeResponse.json().catch(() => ({}));
    if (!completeResponse.ok) throw new Error(completion.error || 'The uploaded file could not be scanned and finalized.');
  }

  async function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validation = validateReview();
    if (validation) {
      setNotice({ kind: 'error', message: validation });
      return;
    }
    if (directoryMode !== 'live' || !selectedBusiness) {
      setSubmissionMode('demo');
      setSubmitted(true);
      setNotice(null);
      return;
    }
    setSubmitting(true);
    setNotice(null);
    try {
      const response = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          companySlug: selectedBusiness.slug,
          reviewerName: reviewerName.trim() || 'Anonymous reviewer',
          rating,
          title: title.trim(),
          body: body.trim(),
          experienceType: purchaseChannel === 'online' ? 'Online purchase' : 'In-person purchase',
          experienceDate,
          purchaseChannel,
          aspectRatings: aspects,
          strengths: strengths.trim(),
          concerns: concerns.trim(),
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || 'Unable to submit your review. Your review was not published.');
      setSubmissionMode('live');
      if (mediaFiles.length || evidenceFiles.length) {
        if (typeof result.uploadToken !== 'string') {
          setNotice({
            kind: 'error',
            message: result.uploadWarning || 'Your review was published, but secure file uploads are not available. The selected files were not sent.',
          });
        } else {
          try {
            for (const attachment of mediaFiles) {
              await uploadReviewAttachment(result.uploadToken, attachment.file, 'media');
            }
            for (const attachment of evidenceFiles) {
              await uploadReviewAttachment(result.uploadToken, attachment.file, 'purchase_evidence');
            }
            setNotice({
              kind: 'success',
              message: 'Your files were securely uploaded. Purchase evidence remains private and does not by itself verify the review.',
            });
          } catch (uploadError) {
            setNotice({
              kind: 'error',
              message: `Your review was published, but a file could not be uploaded: ${uploadError instanceof Error ? uploadError.message : 'upload failed'}`,
            });
          }
        }
      } else if (result.uploadWarning) {
        setNotice({ kind: 'info', message: result.uploadWarning });
      }
      setSubmitted(true);
    } catch (reason) {
      setNotice({ kind: 'error', message: reason instanceof Error ? reason.message : 'Unable to submit your review. Your review was not published.' });
    } finally {
      setSubmitting(false);
    }
  }

  function startAnotherReview() {
    setSubmitted(false);
    setSelectedSlug('');
    setBusinessQuery('');
    setStep(1);
    setHighestStep(1);
    setRating(0);
    setAspects({ ...emptyAspects });
    setTitle('');
    setBody('');
    setExperienceDate('');
    setPurchaseChannel('');
    setStrengths('');
    setConcerns('');
    setOrderReference('');
    setReviewerName('');
    setConsent(false);
    setMediaFiles([]);
    setEvidenceFiles([]);
    setNotice(null);
  }

  const reviewName = reviewerName.trim() || 'Anonymous reviewer';

  if (submitted) {
    return (
      <main className="wr-page">
        <div className="wr-container">
          <section className={`wr-confirmation ${submissionMode === 'demo' ? 'wr-confirmation-demo' : ''}`} aria-labelledby="wr-confirmation-title">
            <span className="wr-confirmation-icon">{submissionMode === 'live' ? <Check size={26} aria-hidden="true" /> : <Info size={26} aria-hidden="true" />}</span>
            <p className="wr-kicker">{submissionMode === 'live' ? 'REVIEW SUBMITTED' : 'LOCAL PREVIEW'}</p>
            <h1 id="wr-confirmation-title">{submissionMode === 'live' ? 'Thank you for sharing your experience.' : 'Your review preview is ready.'}</h1>
            <p>{submissionMode === 'live'
              ? 'Your review was submitted to VERITY. It is not marked as purchase-verified; verification confirms a customer relationship, not the accuracy of every claim.'
              : 'No review was sent, published, or verified. The local business directory is for preview only.'}</p>
            {notice && <p className={`wr-notice wr-notice-${notice.kind}`} role={notice.kind === 'error' ? 'alert' : 'status'}>{notice.message}</p>}
            <div className="wr-confirmation-summary">
              <BusinessMark business={selectedBusiness || localBusinesses[0]} />
              <div><strong>{selectedBusiness?.name || 'Selected business'}</strong><span>{rating} out of 5 · {title}</span></div>
              <ReviewStars rating={rating} />
            </div>
            {submissionMode === 'demo' && <p className="wr-confirmation-note">Your review remains in this page only. Save a draft if you want to continue later on this device.</p>}
            <div className="wr-confirmation-actions">
              {submissionMode === 'live' && selectedBusiness && <Link className="wr-button wr-button-secondary" to={`/company/${selectedBusiness.slug}`}>View business profile</Link>}
              <button className="wr-button wr-button-primary" type="button" onClick={startAnotherReview}>Write another review</button>
            </div>
          </section>
        </div>
      </main>
    );
  }

  return (
    <main className="wr-page">
      <div className="wr-container">
        <header className="wr-page-heading">
          <div>
            <p className="wr-kicker">VERITY · CUSTOMER EXPERIENCES</p>
            <h1>Write a review that helps.</h1>
            <p className="wr-intro">Share what happened, not just a score. Your honest experience can help someone choose with more confidence.</p>
          </div>
          <button type="button" className="wr-button wr-button-secondary wr-save-top" onClick={saveDraft}><Save size={16} aria-hidden="true" />Save draft</button>
        </header>

        {directoryMode === 'demo' && (
          <div className="wr-notice wr-notice-info wr-directory-notice" role="status">
            <Info size={17} aria-hidden="true" /><p>{directoryNotice}</p>
          </div>
        )}
        {directoryMode === 'loading' && <p className="wr-loading" role="status">Loading listed businesses…</p>}

        {draftAvailable && (
          <div className="wr-draft-banner">
            <div><Save size={17} aria-hidden="true" /><span><strong>A saved draft is available</strong><small>Only text fields and your current step are stored on this device.</small></span></div>
            <div><button type="button" onClick={resumeDraft}>Resume draft</button><button type="button" className="wr-draft-discard" onClick={discardDraft}>Discard</button></div>
          </div>
        )}

        <nav className="wr-stepper" aria-label="Review submission steps">
          {steps.map(item => (
            <button type="button" key={item.number} className={step === item.number ? 'is-current' : step > item.number ? 'is-complete' : ''} aria-current={step === item.number ? 'step' : undefined} disabled={item.number > highestStep} onClick={() => goToStep(item.number as Step)}>
              <span>{step > item.number ? <Check size={14} aria-hidden="true" /> : item.number}</span><b>{item.label}</b>
            </button>
          ))}
        </nav>

        <div className="wr-progress-caption"><span>Step {step} of 5</span><span>{steps[step - 1].label}</span></div>

        <div className="wr-layout">
          <div className="wr-main-column">
            <section className="wr-step-card" aria-labelledby={`wr-step-title-${step}`}>
              <header className="wr-step-card-heading">
                <span>STEP {step.toString().padStart(2, '0')} / 05</span>
                <h2 id={`wr-step-title-${step}`}>{[
                  'Choose the business',
                  'Rate your experience',
                  'Tell the story',
                  'Add optional evidence',
                  'Preview and submit',
                ][step - 1]}</h2>
                <p>{[
                  'Find the company you interacted with. Search by its name or website.',
                  'Rate the overall experience. You can skip any detail that does not apply.',
                  'A specific, balanced account is more useful than a score alone.',
                  'Purchase evidence is optional and is never shown publicly.',
                  'Check your review, choose how your name appears, and confirm the guidelines.',
                ][step - 1]}</p>
              </header>

              {step === 1 && (
                <div className="wr-step-content">
                  <label className="wr-label" htmlFor="wr-business-search">Business name or website URL</label>
                  <div className="wr-search-box">
                    <Search size={18} aria-hidden="true" />
                    <input id="wr-business-search" type="search" autoComplete="off" value={businessQuery} onChange={event => {
                      setBusinessQuery(event.target.value);
                      setSelectedSlug('');
                      setNotice(null);
                    }} placeholder="e.g. Raag Audio or raagaudio.example" />
                    {businessQuery && <button type="button" aria-label="Clear business search" onClick={() => { setBusinessQuery(''); setSelectedSlug(''); }}><X size={16} aria-hidden="true" /></button>}
                  </div>
                  {selectedBusiness && (
                    <div className="wr-selected-business">
                      <BusinessMark business={selectedBusiness} />
                      <div><strong>{selectedBusiness.name}</strong><span>{selectedBusiness.category} · {selectedBusiness.location || selectedBusiness.domain}</span></div>
                      <span className="wr-selected-check"><Check size={15} aria-hidden="true" />Selected</span>
                    </div>
                  )}
                  {(!selectedBusiness || businessQuery !== selectedBusiness.name) && (
                    <div className="wr-business-results" aria-live="polite">
                      {directoryMode === 'loading'
                        ? <p className="wr-empty-result">Loading matching businesses…</p>
                        : searchResults.length
                          ? searchResults.map(business => (
                            <button type="button" className="wr-business-option" key={business.slug} onClick={() => selectBusiness(business)}>
                              <BusinessMark business={business} />
                              <span className="wr-business-option-copy"><strong>{business.name}</strong><small>{business.category} · {business.location || business.domain}</small><small>{business.domain}</small></span>
                              <span className="wr-business-option-rating">{business.rating ? `${business.rating.toFixed(1)} / 5` : 'New'}<ChevronRight size={16} aria-hidden="true" /></span>
                            </button>
                          ))
                          : <p className="wr-empty-result">No listed business matches that search.</p>}
                    </div>
                  )}
                  {businesses.length > 0 && !businessQuery && (
                    <div className="wr-popular-picks"><span>Choose from the directory</span>{businesses.slice(0, 3).map(business => <button type="button" key={business.slug} onClick={() => selectBusiness(business)}>{business.name}</button>)}</div>
                  )}
                  <div className="wr-request-box">
                    <div><strong>Can’t find the business?</strong><span>Prepare a request to add it to VERITY.</span></div>
                    <button type="button" onClick={() => navigate(buildRequestBusinessUrlFromQuery(businessQuery.trim()))}>Request to add<ArrowRight size={15} aria-hidden="true" /></button>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="wr-step-content">
                  <div className="wr-overall-rating">
                    <RatingControl label="Overall experience" value={rating || null} onChange={value => { setRating(value || 0); setNotice(null); }} />
                    <p>{rating ? `${rating} out of 5 — ${['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'][rating]}` : 'Every rating is welcome, including critical experiences.'}</p>
                  </div>
                  <div className="wr-aspect-list">
                    <div className="wr-subsection-head"><div><h3>Experience details</h3><p>Rate only the parts you experienced. Use Skip when something did not apply.</p></div><span>Optional</span></div>
                    {aspectOptions.map(aspect => (
                      <RatingControl key={aspect.key} label={aspect.label} value={aspects[aspect.key]} optional onChange={value => setAspects(current => ({ ...current, [aspect.key]: value }))} />
                    ))}
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="wr-step-content">
                  <div className="wr-field-row">
                    <label className="wr-field" htmlFor="wr-experience-date"><span>Date of experience</span><input id="wr-experience-date" type="date" value={experienceDate} onChange={event => setExperienceDate(event.target.value)} required /></label>
                    <fieldset className="wr-channel-field"><legend>Purchase channel</legend><div>
                      {(['online', 'offline'] as const).map(channel => <button type="button" key={channel} aria-pressed={purchaseChannel === channel} className={purchaseChannel === channel ? 'is-selected' : ''} onClick={() => setPurchaseChannel(channel)}>{channel === 'online' ? 'Online' : 'In person'}</button>)}
                    </div></fieldset>
                  </div>
                  <label className="wr-field" htmlFor="wr-review-title"><span>Review title <small>{title.length} / 100</small></span><input id="wr-review-title" value={title} onChange={event => setTitle(event.target.value)} minLength={5} maxLength={100} required placeholder="Summarize your experience in a few words" /></label>
                  <label className="wr-field" htmlFor="wr-review-body"><span>Your experience <small>{body.length} / 2,000 characters</small></span><textarea id="wr-review-body" value={body} onChange={event => setBody(event.target.value)} minLength={30} maxLength={2000} rows={7} required placeholder="What happened? Include useful details about quality, delivery, support or how the business handled an issue." /></label>
                  <div className="wr-field-row wr-optional-stories">
                    <label className="wr-field" htmlFor="wr-strengths"><span>What went well? <small>Optional</small></span><textarea id="wr-strengths" value={strengths} onChange={event => setStrengths(event.target.value)} maxLength={500} rows={3} placeholder="Share a specific strength" /><small>{strengths.length} / 500</small></label>
                    <label className="wr-field" htmlFor="wr-concerns"><span>What could be better? <small>Optional</small></span><textarea id="wr-concerns" value={concerns} onChange={event => setConcerns(event.target.value)} maxLength={500} rows={3} placeholder="Share a concern, if you have one" /><small>{concerns.length} / 500</small></label>
                  </div>
                  <section className="wr-upload-section" aria-labelledby="wr-media-title">
                    <div className="wr-subsection-head"><div><h3 id="wr-media-title">Add photos or videos</h3><p>Optional · Up to {MAX_MEDIA_FILES} files, 10 MB each</p></div><ImagePlus size={19} aria-hidden="true" /></div>
                    <label className="wr-upload-zone" htmlFor="wr-media-upload">
                      <input ref={mediaInput} id="wr-media-upload" type="file" accept="image/jpeg,image/png,image/webp,video/mp4,video/quicktime" multiple onChange={handleMediaSelect} />
                      <span className="wr-upload-icon"><Upload size={19} aria-hidden="true" /></span>
                      <strong>Choose photos or videos</strong>
                      <small>{uploadAvailability.publicMediaReady ? 'Scanned before publication; photos and videos are public with the review.' : 'Secure public media storage is not configured for this deployment.'}</small>
                    </label>
                    <AttachmentList files={mediaFiles} kind="media" onRemove={id => removeAttachment(id, 'media')} />
                  </section>
                </div>
              )}

              {step === 4 && (
                <div className="wr-step-content">
                  <div className="wr-evidence-explainer">
                    <span><ShieldCheck size={20} aria-hidden="true" /></span>
                    <div><strong>Evidence can confirm a customer relationship.</strong><p>It does not prove the accuracy of every statement. Sharing evidence is optional and does not affect your rating or access to submit.</p></div>
                  </div>
                  <div className="wr-private-callout"><LockKeyhole size={17} aria-hidden="true" /><p>Order references are not submitted. Uploaded purchase documents stay private and are never shown on a public review. Uploading evidence does not verify a purchase; authorized review is required.</p></div>
                  <label className="wr-label" htmlFor="wr-order-reference">Order or booking reference <span>Optional</span></label>
                  <input className="wr-text-input" id="wr-order-reference" value={orderReference} onChange={event => setOrderReference(event.target.value)} maxLength={100} placeholder="Add a reference if you have one" autoComplete="off" />
                  <section className="wr-upload-section wr-proof-upload" aria-labelledby="wr-proof-title">
                    <div className="wr-subsection-head"><div><h3 id="wr-proof-title">Purchase evidence</h3><p>Invoice, receipt or order confirmation · Optional · 10 MB max</p></div><LockKeyhole size={18} aria-hidden="true" /></div>
                    <label className="wr-upload-zone" htmlFor="wr-evidence-upload">
                      <input ref={evidenceInput} id="wr-evidence-upload" type="file" accept="image/*,application/pdf" onChange={handleEvidenceSelect} />
                      <span className="wr-upload-icon"><FileText size={19} aria-hidden="true" /></span>
                      <strong>Choose a private document</strong>
                      <small>{uploadAvailability.privateEvidenceReady ? 'Uploaded to private storage, scanned, and restricted to authorized review.' : 'Private evidence storage is not configured for this deployment.'}</small>
                    </label>
                    <AttachmentList files={evidenceFiles} kind="evidence" onRemove={id => removeAttachment(id, 'evidence')} />
                  </section>
                  <div className="wr-no-evidence"><Check size={16} aria-hidden="true" /><span>You can continue without a receipt or order reference.</span></div>
                </div>
              )}

              {step === 5 && (
                <form className="wr-step-content wr-final-review" onSubmit={submitReview}>
                  <div className="wr-preview-business">
                    {selectedBusiness && <BusinessMark business={selectedBusiness} />}
                    <div><strong>{selectedBusiness?.name || 'Select a business'}</strong><span>{selectedBusiness?.category || 'Business category'}{selectedBusiness?.location ? ` · ${selectedBusiness.location}` : ''}</span></div>
                    <button type="button" onClick={() => goToStep(1)}>Edit</button>
                  </div>
                  <div className="wr-preview-rating-row">
                    <div><span>Overall experience</span><div><ReviewStars rating={rating} /><strong>{rating} / 5</strong></div></div>
                    <button type="button" onClick={() => goToStep(2)}>Edit</button>
                  </div>
                  <div className="wr-preview-dimensions">
                    {aspectOptions.map(aspect => <div key={aspect.key}><span>{aspect.label}</span><strong>{aspects[aspect.key] === null ? 'Not rated' : `${aspects[aspect.key]} / 5`}</strong></div>)}
                  </div>
                  <article className="wr-review-preview">
                    <div className="wr-preview-title-row"><h3>{title}</h3><button type="button" onClick={() => goToStep(3)}>Edit</button></div>
                    <p>{body}</p>
                    <div className="wr-preview-meta"><span>{experienceDate}</span><span>{purchaseChannel === 'online' ? 'Online purchase' : 'In-person purchase'}</span><span>{reviewName}</span></div>
                    {(strengths || concerns) && <div className="wr-preview-notes">{strengths && <p><strong>What went well:</strong> {strengths}</p>}{concerns && <p><strong>Could be better:</strong> {concerns}</p>}</div>}
                    {(mediaFiles.length > 0 || evidenceFiles.length > 0 || orderReference) && (
                      <p className="wr-private-preview"><LockKeyhole size={14} aria-hidden="true" /> {mediaFiles.length} photo/video file(s) will be public with the review; {evidenceFiles.length} purchase evidence file(s) remain private. Any order reference stays in this browser and is not submitted.</p>
                    )}
                  </article>
                  <button type="button" className="wr-edit-evidence" onClick={() => goToStep(4)}>Edit evidence details</button>
                  <label className="wr-field wr-public-name" htmlFor="wr-reviewer-name"><span>Public reviewer name <small>Optional</small></span><input id="wr-reviewer-name" value={reviewerName} onChange={event => setReviewerName(event.target.value)} maxLength={80} placeholder="Leave blank to post as Anonymous reviewer" /><small>This name appears with your review. No other personal details are requested.</small></label>
                  <div className="wr-guidelines">
                    <Info size={17} aria-hidden="true" />
                    <p>Keep it first-hand, specific and respectful. Avoid personal or order-identifying details in the public text. <Link to="/help">Read review guidelines</Link>.</p>
                  </div>
                  <label className="wr-consent">
                    <input type="checkbox" checked={consent} onChange={event => setConsent(event.target.checked)} />
                    <span>I confirm this review reflects my own experience and does not include private personal information.</span>
                  </label>
                  <button className="wr-button wr-button-primary wr-submit-button" type="submit" disabled={submitting}>
                    {submitting ? 'Submitting review…' : directoryMode === 'live' ? 'Submit review' : 'Complete demo preview'}
                    {submitting ? <span className="wr-spinner" aria-hidden="true" /> : <ArrowRight size={17} aria-hidden="true" />}
                  </button>
                  {directoryMode === 'demo' && <p className="wr-demo-submit-note">Demo only: this review will not be sent, published or verified.</p>}
                </form>
              )}

              {notice && <div className={`wr-notice wr-notice-${notice.kind}`} role={notice.kind === 'error' ? 'alert' : 'status'}><CircleAlert size={17} aria-hidden="true" /><p>{notice.message}</p></div>}
              <div className="wr-step-actions">
                {step > 1 ? <button className="wr-button wr-button-secondary" type="button" onClick={() => { setStep((step - 1) as Step); setNotice(null); }}><ArrowLeft size={16} aria-hidden="true" />Back</button> : <span />}
                {step < 5 && <button className="wr-button wr-button-primary" type="button" onClick={continueStep}>Continue<ArrowRight size={17} aria-hidden="true" /></button>}
                {step === 5 && <button className="wr-button wr-button-secondary" type="button" onClick={saveDraft}><Save size={16} aria-hidden="true" />Save draft</button>}
              </div>
            </section>
          </div>

          <aside className="wr-sidebar">
            <section className="wr-sidebar-card wr-side-summary">
              <div className="wr-sidebar-heading"><span>Your review</span><span>{step} / 5</span></div>
              {selectedBusiness ? <div className="wr-side-business"><BusinessMark business={selectedBusiness} /><div><strong>{selectedBusiness.name}</strong><span>{selectedBusiness.category}</span></div></div> : <p className="wr-side-empty">Your selected business and review summary will appear here.</p>}
              <div className="wr-side-progress"><span style={{ width: `${step * 20}%` }} /></div>
              <div className="wr-side-rating"><span>Overall experience</span>{rating ? <strong>{rating} / 5</strong> : <small>Not rated yet</small>}</div>
              <p className="wr-side-privacy"><LockKeyhole size={15} aria-hidden="true" /> Receipts, order references and evidence are never public.</p>
            </section>
            <section className="wr-sidebar-card wr-guidance-card">
              <span className="wr-guidance-icon"><ShieldCheck size={18} aria-hidden="true" /></span>
              <h2>Honest beats perfect.</h2>
              <p>Critical ratings are welcome. Verification confirms a customer relationship; it is not an endorsement or a guarantee about each claim.</p>
            </section>
            {directoryMode === 'demo' && <p className="wr-sidebar-demo">Fictional businesses are used in this local preview.</p>}
          </aside>
        </div>
      </div>
    </main>
  );
}
