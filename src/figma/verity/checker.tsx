import { useRef, useState } from 'react'
import { businesses, businessLink, forBusiness, getCategory, ratingText, searchLink, stats, type Business, type Store } from './data'
import { Badge, Heading, Icon, Logo, outline, panel, primary, shell, Star, textLink } from './ui'

const examples = [
  { domain: 'kaarumarket.example', title: 'Listed business', copy: 'See a profile with reviews and purchase coverage.', icon: 'home', tint: 'bg-[#eaf0ff] text-blue' },
  { domain: 'gulstudio.example', title: 'Limited information', copy: 'See how we show a small review sample.', icon: 'file', tint: 'bg-[#fff6b7] text-[#6f6100]' },
  { domain: 'unlisted.example', title: 'No listing', copy: 'See what to do when there’s no match.', icon: 'globe', tint: 'bg-[#eef0f7] text-muted' },
]

function domainFrom(raw: string) {
  const value = raw.trim()
  if (!value || /[\s\\]/.test(value) || value.startsWith('/') || (/^[a-z][a-z\d+.-]*:\/\//i.test(value) && !/^https?:\/\//i.test(value))) return null
  try {
    const url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`)
    const host = url.hostname.toLowerCase().replace(/\.$/, '').replace(/^www\./, '')
    const labels = host.split('.')
    return !url.username && !url.password && host.length <= 253 && labels.length > 1 &&
      /^[a-z][a-z0-9-]+$/.test(labels.at(-1) || '') &&
      labels.every(label => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label)) ? host : null
  } catch { return null }
}

function LookupArt() {
  return <svg aria-hidden="true" viewBox="0 0 470 350" fill="none" className="mx-auto hidden w-full max-w-[450px] lg:block">
    <defs>
      <pattern id="checker-grid" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.15" fill="#98a9eb"/></pattern>
      <linearGradient id="checker-orbit" x1="79" y1="24" x2="397" y2="323" gradientUnits="userSpaceOnUse"><stop stopColor="#e3ebff"/><stop offset="1" stopColor="#f0edff"/></linearGradient>
    </defs>
    <circle cx="246" cy="175" r="150" fill="url(#checker-orbit)"/><circle cx="246" cy="175" r="139" fill="url(#checker-grid)" opacity=".55"/><circle cx="246" cy="175" r="116" stroke="#c5d0fb"/>
    <ellipse cx="242" cy="178" rx="212" ry="63" transform="rotate(-25 242 178)" stroke="#a2b3ef" strokeDasharray="4 7"/>
    <path d="M91 88V62m-13 13h26m289 191v-28m-14 14h28" stroke="#5974e7" strokeWidth="2" strokeLinecap="round"/>
    <circle cx="349" cy="61" r="5" fill="#9eaff2"/><circle cx="115" cy="276" r="4" fill="#9eaff2"/>
    <rect x="109" y="98" width="254" height="177" rx="19" fill="#b8c6fb" opacity=".31"/>
    <rect x="101" y="88" width="254" height="177" rx="18" fill="#fff" stroke="#c2cef6" strokeWidth="2"/>
    <path d="M102 126h252" stroke="#dce4fb" strokeWidth="2"/><circle cx="122" cy="107" r="4" fill="#8da2f1"/><circle cx="136" cy="107" r="4" fill="#aebdf5"/><circle cx="150" cy="107" r="4" fill="#cbd5f8"/><rect x="176" y="100" width="153" height="13" rx="6.5" fill="#edf1ff"/>
    <circle cx="165" cy="187" r="33" fill="#edf1ff"/>
    <g stroke="#526ee3" strokeWidth="1.8"><circle cx="165" cy="187" r="20"/><ellipse cx="165" cy="187" rx="9" ry="20"/><path d="M145 187h40m-36-10h32m-32 20h32"/></g>
    <rect x="215" y="163" width="98" height="9" rx="4.5" fill="#bdcbfb"/><rect x="215" y="182" width="80" height="8" rx="4" fill="#e2e8fc"/><rect x="215" y="200" width="91" height="8" rx="4" fill="#e2e8fc"/>
    <path d="m356 225 42 42a10 10 0 0 1-14 14l-43-42" fill="#304bdd" stroke="#fff" strokeWidth="5"/><circle cx="326" cy="207" r="45" fill="#edf2ff" fillOpacity=".94" stroke="#304bdd" strokeWidth="8"/>
    <path d="M326 182l20 7v14c0 13-14 23-20 26-6-3-20-13-20-26v-14l20-7Z" stroke="#304bdd" strokeWidth="2.5" strokeLinejoin="round"/><path d="M315 198h22m-22 8h16m-16 8h9" stroke="#304bdd" strokeWidth="2.5" strokeLinecap="round"/>
  </svg>
}

function ListedResult({ b, s }: { b: Business; s: Store }) {
  const m = stats(forBusiness(s, b.id))
  const limited = m.count < 4
  const topics = [{ label: 'Delivery', icon: 'bag' }, { label: 'Customer support', icon: 'chat' }, { label: 'Refunds', icon: 'clock' }]
  return <div className="mt-4 grid items-start gap-4 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
    <div className="grid gap-4">
      <article className={panel}>
        <div className="flex flex-wrap gap-2"><Badge icon="globe">Domain match</Badge>{limited && <Badge tone="amber" icon="info">Limited review coverage</Badge>}</div>
        <div className="mt-4 flex flex-wrap items-center gap-3"><Logo b={b} large/><div className="min-w-0"><h3 className="text-[28px] leading-tight font-extrabold tracking-[-.045em]">{b.name}</h3><p className="mt-1 text-sm text-muted">{b.site} · {b.city}, India · {getCategory(b.category)?.name}</p></div></div>
        <dl className="mt-5 grid gap-2 sm:grid-cols-3">
          <div className="rounded-xl bg-[#f4f6fc] p-3"><dt className="text-sm font-bold text-muted">Business identity</dt><dd className="mt-1 text-base font-extrabold">{b.verified ? 'Verified in sample data' : 'Not verified'}</dd></div>
          <div className="rounded-xl bg-[#f4f6fc] p-3"><dt className="text-sm font-bold text-muted">Customer rating</dt><dd className="mt-1 flex items-center gap-1.5 font-extrabold"><span className="text-blue"><Star/></span>{m.rating === null ? 'Not yet rated' : `${ratingText(m.rating)}/5`}</dd><dd className="text-sm text-muted">{m.count} {m.count === 1 ? 'review' : 'reviews'}</dd></div>
          <div className="rounded-xl bg-[#f4f6fc] p-3"><dt className="text-sm font-bold text-muted">Verified purchases</dt><dd className="mt-1 text-base font-extrabold">{m.evidence} of {m.count} reviews</dd><dd className="text-sm text-muted">Based on purchase evidence</dd></div>
        </dl>
        <div className="mt-4 flex flex-wrap gap-2"><a className={primary} href={businessLink(b.id)}>View business profile <Icon name="arrow" size={17}/></a><a className={outline} href={businessLink(b.id, 'reviews')}>Read customer reviews</a></div>
      </article>
      <article className={panel}><h3 className="text-xl font-extrabold tracking-tight">What customers experienced</h3><p className="mt-1 text-sm text-muted">Only reviews that rated a topic contribute to its average.</p>
        <dl className="mt-3 divide-y divide-line">{topics.map(({ label, icon }) => {
          const d = m.dimensions.find(item => item.label === label)
          return <div key={label} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 py-3"><dt className="flex items-center gap-2 text-sm font-extrabold"><Icon name={icon} size={17} className="text-blue"/>{label}</dt><dd className="text-sm text-muted">{d?.value != null ? <><strong className="text-ink">{ratingText(d.value)}/5</strong> · {d.count} {d.count === 1 ? 'rating' : 'ratings'}</> : 'Not yet rated'}</dd></div>
        })}</dl>
      </article>
    </div>
    <aside className="grid gap-4">
      <section className={panel}><h3 className="flex items-center gap-2 text-lg font-extrabold"><Icon name="info" size={18} className="text-blue"/> Reported concerns</h3>
        {m.issues.length ? <ul className="mt-2 divide-y divide-line">{m.issues.map(([name, count]) => <li key={name} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm font-bold">{name}<Badge tone="neutral">{count} {count === 1 ? 'mention' : 'mentions'}</Badge></li>)}</ul> : <p className="mt-2 text-sm text-muted">No concern themes are recorded in the available reviews. That doesn’t rule out problems.</p>}
        <a href={businessLink(b.id, 'insights')} className={textLink}>Explore customer insights <Icon name="arrow" size={16}/></a>
      </section>
      <section className="rounded-2xl border border-[#dce4ff] bg-[#eef2ff] p-5"><h3 className="text-lg font-extrabold">How to read this result</h3><p className="mt-2 text-sm leading-6 text-muted">{limited ? `Only ${m.count} ${m.count === 1 ? 'review is' : 'reviews are'} available. Treat the ratings and themes as a starting point, not a pattern. ` : ''}An identity check is not an endorsement, and a verified purchase does not verify the customer’s opinion.</p><a href="#/trust" className={textLink}>Understand verification <Icon name="arrow" size={16}/></a></section>
    </aside>
  </div>
}

const nextSteps = [
  ['search', 'Search by business name', 'The business may be listed under a different name or domain.'],
  ['file', 'Check the seller’s terms', 'Find the returns policy, contact details and total cost before paying.'],
  ['users', 'Look beyond one source', 'Compare independent customer experiences before deciding.'],
]

export function Checker({ s }: { s: Store }) {
  const [input, setInput] = useState(''), [host, setHost] = useState(''), [error, setError] = useState('')
  const inputRef = useRef<HTMLInputElement>(null), results = useRef<HTMLHeadingElement>(null)
  const b = businesses.find(item => item.site === host)
  function check(raw: string) {
    const domain = domainFrom(raw)
    if (!domain) {
      setHost('')
      setError(raw.trim() ? 'Enter a domain or a full web address, such as kaarumarket.example.' : 'Enter a website address to look it up.')
      inputRef.current?.focus()
      return
    }
    setInput(domain)
    setError('')
    setHost(domain)
    requestAnimationFrame(() => results.current?.focus())
  }
  return <>
    <section className="border-b border-[#eae5da] bg-cream"><div className={`${shell} grid items-center gap-8 py-9 sm:py-12 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:py-13`}>
      <div><Badge icon="shield">Consumer research tool</Badge><h1 className="mt-4 text-[clamp(2.65rem,5.25vw,5rem)] leading-[.99] font-extrabold tracking-[-.068em]">Check a website<br className="hidden sm:block"/> <span className="text-blue">before you buy.</span></h1><p className="mt-4 max-w-lg text-base leading-7 text-muted sm:text-lg">Look up the business behind a web address and see what customers report about delivery, refunds and support.</p>
        <form noValidate className="mt-6 max-w-[640px] rounded-2xl border border-line bg-white p-3.5 shadow-[0_8px_24px_#1827520b] sm:p-4" onSubmit={e => { e.preventDefault(); check(input) }}>
          <label htmlFor="website-lookup" className="mb-2 block text-sm font-extrabold">Website address</label>
          <div className="flex flex-col gap-2 sm:flex-row"><div className={`flex min-w-0 flex-1 items-center gap-2 rounded-lg border bg-[#f9faff] px-3 focus-within:ring-2 focus-within:ring-blue ${error ? 'border-[#9f293a]' : 'border-[#cdd4e3]'}`}><Icon name="globe" size={19} className="text-blue"/><input id="website-lookup" ref={inputRef} value={input} onChange={e => { setInput(e.target.value); setError('') }} placeholder="e.g. kaarumarket.example" aria-describedby={error ? 'lookup-error lookup-hint' : 'lookup-hint'} aria-invalid={!!error} className="min-h-12 min-w-0 flex-1 text-base outline-none placeholder:text-muted focus-visible:outline-none" autoCapitalize="none" autoComplete="off" inputMode="url" spellCheck={false} maxLength={2048}/>{input && <button type="button" aria-label="Clear website address" className="-mr-2 grid size-11 shrink-0 place-items-center rounded-lg text-muted hover:bg-[#eaf0ff] hover:text-blue" onClick={() => {setInput(''); setHost(''); setError(''); inputRef.current?.focus()}}><Icon name="close" size={17}/></button>}</div><button className={`${primary} min-h-12 whitespace-nowrap`}><Icon name="search" size={17}/> Check website</button></div>
          {error && <p id="lookup-error" role="alert" className="mt-2 text-sm font-bold text-[#9f293a]">{error}</p>}<p id="lookup-hint" className="mt-2 text-sm text-muted">Paste a full URL or enter just the domain.</p>
        </form>
      </div><LookupArt/>
    </div></section>
    <div className="border-b border-[#dce4ff] bg-[#eef2ff]"><div className={`${shell} flex flex-wrap items-center justify-between gap-x-5 gap-y-1 py-2`}><p className="flex items-start gap-2 py-2 text-sm text-muted"><Icon name="info" size={18} className="text-blue"/><span><strong className="text-ink">A lookup, not a safety scan.</strong> VERITY checks fictional listings in this preview. It doesn’t visit the website.</span></p><a href="#/trust" className={textLink}>How we show evidence <Icon name="arrow" size={16}/></a></div></div>
    {host && <section className={`${shell} pt-8 sm:pt-10`} aria-labelledby="website-result"><p className="mb-2 text-xs font-extrabold tracking-[.16em] text-blue uppercase">Lookup result</p><h2 id="website-result" ref={results} tabIndex={-1} className="scroll-mt-5 text-3xl font-extrabold tracking-[-.045em] sm:text-4xl">{b ? `VERITY listing for ${host}` : 'No listing found'}</h2>
      {b ? <ListedResult b={b} s={s}/> : <div className={`${panel} mt-4`}><div className="flex flex-wrap items-center gap-3"><span className="grid size-11 place-items-center rounded-xl bg-[#eef2ff] text-blue"><Icon name="globe"/></span><div><h3 className="text-lg font-extrabold">{host}</h3><p className="text-sm text-muted">No matching domain in this preview</p></div></div><p className="mt-4 max-w-2xl text-base leading-7 text-muted">We don’t have business or review information for this address. That doesn’t mean the website is safe or unsafe.</p><div className="mt-4 flex flex-wrap gap-2"><a href={searchLink(host)} className={primary}>Search VERITY <Icon name="arrow" size={16}/></a><a href="#/help/checker" className={outline}>What to check next</a></div></div>}
    </section>}
    <section className={`${shell} py-9 sm:py-11`}><Heading tag="Try it out" title="Explore a sample lookup">Choose a fictional address to see how VERITY handles different levels of information.</Heading><div className="mt-5 grid gap-3 sm:grid-cols-3">{examples.map(x => <button type="button" key={x.domain} onClick={() => check(x.domain)} className={`group flex min-h-[150px] flex-col items-start gap-2 rounded-xl border bg-white p-4 text-left hover:border-blue sm:p-5 ${host === x.domain ? 'border-blue ring-1 ring-blue' : 'border-line'}`}><span className={`grid size-10 place-items-center rounded-lg ${x.tint}`}><Icon name={x.icon} size={19}/></span><span className="flex w-full items-center justify-between gap-2 font-extrabold">{x.title}<Icon name="arrow" size={17} className="text-blue"/></span><span className="text-sm font-bold text-blue">{x.domain}</span><span className="text-sm leading-6 text-muted">{x.copy}</span></button>)}</div></section>
    <section className="border-t border-line bg-white"><div className={`${shell} py-9 sm:py-11`}><Heading tag="Before you pay" title="Use the lookup as a starting point"/><div className="mt-5 grid gap-4 sm:grid-cols-3">{nextSteps.map(([icon, title, copy]) => <div key={title} className="flex gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-lg bg-[#edf1ff] text-blue"><Icon name={icon} size={19}/></span><div><h3 className="text-base font-extrabold">{title}</h3><p className="mt-1 text-sm leading-6 text-muted">{copy}</p></div></div>)}</div></div></section>
  </>
}
