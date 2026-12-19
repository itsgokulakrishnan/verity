import { useState } from 'react'
import { businesses, businessLink, categories, categoryLink, forBusiness, getBusiness, getCategory, matches, ratingText, searchLink, seed, stats, type Store } from './data'
import { Badge, BusinessCard, Empty, field, FilterButton, FilterChips, FilterPanel, Heading, Icon, Logo, outline, Page, panel, primary, ReviewCard, Search, Select, shell, Stars, textLink } from './ui'
export { Checker } from './checker'

function HeroArtwork() {
  return <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
    <svg viewBox="0 0 320 370" fill="none" className="absolute -bottom-16 -left-24 w-64 opacity-40 md:-left-26 md:w-[330px] lg:bottom-1 lg:-left-24 lg:opacity-100 xl:-left-8">
      <g stroke="#aebdff" strokeOpacity=".45"><circle cx="137" cy="193" r="111"/><circle cx="137" cy="193" r="140"/><circle cx="137" cy="193" r="167" strokeDasharray="3 7"/><path d="M0 193h304M137 21v344"/></g>
      <path d="M102 131c-27 14-42 37-42 64 0 24 15 39 36 39 19 0 32-13 32-30s-12-29-28-29c-3 0-6 0-9 1 4-13 12-23 24-31Zm85 0c-27 14-42 37-42 64 0 24 15 39 36 39 19 0 32-13 32-30s-12-29-28-29c-3 0-6 0-9 1 4-13 12-23 24-31Z" fill="#7089ff" fillOpacity=".5" stroke="#b1c0ff" strokeWidth="2" transform="rotate(-11 137 193)"/>
      <circle cx="247" cy="116" r="5" fill="#ffda68"/><circle cx="66" cy="314" r="4" fill="#aebdff"/>
    </svg>
    <svg viewBox="0 0 330 370" fill="none" className="absolute -top-20 -right-25 w-64 opacity-45 md:w-[330px] lg:top-14 lg:-right-24 lg:opacity-100 xl:-right-8">
      <g stroke="#aebdff" strokeOpacity=".5"><circle cx="197" cy="168" r="105"/><circle cx="197" cy="168" r="133"/><circle cx="197" cy="168" r="161" strokeDasharray="3 7"/><path d="M34 168h296M197 6v324"/></g>
      <path d="m191 111 20 37 42 6-30 30 6 43-38-19-38 19 6-43-30-30 42-6Z" fill="#ffda68" transform="rotate(12 191 169)"/><path d="M86 81v26m-13-13h26M95 248v19m-9.5-9.5h19" stroke="#ffda68" strokeWidth="2" strokeLinecap="round"/><circle cx="269" cy="281" r="5" fill="#aebdff"/>
    </svg>
  </div>
}
const heroPaths=[['home','Businesses','/discover'],['bag','Products','/products'],['users','Services','/services']]
function HomeHero({s}: {s:Store}) {
  const business=businesses[0]
  const example=seed.find(r=>r.business===business.id&&r.rating===5)
  return <section aria-labelledby="home-title" className="bg-cream px-3 pt-3 pb-4 sm:px-5 sm:pt-5 lg:px-6">
    <div className="relative isolate mx-auto max-w-[1440px] rounded-[1.6rem] bg-[#1e35b6] bg-[radial-gradient(ellipse_at_top,#344fdd,transparent_76%)] text-white sm:rounded-[2rem]">
      <HeroArtwork/>
      <div className="relative z-10 mx-auto max-w-[780px] px-4 pt-9 text-center sm:px-8 sm:pt-12 lg:pt-14">
        <p className="inline-flex items-center gap-2 rounded-full border border-[#a5b5ff] bg-[#2339aa] px-3 py-1.5 text-sm font-bold text-white"><Icon name="pin" className="text-sun" size={16}/> Consumer research for India</p>
        <h1 id="home-title" className="mt-5 text-[clamp(2.7rem,7.5vw,6.65rem)] leading-[.96] font-extrabold tracking-[-.075em]">See beyond<br/><span className="text-sun">the stars.</span></h1>
        <p className="mx-auto mt-4 max-w-[31rem] text-base leading-relaxed text-[#edf0ff] sm:text-lg">Read customer reviews and compare businesses, products, and services before you decide.</p>
        <div className="mx-auto mt-6 max-w-[36rem] text-left text-ink sm:mt-7"><Search s={s}/></div>
        <nav aria-label="Browse reviews by type" className="mt-3 flex flex-wrap justify-center gap-2">
          {heroPaths.map(([icon,label,path])=><a key={path} href={`#${path}`} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#9daeff] bg-[#2339aa] px-3 text-sm font-bold text-white hover:border-sun hover:text-sun sm:px-4"><Icon name={icon} size={16} className="text-sun"/>{label}</a>)}
        </nav>
      </div>
      <div className="mx-auto max-w-[740px] px-4 pt-6 pb-5 sm:px-8 sm:pt-8 sm:pb-7">
        {example&&<a href={`#/review/${example.id}`} aria-label={`Read sample review: ${example.title}`} className="group flex min-w-0 items-center gap-3 rounded-2xl bg-cream p-3 text-ink hover:bg-sun-soft focus-visible:outline-white sm:gap-4 sm:px-4">
          <span className="hidden sm:inline-flex"><Logo b={business}/></span>
          <div className="min-w-0 flex-1"><p className="text-sm text-muted">{business.name} · Sample review</p><p className="mt-0.5 font-extrabold tracking-tight group-hover:underline">“{example.title}”</p><div className="mt-2 sm:hidden"><Stars rating={example.rating} size={15}/></div></div>
          <div className="hidden sm:block"><Stars rating={example.rating} size={17}/></div>
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-sun text-sun-ink"><Icon name="arrow" size={18}/></span>
        </a>}
      </div>
    </div>
  </section>
}
const flows = [
  ['search','Find a business','Search by name, website, category or city.'],
  ['file','Read the evidence','Look up purchase coverage and read what customers actually experienced.'],
  ['compare','Compare your options','Compare what matters to you, including delivery, refunds and support.'],
]
const cities = [...new Set(businesses.map(b=>b.city))].sort().map(name=>({
  name, count:businesses.filter(b=>b.city===name).length,
}))
const homeQuestions = [
  { question:'How is the overall rating calculated?', answer:'It’s the average of the overall ratings on the business profile. Check the review count as well: a rating based on a handful of reviews tells you less than one based on many.', link:'Understand ratings', href:'#/trust' },
  { question:'Are business identity and purchase verification the same?', answer:'No. Identity verification is about who operates a business. Purchase verification links a transaction to a review. Neither verifies a customer’s opinion or guarantees your experience.', link:'Read about verified purchases', href:'#/help/verification' },
  { question:'What if a website isn’t listed?', answer:'It means there’s no matching entry in this preview, not that the website is safe or unsafe. Search for the business by name, check its published terms, and read other independent sources.', link:'What to check next', href:'#/help/checker' },
]
function HomeCities() {
  return <section className={`${shell} pb-10 sm:pb-12`}><div className="rounded-2xl border border-[#dce4ff] bg-[#f1f4ff] p-5 sm:p-7"><div className="flex flex-wrap items-end justify-between gap-2"><Heading tag="Across India" title="Browse businesses by city">Choose a city to see businesses based there in the VERITY preview.</Heading><a href="#/discover" className={textLink}>All businesses <Icon name="arrow" size={16}/></a></div><ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6">{cities.map(({name,count})=><li key={name}><a href={searchLink(name)} className="group flex h-full min-h-16 items-center gap-2 rounded-xl border border-[#dce3f5] bg-white p-2.5 hover:border-blue"><Icon name="pin" size={17} className="text-blue"/><span className="min-w-0 flex-1"><strong className="block text-sm group-hover:text-blue">{name}</strong><span className="block text-sm text-muted">{count} {count===1?'business':'businesses'}</span></span></a></li>)}</ul></div></section>
}
function HomeFaq() {
  return <section className="border-y border-sun-line bg-sun-soft"><div className={`${shell} grid items-start gap-5 py-9 sm:py-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]`}><div><Heading tag="Good to know" title="Common questions" tone="sun">Know what the ratings, badges, and website lookup can tell you before you decide.</Heading><a href="#/help" className={`${textLink} mt-1`}>Visit the Help Centre <Icon name="arrow" size={16}/></a></div><div className="grid gap-2">{homeQuestions.map(({question,answer,link,href})=><details key={question} name="home-faq" className="group rounded-xl border border-sun-line bg-white px-4 sm:px-5"><summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 py-2 text-sm font-extrabold hover:text-sun-ink [&::-webkit-details-marker]:hidden">{question}<span className="grid size-7 shrink-0 place-items-center rounded-full bg-sun-soft text-sun-ink group-open:bg-sun"><Icon name="down" size={16} className="group-open:rotate-180"/></span></summary><div className="border-t border-sun-line pt-3 pb-1"><p className="text-sm leading-6 text-muted">{answer}</p><a href={href} className={textLink}>{link} <Icon name="arrow" size={16}/></a></div></details>)}</div></div></section>
}
export function Home({s}: {s:Store}) {
  const [list,setList]=useState('discover')
  const sorted=[...businesses]
  if(list==='rated') sorted.sort((a,b)=>(stats(forBusiness(s,b.id)).rating||0)-(stats(forBusiness(s,a.id)).rating||0))
  if(list==='recent') sorted.sort((a,b)=>stats(forBusiness(s,b.id)).recent-stats(forBusiness(s,a.id)).recent)
  return <>
    <HomeHero s={s}/>
    <div className="border-b border-line bg-white"><div className={`${shell} grid gap-3 py-4 sm:grid-cols-3`}>{[['shield','Independent by design','Business identity is not an endorsement'],['file','Evidence adds context','See which purchases were verified'],['compare','Compare what matters','Research beyond the star rating']].map(([icon,title,copy],i)=><div key={title} className={`flex items-center gap-3 py-1 sm:px-3 lg:justify-center ${i?'sm:border-l sm:border-line':''}`}><span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#edf1ff] text-blue"><Icon name={icon} size={19}/></span><div><strong className="text-sm">{title}</strong><p className="text-sm text-muted">{copy}</p></div></div>)}</div></div>
    <section className={`${shell} py-10 sm:py-12`}><div className="mb-5 flex flex-wrap items-end justify-between gap-2"><Heading tag="Find your fit" title="Explore by category"/><a href="#/categories" className={textLink}>All categories <Icon name="arrow" size={17}/></a></div><CategoryGrid/></section>
    <HomeCities/>
    <section className={`${shell} grid gap-3 pb-10 sm:grid-cols-2`}>{[['chat','Ask VERITY','Find customer review excerpts that answer your question.','/ask'],['file','Request a listing','Can’t find a business, product, or service? Preview a listing request.','/request-listing']].map(([icon,title,copy,path])=><a href={`#${path}`} key={path} className={`${panel} flex items-center gap-3 hover:border-blue`}><span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#edf1ff] text-blue"><Icon name={icon}/></span><span className="flex-1"><strong>{title}</strong><span className="block text-sm text-muted">{copy}</span></span><Icon name="arrow" size={16} className="shrink-0 text-blue"/></a>)}</section>
    <section className="border-y border-line bg-[#f6f7fc]"><div className={`${shell} py-10 sm:py-12`}><div className="mb-5 flex flex-wrap items-end justify-between gap-2"><Heading tag="Business discovery" title="Find businesses worth a closer look"/><a href="#/discover" className={outline}>Discover all <Icon name="arrow" size={17}/></a></div><div className="mb-4 flex flex-wrap gap-2" aria-label="Business collections">{[['discover','Discover'],['rated','Highly rated'],['recent','Recently reviewed']].map(([id,label])=><button type="button" className={`${outline} aria-pressed:border-blue aria-pressed:bg-blue aria-pressed:text-white`} key={id} aria-pressed={list===id} onClick={()=>setList(id)}>{label}</button>)}</div><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{sorted.slice(0,4).map(b=><BusinessCard key={b.id} b={b} s={s}/>)}</div></div></section>
    <section className={`${shell} py-10 sm:py-12`}><div className="mb-5 flex flex-wrap items-end justify-between gap-2"><Heading tag="From the community" title="Latest customer experiences"/><a href="#/write" className={textLink}>Share an experience <Icon name="arrow" size={17}/></a></div><div className="grid gap-3 md:grid-cols-3">{s.reviews.slice(0,3).map(r=><ReviewCard key={r.id} r={r} s={s} showBusiness/>)}</div></section>
    <section className={`${shell} grid gap-4 pb-12 md:grid-cols-2`}><article className="rounded-2xl bg-[#1c2b63] p-6 text-white sm:p-8"><Icon name="shield" size={32} className="mb-4 text-[#b9c7ff]"/><h2 className="text-2xl font-extrabold">Check a website before you buy.</h2><p className="mt-2 mb-4 text-sm leading-6 text-[#e2e9ff]">Look up a domain and see the identity and customer experience information VERITY has for it. No automatic safety verdicts.</p><a href="#/checker" className={outline}>Check a website <Icon name="arrow" size={16}/></a></article><article className="rounded-2xl border border-sun-line bg-sun-soft p-6 sm:p-8"><span className="mb-4 grid size-12 place-items-center rounded-xl bg-sun text-sun-ink"><Icon name="compare" size={25}/></span><h2 className="text-2xl font-extrabold">Compare the details, not just stars.</h2><p className="mt-2 mb-4 text-sm leading-6 text-muted">Put up to four businesses side by side. See how customers rated quality, delivery, support and more.</p><a href="#/compare" className={`${outline} border-sun-line bg-sun text-ink hover:border-sun-ink hover:text-sun-ink`}>Start comparing <Icon name="arrow" size={16}/></a></article></section>
    <section className="border-y border-line bg-white"><div className={`${shell} grid gap-8 py-11 lg:grid-cols-2`}><div><Heading tag="Trust & transparency" title="What a verified purchase tells you">It means a purchase could be linked to the review. It doesn’t mean the customer’s opinion was verified, or that the business is endorsed.</Heading><a href="#/trust" className={`${textLink} mt-2`}>See how verification works <Icon name="arrow" size={17}/></a></div><div className="grid gap-3">{flows.map(([icon,title,body],i)=><div key={title} className="flex items-center gap-3 rounded-xl border border-line p-3"><span className="grid size-10 shrink-0 place-items-center rounded-lg bg-[#edf1ff] text-blue"><Icon name={icon}/></span><div><h3 className="text-sm font-extrabold">{i+1}. {title}</h3><p className="text-sm text-muted">{body}</p></div></div>)}<a href="#/how" className={textLink}>How VERITY works <Icon name="arrow" size={17}/></a></div></div></section>
    <HomeFaq/>
    <section className={`${shell} flex flex-wrap items-center justify-between gap-4 py-11`}><Heading tag="For business owners" title="Listen to your customers">Learn how feedback, responses, and purchase verification could work for your business.</Heading><a href="#/for-businesses" className={outline}>Explore VERITY for businesses <Icon name="arrow" size={16}/></a></section>
  </>
}
function CategoryGrid({term='',full=false}: {term?:string;full?:boolean}) {
  const list=matchingCategories(term)
  return list.length ? <div className={`grid grid-cols-2 gap-3 ${full?'lg:grid-cols-3':'sm:grid-cols-3 lg:grid-cols-6'}`}>{list.map(c=>{
    const count=businesses.filter(b=>b.category===c.id).length
    return <article key={c.id} className="group rounded-xl border border-line bg-white hover:border-[#aab8f5]"><a href={categoryLink(c.id)} className="flex min-h-[110px] flex-col items-start gap-1.5 rounded-xl p-3.5 sm:p-4"><span className={`mb-1 grid size-10 place-items-center rounded-[10px] ${c.tint}`}><Icon name={c.icon} size={20}/></span><strong className="flex w-full items-center justify-between gap-1 text-sm">{c.name}<Icon name="up" size={14} className="text-muted group-hover:text-blue"/></strong><span className="text-sm text-muted">{count} businesses</span></a>{full && <div className="border-t border-line px-3 pb-2 sm:px-4">{c.subs.map(sub=><a key={sub} href={categoryLink(c.id,sub)} className="flex min-h-11 items-center justify-between gap-1 text-sm font-bold text-blue hover:underline">{sub}<span className="text-muted">{businesses.filter(b=>b.category===c.id&&b.sub===sub).length}</span></a>)}</div>}</article>
  })}</div> : <Empty title="No matching categories">Try a broader term, such as travel or shopping.</Empty>
}
function matchingCategories(term:string) {
  return categories.filter(c=>`${c.name} ${c.subs.join(' ')}`.toLowerCase().includes(term.toLowerCase().trim()))
}
const categoryPaths = [
  { category:'shopping', sub:0, title:'Buying from a new online store?', copy:'Look for reviews that mention delivery, returns and how refunds were handled.' },
  { category:'travel', sub:0, title:'Planning your next trip?', copy:'See what travellers say about booking changes, cancellations and support.' },
  { category:'technology', sub:0, title:'Upgrading your tech?', copy:'Read about product condition, delivery and what happened when an item needed replacing.' },
]
const directoryTools = [
  { icon:'globe', title:'Already have a web address?', copy:'Look up the business behind a domain and see what review information is available.', label:'Check a website', href:'#/checker' },
  { icon:'compare', title:'Deciding between businesses?', copy:'Compare businesses in the same category on ratings, review coverage and customer support.', label:'Compare businesses', href:'#/compare' },
]
function CategoryNextSteps() {
  return <>
    <section className="border-y border-line bg-[#f6f7fc]"><div className={`${shell} py-9 sm:py-12`}>
      <Heading tag="Start with a decision" title="What are you looking for?">Take a shortcut to reviews that can help with your next purchase or booking.</Heading>
      <div className="mt-5 grid gap-3 md:grid-cols-3">{categoryPaths.flatMap(item=>{
        const category=getCategory(item.category)
        if(!category)return []
        const sub=category.subs[item.sub]
        return <a key={sub} href={categoryLink(category.id,sub)} className="group flex min-h-44 flex-col items-start rounded-xl border border-line bg-white p-5 hover:border-blue sm:p-6">
          <span className={`grid size-10 place-items-center rounded-xl ${category.tint}`}><Icon name={category.icon} size={20}/></span>
          <h3 className="mt-3 text-lg leading-snug font-extrabold tracking-tight">{item.title}</h3>
          <p className="mt-1 mb-4 text-sm leading-6 text-muted">{item.copy}</p>
          <span className="mt-auto flex items-center gap-2 text-sm font-extrabold text-blue group-hover:underline">Explore {sub.toLowerCase()} <Icon name="arrow" size={16}/></span>
        </a>
      })}</div>
    </div></section>
    <section className={`${shell} py-9 sm:py-12`}>
      <div className="relative isolate overflow-hidden rounded-2xl bg-[#1c2b63] p-5 text-white sm:p-8">
        <svg aria-hidden="true" viewBox="0 0 350 260" fill="none" className="pointer-events-none absolute -top-20 -right-20 -z-10 w-[350px] text-[#657ed1]"><circle cx="175" cy="130" r="90" stroke="currentColor"/><circle cx="175" cy="130" r="114" stroke="currentColor" strokeDasharray="3 8"/><ellipse cx="175" cy="130" rx="155" ry="55" transform="rotate(-30 175 130)" stroke="currentColor"/></svg>
        <p className="text-xs font-extrabold tracking-[.16em] text-[#c3d0ff] uppercase">Research tools</p><h2 className="mt-2 text-3xl leading-tight font-extrabold tracking-[-.045em]">Go beyond the star rating</h2>
        <div className="mt-5 grid gap-3 md:grid-cols-2">{directoryTools.map(tool=><article key={tool.href} className="flex flex-col items-start rounded-xl border border-[#6379b8] bg-[#273872] p-4 sm:p-5">
          <span className="grid size-10 place-items-center rounded-lg bg-[#eaf0ff] text-blue"><Icon name={tool.icon} size={20}/></span><h3 className="mt-3 text-lg font-extrabold">{tool.title}</h3><p className="mt-1 mb-4 max-w-sm text-sm leading-6 text-[#e2e9ff]">{tool.copy}</p><a href={tool.href} className={`${outline} mt-auto`}>{tool.label} <Icon name="arrow" size={16}/></a>
        </article>)}</div>
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-xl border border-line bg-white px-4 py-3 sm:px-5"><div><h2 className="text-base font-extrabold">Looking for a specific business?</h2><p className="mt-0.5 text-sm text-muted">Search by name or website instead of browsing by industry.</p></div><a className={textLink} href={searchLink('')}>Search VERITY <Icon name="arrow" size={16}/></a></div>
    </section>
  </>
}
export function Categories() {
  const [q,setQ]=useState('')
  const count=matchingCategories(q).length
  return <><Page tag="Discover" title="Explore categories">Discover businesses by industry and see how many businesses are represented in this preview.</Page><div className={`${shell} py-8`}><div className={`${panel} mb-4 grid gap-3`}><label className="grid max-w-lg gap-2 text-sm font-bold">Search categories<input className={field} value={q} onChange={e=>setQ(e.target.value)} placeholder="Try furniture or travel"/></label><p role="status" className="text-sm font-bold text-muted">{count} {count===1?'category':'categories'}{q.trim()?` matching “${q.trim()}”`:''}</p><FilterChips items={q.trim()?[{id:'category-search',label:q.trim(),remove:()=>setQ('')}]:[]} reset={()=>setQ('')}/></div><CategoryGrid full term={q}/></div><CategoryNextSteps/></>
}
export function Discover({s,q,category='',sub='',search=false,saved=false}: {s:Store;q:string;category?:string;sub?:string;search?:boolean;saved?:boolean}) {
  const [cat,setCat]=useState(category),[location,setLocation]=useState(''),[minimum,setMinimum]=useState(''),[coverage,setCoverage]=useState(''),[sort,setSort]=useState('featured'),[selectedSub,setSub]=useState(sub)
  const [filtersOpen,setFiltersOpen]=useState(false)
  const c=getCategory(category)
  const list=businesses.filter(b=> (!saved||s.saved.includes(b.id)) && (!cat||b.category===cat) && (!selectedSub||b.sub===selectedSub) && (!location||b.city===location) && matches(b,q)).map(b=>({b,m:stats(forBusiness(s,b.id))})).filter(({m})=>(!minimum||(m.rating||0)>=Number(minimum))&&(!coverage||(m.count>0&&m.evidence/m.count>=Number(coverage))))
  list.sort((a,b)=>sort==='rating'?(b.m.rating||0)-(a.m.rating||0):sort==='reviews'?b.m.count-a.m.count:sort==='recent'?b.m.recent-a.m.recent:0)
  const related=search&&q?categories.filter(x=>`${x.name} ${x.subs.join(' ')}`.toLowerCase().includes(q.toLowerCase())):[]
  const otherMatches=search&&q?s.suggest?.(q)||[]:[]
  const reset=()=>{setCat(category);setSub('');setLocation('');setMinimum('');setCoverage('')}
  const changeCategory=(v:string)=>{setCat(v);setSub('')}
  const filters=[
    ...(!c?[{label:'Category',value:cat,set:changeCategory,options:[['','All categories'],...categories.map(x=>[x.id,x.name])]}]:[]),
    ...(getCategory(cat)?[{label:'Subcategory',value:selectedSub,set:setSub,options:[['','All subcategories'],...getCategory(cat)!.subs.map(v=>[v,v])]}]:[]),
    {label:'Location',value:location,set:setLocation,options:[['','All cities'],...cities.map(x=>[x.name,x.name])]},
    {label:'Customer rating',value:minimum,set:setMinimum,options:[['','Any rating'],['4','4 stars and up'],['4.5','4.5 stars and up']]},
    {label:'Verified purchase coverage',value:coverage,set:setCoverage,options:[['','Any coverage'],['0.01','At least one verified purchase'],['0.5','50% or more']]},
  ]
  const fields=filters.map(f=><Select key={f.label} label={f.label} value={f.value} onChange={f.set} options={f.options as [string,string][]}/>)
  const applied=filters.filter(f=>f.value).map(f=>({id:f.label,label:f.options.find(([v])=>v===f.value)?.[1]||f.value,remove:()=>f.set('')}))
  return <><Page tag={saved?'Your research':search?'Universal search':'Discover'} title={saved?'Saved businesses':c?.name||(search?'Search VERITY':'Discover businesses')}>{c?.lead||(saved?'A shortlist for this preview session.':search?'Find businesses, products, and services by name, model, provider, or category.':'Find businesses, look at review coverage, and compare what customers say.')}</Page><div className={`${shell} py-8`}><div className="relative z-10 max-w-2xl"><Search initial={q} s={s}/></div>{search && s.recent.length>0 && <div className="mt-3 flex flex-wrap items-center gap-2 text-sm"><strong>Recent:</strong>{s.recent.map(t=><a key={t} className={outline} href={searchLink(t)}>{t}</a>)}<button className={textLink} onClick={s.clearRecent}>Clear search history</button></div>}
    {otherMatches.length>0&&<section className={`${panel} mt-5`}><h2 className="mb-2 font-extrabold">Matching products and services</h2><div className="flex flex-wrap gap-2">{otherMatches.map(x=><a key={x.href} className={outline} href={x.href}><Icon name={x.icon} size={16} className="text-blue"/>{x.label}</a>)}</div></section>}
    <div className="mt-7 grid items-start gap-6 lg:grid-cols-[245px_minmax(0,1fr)]"><FilterPanel title="Filter businesses" count={applied.length} reset={reset}>{fields}</FilterPanel>
    <div className="grid min-w-0 gap-4">{related.length>0 && <div className="flex flex-wrap items-center gap-2"><strong className="text-sm">Matching categories</strong>{related.map(x=><a key={x.id} className={outline} href={categoryLink(x.id)}>{x.name}</a>)}</div>}<div className="flex flex-wrap items-end justify-between gap-3"><p role="status" className="text-sm font-bold text-muted">{list.length} {list.length===1?'business':'businesses'}{q?` for “${q}”`:''}</p><div className="flex flex-wrap items-end gap-2"><FilterButton count={applied.length} onClick={()=>setFiltersOpen(true)} className="lg:hidden"/><Select label="Sort by" value={sort} onChange={setSort} options={ [['featured','Featured'],['rating','Highest rating'],['reviews','Most reviews'],['recent','Recently reviewed']] }/></div></div><FilterChips items={applied} reset={reset}/>{list.length ? <div className="grid gap-3 sm:grid-cols-2">{list.map(({b})=><BusinessCard key={b.id} b={b} s={s}/>)}</div>:<Empty title={saved&&s.saved.length===0?'No saved businesses yet':'No businesses found'} action={applied.length?<button type="button" className={outline} onClick={reset}>Clear filters</button>:<a href="#/discover" className={outline}>Browse all businesses</a>}>{saved&&s.saved.length===0?'Use the bookmark on a profile or business card to add to your shortlist.':'Try another business name or website, or clear the filters.'}</Empty>}{c && <div className="mt-2"><h2 className="mb-2 font-extrabold">Related categories</h2><div className="flex flex-wrap gap-2">{categories.filter(x=>x.id!==c.id).slice(0,3).map(x=><a key={x.id} href={categoryLink(x.id)} className={outline}>{x.name}</a>)}</div></div>}</div></div></div>{filtersOpen&&<FilterPanel title="Filter businesses" count={applied.length} reset={reset} onClose={()=>setFiltersOpen(false)} resultLabel={`Show ${list.length} ${list.length===1?'business':'businesses'}`}>{fields}</FilterPanel>}</>
}
export function Comparison({s}: {s:Store}) {
  const [cat,setCat]=useState('shopping'), [differences,setDifferences]=useState(false)
  const selected=s.compared.flatMap(id=>{const b=getBusiness(id);return b?[b]:[]}), current=selected[0]?.category||cat
  const choices=businesses.filter(b=>b.category===current), measures=selected.map(b=>stats(forBusiness(s,b.id)))
  const rows:[string,(m:ReturnType<typeof stats>)=>string][] = [
    ['Customer rating',m=>ratingText(m.rating)],['Review count',m=>String(m.count)],['Verified purchases',m=>`${m.evidence} of ${m.count}`],
    ...(['Quality','Value for money','Delivery','Customer support','Refunds'] as const).map(label=>[label,(m:typeof measures[number])=>{const d=m.dimensions.find(x=>x.label===label)!;return d.value===null?'Not reported':`${ratingText(d.value)}/5 (${d.count})`}] as [string,(m:typeof measures[number])=>string]),
    ['Resolution tracking',m=>`${m.resolved} confirmed · ${m.responded} replies`],['Customer-reported strengths',m=>m.strengths.map(([x,n])=>`${x} (${n})`).join(', ')||'Not reported'],['Customer-reported concerns',m=>m.issues.map(([x,n])=>`${x} (${n})`).join(', ')||'Not reported'],
  ]
  const displayed=rows.filter(([,f])=>!differences||new Set(measures.map(f)).size>1)
  return <><Page tag="Research tool" title="Compare businesses">Choose two to four businesses in the same category to compare ratings, review coverage, and the issues customers reported.</Page><div className={`${shell} grid gap-5 py-8`}><section className={panel}><div className="flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-xl font-extrabold">Choose businesses</h2><p className="mt-1 text-sm text-muted">{selected.length} of 4 selected. Remove your selections to switch categories.</p></div><label className="grid gap-1.5 text-sm font-bold">Category<select disabled={selected.length>0} className={field} value={current} onChange={e=>setCat(e.target.value)}>{categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label></div><div className="mt-4 flex flex-wrap gap-2">{choices.map(b=><button key={b.id} type="button" className={`${outline} aria-pressed:border-blue aria-pressed:bg-[#edf1ff] aria-pressed:text-blue`} aria-pressed={s.compared.includes(b.id)} onClick={()=>{setCat(current);s.compare(b.id)}}><Icon name={s.compared.includes(b.id)?'check':'compare'} size={16}/>{b.name}</button>)}</div></section>{selected.length<2?<Empty title="Select at least two businesses">Your comparison will show up here. You can also add businesses from discovery cards and profiles.</Empty>:<section className={panel}><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-extrabold">Side-by-side comparison</h2><button className={`${outline} aria-pressed:border-blue aria-pressed:bg-[#edf1ff]`} aria-pressed={differences} onClick={()=>setDifferences(!differences)}>Differences only</button></div><p className="mb-4 text-sm text-muted">Counts in parentheses show how many sample reviews contributed to each metric.</p><div className="overflow-x-auto rounded-xl border border-line" tabIndex={0} role="region" aria-label="Scrollable comparison table"><table className="w-full min-w-[480px] text-left text-sm"><thead className="bg-[#f1f4ff]"><tr><th scope="col" className="p-3">Metric</th>{selected.map(b=><th scope="col" key={b.id} className="min-w-[125px] px-3"><a href={businessLink(b.id)} className={textLink}>{b.name}</a></th>)}</tr></thead><tbody>{displayed.map(([label,f])=><tr key={label} className="border-t border-line"><th scope="row" className="p-3 font-extrabold">{label}</th>{measures.map((m,i)=><td key={selected[i].id} className="p-3 text-muted">{f(m)}</td>)}</tr>)}</tbody></table></div>{!displayed.length && <p className="mt-3 text-sm text-muted">No differences in the available metrics.</p>}</section>}</div></>
}
