import { useState, type FormEvent } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';

interface ListingRequestForm {
  businessName: string;
  website: string;
  category: string;
  location: string;
  contactEmail: string;
  requesterName: string;
  requestDetails: string;
  companyFax: string;
}

const initialForm: ListingRequestForm = {
  businessName: '',
  website: '',
  category: '',
  location: '',
  contactEmail: '',
  requesterName: '',
  requestDetails: '',
  companyFax: '',
};

export default function BusinessListingRequest() {
  const [form, setForm] = useState(initialForm);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/listing-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Unable to send the request.');
      setSubmitted(true);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to send the request.');
    } finally {
      setBusy(false);
    }
  }

  if (submitted) {
    return (
      <section className="mx-auto my-12 max-w-2xl rounded-xl border border-[#cfe6da] bg-white p-6 sm:p-8">
        <CheckCircle2 className="mb-3 text-[#16865d]" size={28} aria-hidden="true" />
        <h1 className="text-2xl font-bold text-[#19243a]">Request received</h1>
        <p className="mt-2 text-sm leading-6 text-[#5a657a]">
          The VERITY team will review the business details. A listing is not published or verified automatically.
        </p>
        <button type="button" className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-md bg-[#2457d6] px-4 font-semibold text-white" onClick={() => { setForm(initialForm); setSubmitted(false); }}>
          Submit another request
        </button>
      </section>
    );
  }

  function update(field: keyof ListingRequestForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  return (
    <section className="mx-auto my-8 max-w-2xl rounded-xl border border-[#e3e8f2] bg-white p-5 sm:my-12 sm:p-8">
      <p className="text-xs font-bold uppercase tracking-wider text-[#2457d6]">Business directory</p>
      <h1 className="mt-1 text-2xl font-bold text-[#19243a]">Suggest a business listing</h1>
      <p className="mt-2 text-sm leading-6 text-[#5a657a]">
        Submit a business for review. We check existing listings before publication; this does not create an owner account or verification badge.
      </p>
      <form className="mt-6 grid gap-4 sm:grid-cols-2" onSubmit={submit}>
        <label className="grid gap-1 text-sm font-medium text-[#19243a] sm:col-span-2">
          Business name
          <input required minLength={2} maxLength={160} value={form.businessName} onChange={(event) => update('businessName', event.target.value)} className="min-h-11 rounded-md border border-[#cbd5e6] px-3" />
        </label>
        <label className="grid gap-1 text-sm font-medium text-[#19243a] sm:col-span-2">
          Website
          <input type="url" maxLength={500} placeholder="https://example.com" value={form.website} onChange={(event) => update('website', event.target.value)} className="min-h-11 rounded-md border border-[#cbd5e6] px-3" />
        </label>
        <label className="grid gap-1 text-sm font-medium text-[#19243a]">
          Category
          <input maxLength={160} value={form.category} onChange={(event) => update('category', event.target.value)} className="min-h-11 rounded-md border border-[#cbd5e6] px-3" />
        </label>
        <label className="grid gap-1 text-sm font-medium text-[#19243a]">
          City or location
          <input maxLength={200} value={form.location} onChange={(event) => update('location', event.target.value)} className="min-h-11 rounded-md border border-[#cbd5e6] px-3" />
        </label>
        <label className="grid gap-1 text-sm font-medium text-[#19243a]">
          Your name
          <input maxLength={160} value={form.requesterName} onChange={(event) => update('requesterName', event.target.value)} className="min-h-11 rounded-md border border-[#cbd5e6] px-3" />
        </label>
        <label className="grid gap-1 text-sm font-medium text-[#19243a]">
          Contact email
          <input required type="email" maxLength={254} autoComplete="email" value={form.contactEmail} onChange={(event) => update('contactEmail', event.target.value)} className="min-h-11 rounded-md border border-[#cbd5e6] px-3" />
        </label>
        <label className="grid gap-1 text-sm font-medium text-[#19243a] sm:col-span-2">
          Additional information
          <textarea maxLength={2000} rows={4} value={form.requestDetails} onChange={(event) => update('requestDetails', event.target.value)} className="rounded-md border border-[#cbd5e6] px-3 py-2" />
        </label>
        <label className="hidden" aria-hidden="true">
          Company fax
          <input tabIndex={-1} autoComplete="off" value={form.companyFax} onChange={(event) => update('companyFax', event.target.value)} />
        </label>
        {error && <p className="sm:col-span-2" role="alert">{error}</p>}
        <button type="submit" disabled={busy} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-[#2457d6] px-4 font-semibold text-white disabled:opacity-60 sm:col-span-2">
          {busy ? 'Sending request…' : 'Submit for review'}
          {!busy && <ArrowRight size={16} aria-hidden="true" />}
        </button>
      </form>
    </section>
  );
}
