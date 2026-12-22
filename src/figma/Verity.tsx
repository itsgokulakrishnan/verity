import { Component, useEffect, useRef, useState, type ReactNode } from 'react'
import { businesses, getBusiness, getCategory, hydrateLiveVerityData, seed, type Review, type Store } from './verity/data'
import { Categories, Checker, Comparison, Discover, Home } from './verity/discover'
import { Profile, ReviewDetail } from './verity/profile'
import { Auth, ReviewSubmitted, Write, type Draft } from './verity/flows'
import { Contact, Editorial, editorialRoutes, ErrorPage, Help, HelpArticle, Preferences, type CookieChoices } from './verity/editorial'
import { Brand, Icon, Modal, outline, primary, Search, shell, textLink } from './verity/ui'
import Products from './verity/products'
import Research, { lanes, ResearchLinks, researchSuggestions, type Experience } from './verity/research'
import BusinessListingRequest from '../home/request-business/BusinessListingRequest'

const nav=[['Discover','/discover'],['Categories','/categories'],['Check a Website','/checker'],['Compare','/compare'],['Ask VERITY','/ask'],['For Businesses','/for-businesses']]
const mobileGroups = [
  { title:'Discover', links:[...lanes,['Browse categories','/categories','grid'],['Check a website','/checker','globe'],['Compare','/compare','compare'],['Ask VERITY','/ask','chat']] },
  { title:'More from VERITY', links:[['Request a listing','/request-listing','file'],['Saved businesses','/saved','save'],['For businesses','/for-businesses','bank'],['Help Centre','/help','chat']] },
]
function MobileMenu({path,s,onClose}: {path:string;s:Store;onClose:(restoreFocus?:boolean)=>void}) {
  const drawer=useRef<HTMLDialogElement>(null)
  useEffect(()=>{
    const el=drawer.current
    if(!el)return
    const root=document.documentElement, previous=root.style.overflow
    el.showModal()
    root.style.overflow='hidden'
    return ()=>{el.close();root.style.overflow=previous}
  },[])
  useEffect(()=>{
    const desktop=window.matchMedia('(min-width: 80rem)')
    function resize(){if(desktop.matches)onClose(false)}
    desktop.addEventListener('change',resize)
    resize()
    return ()=>desktop.removeEventListener('change',resize)
  },[onClose])
  return <dialog id="mobile-nav" ref={drawer} aria-labelledby="mobile-menu-title" onCancel={e=>{e.preventDefault();onClose()}} onClick={e=>{if(e.target===e.currentTarget)onClose()}} className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-[400px] overflow-hidden border-0 bg-white p-0 text-ink shadow-2xl backdrop:bg-ink/50">
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-3 border-b border-line bg-cream px-5 py-3"><div><span className="text-xs font-extrabold tracking-[.14em] text-blue uppercase">VERITY</span><h2 id="mobile-menu-title" className="text-xl font-extrabold tracking-tight">Menu</h2></div><button type="button" autoFocus aria-label="Close menu" onClick={()=>onClose()} className={`${outline} size-11 px-0`}><Icon name="close"/></button></div>
      <nav aria-label="Mobile navigation" className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4">{mobileGroups.map(group=><section key={group.title} className="mb-4 last:mb-0"><h3 className="mb-1 px-2 text-sm font-extrabold text-muted">{group.title}</h3><ul className="grid gap-1">{group.links.map(([label,href,icon])=>{
        const active=path===href||path.startsWith(`${href}/`)
        const count=href==='/compare'?s.compared.length:href==='/saved'?s.saved.length:0
        return <li key={href}><a aria-current={active?'page':undefined} onClick={()=>onClose(path===href)} href={`#${href}`} className={`flex min-h-12 items-center gap-3 rounded-xl border px-2.5 py-1.5 text-sm font-extrabold ${active?'border-[#d7e1ff] bg-[#edf2ff] text-blue':'border-transparent hover:bg-[#f5f7ff]'}`}><span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#edf2ff] text-blue"><Icon name={icon} size={17}/></span><span className="flex-1">{label}</span>{count>0&&<span className="rounded-full bg-[#edf2ff] px-2 py-0.5 text-xs text-blue">{count}</span>}<Icon name="arrow" size={15} className="text-muted"/></a></li>
      })}</ul></section>)}</nav>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 border-t border-line bg-white px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"><a href="#/write" onClick={()=>onClose(path==='/write')} className={`${primary} min-w-0 px-2`}><Icon name="edit" size={16}/> Write a review</a><a href="#/auth/signin" onClick={()=>onClose(path==='/auth/signin')} className={outline}>Sign In</a></div>
    </div>
  </dialog>
}
function Header({path,s}: {path:string;s:Store}) {
  const [menu,setMenu]=useState(false),[drop,setDrop]=useState(false),[search,setSearch]=useState(false)
  const dropdown=useRef<HTMLDivElement>(null), trigger=useRef<HTMLButtonElement>(null), mobile=useRef<HTMLButtonElement>(null)
  const searchTrigger=useRef<HTMLButtonElement>(null)
  const mobileSearch=useRef<HTMLButtonElement>(null)
  function closeMenu(restoreFocus=true) {
    setMenu(false)
    if(restoreFocus)requestAnimationFrame(()=>mobile.current?.focus())
  }
  function openSearch() {setDrop(false);setMenu(false);setSearch(true)}
  function closeSearch(restoreFocus=true) {
    setSearch(false)
    if(restoreFocus)requestAnimationFrame(()=>(window.matchMedia('(min-width: 80rem)').matches?searchTrigger:mobileSearch).current?.focus())
  }
  useEffect(()=>{
    const outside=(e:PointerEvent)=>{if(e.target instanceof Node&&!dropdown.current?.contains(e.target))setDrop(false)}
    document.addEventListener('pointerdown',outside)
    return ()=>document.removeEventListener('pointerdown',outside)
  },[])
  useEffect(()=>{
    function shortcut(e:KeyboardEvent) {
      if(e.defaultPrevented||e.isComposing||e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.key!=='/'||document.querySelector('dialog[open]'))return
      if(e.target instanceof HTMLElement&&(e.target.isContentEditable||e.target.closest('input,textarea,select,[role="textbox"]')))return
      e.preventDefault();setMenu(false);setDrop(false);setSearch(true)
    }
    document.addEventListener('keydown',shortcut)
    return ()=>document.removeEventListener('keydown',shortcut)
  },[])
  const active=(href:string)=>path===href||path.startsWith(`${href}/`)
  const navClass='inline-flex min-h-11 items-center gap-1.5 rounded-lg px-1 text-sm font-extrabold whitespace-nowrap hover:text-blue aria-[current=page]:text-blue'
  return <header className="relative z-30 border-b border-line bg-white" onKeyDown={e=>{if(e.key==='Escape'&&drop){setDrop(false);trigger.current?.focus()}}}>
    <div className={`${shell} flex min-h-[62px] items-center justify-between gap-3 xl:min-h-[72px]`}><Brand/><nav aria-label="Main navigation" className="hidden items-center gap-3 xl:flex 2xl:gap-5">{nav.map(([label,url])=>url==='/discover'?<div ref={dropdown} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setDrop(false)}} className="relative" key={url}><button ref={trigger} className={`${navClass} ${lanes.some(([,url])=>active(url))?'text-blue':''}`} onClick={()=>setDrop(!drop)} aria-expanded={drop} aria-controls={drop?'discovery-dropdown':undefined}>{label}<Icon name="down" size={14}/></button>{drop&&<div id="discovery-dropdown" className="absolute top-full left-0 z-40 grid w-52 gap-1 rounded-xl border border-line bg-white p-2 shadow-xl">{lanes.map(([name,to,icon])=><a key={to} href={`#${to}`} aria-current={active(to)?'page':undefined} onClick={()=>{setDrop(false);trigger.current?.focus()}} className="flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-bold hover:bg-[#f4f6fd] aria-[current=page]:text-blue"><Icon name={icon} size={17} className="text-blue"/>{name}</a>)}</div>}</div>:<a key={url} href={`#${url}`} aria-current={active(url)?'page':undefined} className={navClass}>{label}{url==='/compare'&&s.compared.length>0&&<span className="rounded-full bg-[#edf1ff] px-1.5 text-xs text-blue">{s.compared.length}</span>}</a>)}</nav>
      <div className="hidden shrink-0 items-center gap-2 xl:flex"><button ref={searchTrigger} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#dce3f5] bg-[#f5f7ff] px-3 text-sm font-extrabold text-ink hover:border-blue hover:text-blue" aria-label="Search VERITY" aria-haspopup="dialog" aria-keyshortcuts="/" onClick={openSearch}><Icon name="search" size={17} className="text-blue"/><span>Search</span><kbd aria-hidden="true" className="grid size-5 place-items-center rounded border border-line bg-white text-xs text-muted">/</kbd></button><a href="#/auth/signin" className="inline-flex min-h-11 items-center rounded-lg px-2 text-sm font-extrabold whitespace-nowrap hover:text-blue">Sign In</a><a href="#/write" className={`${primary} whitespace-nowrap`}><Icon name="edit" size={16}/> Write a Review</a></div>
      <button type="button" ref={mobile} onClick={()=>setMenu(true)} aria-haspopup="dialog" aria-controls={menu?'mobile-nav':undefined} aria-expanded={menu} className={`${outline} px-3 xl:hidden`}><Icon name="menu" size={18}/> Menu</button>
    </div>
    <div className={`${shell} grid grid-cols-[minmax(0,1fr)_auto] gap-2 pb-3 xl:hidden`}><button type="button" ref={mobileSearch} className="flex min-h-11 min-w-0 items-center gap-2 rounded-lg border border-[#dce3f5] bg-[#f5f7ff] px-2.5 text-left text-sm font-bold text-muted hover:border-blue hover:text-blue sm:px-3" aria-label="Search VERITY" aria-haspopup="dialog" aria-keyshortcuts="/" onClick={openSearch}><Icon name="search" size={18} className="text-blue"/><span className="min-w-0 truncate">Search VERITY</span></button><a href="#/write" aria-label="Write a review" className={`${primary} px-2.5 whitespace-nowrap sm:px-4`}><Icon name="edit" size={16}/><span className="sm:hidden">Review</span><span className="hidden sm:inline">Write a review</span></a></div>
    {menu&&<MobileMenu path={path} s={s} onClose={closeMenu}/>}
    {search&&<Modal title="Search VERITY" onClose={()=>closeSearch()}><Search s={s} autoFocus palette onNavigate={()=>closeSearch(false)}/></Modal>}
  </header>
}
const footerGroups=[
  ['Discover',[['Discover Businesses','/discover'],['Discover Products','/products'],['Discover Services','/services'],['Categories','/categories'],['Check a Website','/checker'],['Compare','/compare'],['Ask VERITY','/ask']]],
  ['Company',[['About Us','/about'],['How VERITY Works','/how'],['Trust & Transparency','/trust'],['For Businesses','/for-businesses']]],
  ['Support',[['Help Centre','/help'],['Contact Us','/contact'],['Write a Review','/write'],['Review Guidelines','/guidelines'],['Request a Listing','/request-listing']]],
  ['Legal',[['Terms & Conditions','/terms'],['Privacy Policy','/privacy'],['Cookie Policy','/cookies'],['Cookie Preferences','/preferences']]],
] as const
function Footer() {
  const url=encodeURIComponent(`${window.location.href.split('#')[0]}#/`)
  return <footer className="mt-auto bg-[#151d3a] text-white"><div className={`${shell} py-8 sm:pt-11`}><div className="grid grid-cols-2 gap-5 md:grid-cols-4 xl:grid-cols-[1.3fr_repeat(4,1fr)]"><div className="col-span-2 md:col-span-4 xl:col-span-1"><Brand dark/><p className="mt-2 max-w-56 text-sm leading-6 text-[#dbe1f5]">Know before you choose. Independent consumer research, built for India.</p><div className="mt-2 flex flex-wrap gap-3"><a href={`https://www.linkedin.com/sharing/share-offsite/?url=${url}`} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-1 text-sm font-bold text-[#dbe1f5] hover:underline">LinkedIn <Icon name="up" size={13}/></a><a href={`https://wa.me/?text=${url}`} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-1 text-sm font-bold text-[#dbe1f5] hover:underline">WhatsApp <Icon name="up" size={13}/></a></div></div>{footerGroups.map(([name,items])=><div key={name}><h2 className="mb-1 text-sm font-extrabold">{name}</h2><ul>{items.map(([label,href])=><li key={href}><a href={`#${href}`} className="inline-flex min-h-11 items-center text-sm text-[#dbe1f5] hover:text-white hover:underline">{label}</a></li>)}</ul></div>)}</div><div className="mt-5 flex flex-wrap justify-between gap-2 border-t border-[#3b4668] pt-5 text-sm text-[#dbe1f5]"><span>© {new Date().getFullYear()} VERITY</span><span>Consumer website preview · Fictional businesses and reviews</span><span className="inline-flex items-center gap-1.5"><Icon name="globe" size={16}/> India · English</span></div></div></footer>
}
class ScreenBoundary extends Component<{children:ReactNode},{failed:boolean}> {
  state={failed:false}
  static getDerivedStateFromError(){return {failed:true}}
  render(){return this.state.failed?<ErrorPage general/>:this.props.children}
}
export default function Verity() {
  const [route,setRoute]=useState(()=>window.location.hash.slice(1)||'/')
  const [,setLiveRevision]=useState(0)
  const [liveDataStatus,setLiveDataStatus]=useState<'loading'|'ready'|'unavailable'>('loading')
  const [added,setAdded]=useState<Review[]>([]),[saved,setSaved]=useState<string[]>([]),[compared,setCompared]=useState<string[]>([]),[votes,setVotes]=useState<string[]>([]),[recent,setRecent]=useState<string[]>([])
  const [draft,setDraft]=useState<Draft|null>(null),[message,setMessage]=useState(''),[cookies,setCookies]=useState<CookieChoices>({analytics:false,personalisation:false})
  const [savedProducts,setSavedProducts]=useState<string[]>([])
  const [experiences,setExperiences]=useState<Experience[]>([]),[questions,setQuestions]=useState<Record<string,string[]>>({})
  const [savedComparison,setSavedComparison]=useState<{products:string[];services:string[]}>({products:[],services:[]})
  const [path,qs]=route.split('?'), params=new URLSearchParams(qs), [first,id='',extra='']=path.split('/').slice(1)
  const reviews=[...added,...seed].sort((a,b)=>b.posted-a.posted)
  const toggle=(values:string[],id:string)=>values.includes(id)?values.filter(x=>x!==id):[...values,id]
  const s:Store={reviews,saved,compared,votes,recent,suggest:researchSuggestions,save:id=>setSaved(x=>toggle(x,id)),vote:id=>setVotes(x=>toggle(x,id)),remember:q=>{const cleaned=q.trim().slice(0,120);if(cleaned)setRecent(v=>[cleaned,...v.filter(x=>x.toLowerCase()!==cleaned.toLowerCase())].slice(0,5))},clearRecent:()=>setRecent([]),
    compare:id=>{
      if(compared.includes(id)){setCompared(x=>x.filter(v=>v!==id));setMessage('');return}
      if(compared.length>=4){setMessage('You can compare up to four businesses. Remove one to add another.');return}
      if(compared.length&&getBusiness(compared[0])?.category!==getBusiness(id)?.category){setMessage('Choose businesses in the same category, or clear the current comparison.');return}
      if(getBusiness(id)){setCompared(x=>[...x,id]);setMessage('')}
    }}
  useEffect(()=>{const sync=()=>{setRoute(window.location.hash.slice(1)||'/');setMessage('')};window.addEventListener('hashchange',sync);return()=>window.removeEventListener('hashchange',sync)},[])
  useEffect(()=>{
    let active=true
    hydrateLiveVerityData().then(hydrated=>{
      if(!active)return
      if(hydrated)setLiveRevision(v=>v+1)
      setLiveDataStatus(hydrated?'ready':'unavailable')
    })
    return()=>{active=false}
  },[])
  useEffect(()=>{window.scrollTo(0,0); document.getElementById('main')?.focus({preventScroll:true})},[route])
  useEffect(()=>{if(!message)return;const timeout=window.setTimeout(()=>setMessage(''),6500);return()=>window.clearTimeout(timeout)},[message])
  const b=first==='business'?getBusiness(id):undefined, review=first==='review'?reviews.find(r=>r.id===id):undefined
  const researchView=<Research key={route} path={path} params={params} store={s} added={experiences} questions={questions} compared={savedComparison} onCompare={(type,items)=>setSavedComparison(x=>({...x,[type]:items}))} onQuestion={(key,q)=>setQuestions(x=>({...x,[key]:[q,...(x[key]||[])]}))} onReview={r=>{setExperiences(x=>[r,...x]);window.location.hash=`#/review/${r.id}`}}/>
  const businessLoadingState=<div className={`${shell} py-12`} role="status">Loading published business profile…</div>
  const businessErrorState=<div className={`${shell} py-12`} role="alert"><p className="font-bold">Business profiles could not be loaded.</p><p className="mt-1 text-sm text-muted">Try again shortly.</p><button type="button" className={`${outline} mt-3`} onClick={()=>window.location.reload()}>Try again</button></div>
  let view:ReactNode
  if(path==='/')view=<Home s={s}/>
  else if(path==='/products'||path==='/search/products')view=<Products key={route} saved={savedProducts} reviews={experiences.filter(r=>r.type==='products')} comparisonIds={savedComparison.products} onCompare={items=>setSavedComparison(x=>({...x,products:items}))} onSave={model=>setSavedProducts(current=>toggle(current,model))} initialQuery={params.get('q')||''} initialKind={params.get('kind')||''}/>
  else if(path==='/request-listing')view=<BusinessListingRequest/>
  else if(['services','product','service','ask'].includes(first)||(['categories','search','compare','write'].includes(first)&&['products','services'].includes(id))||(first==='review'&&!review&&(id.startsWith('products-')||id.startsWith('services-')||experiences.some(r=>r.id===id))))view=researchView
  else if(path==='/discover'||path==='/search'||path==='/saved')view=<Discover key={route} s={s} q={params.get('q')||''} search={path==='/search'} saved={path==='/saved'}/>
  else if(path==='/categories')view=<Categories/>
  else if(first==='categories'&&getCategory(id))view=<Discover key={route} s={s} q={params.get('q')||''} category={id} sub={params.get('sub')||''}/>
  else if(path==='/checker')view=<Checker s={s}/>
  else if(path==='/compare')view=<Comparison s={s}/>
  else if(b)view=<Profile key={b.id} b={b} s={s} tab={extra}/>
  else if(first==='business'&&liveDataStatus==='loading')view=businessLoadingState
  else if(first==='business'&&liveDataStatus==='unavailable')view=businessErrorState
  else if(review)view=<ReviewDetail key={review.id} r={review} s={s} editable={added.some(r=>r.id===review.id)} onUpdate={(key,text)=>setAdded(x=>x.map(r=>r.id===key?{...r,update:text}:r))}/>
  else if(path==='/write')view=<Write key={route} business={params.get('business')||''} draft={draft} save={setDraft} submit={r=>{
    const selected=getBusiness(r.business)
    const aspectRatings=Object.fromEntries(Object.entries(r.scores).flatMap(([label,value])=>{
      const key=label==='Quality'? 'quality' : label==='Value for money'?'value' : label==='Delivery'?'delivery' : label==='Customer support'?'support' : label==='Refunds'?'refund':''
      return key ? [[key,value]] : []
    }))
    const submitReview=async()=>{
      if(selected){
        try{
          const response=await fetch('/api/reviews',{
            method:'POST',
            headers:{'Content-Type':'application/json'},
            body:JSON.stringify({
              companySlug:selected.id,
              reviewerName:r.name,
              rating:r.rating,
              title:r.title,
              body:r.body,
              experienceDate:r.date,
              aspectRatings,
            })
          })
          if(response.ok){
            const published=await response.json()
            const liveReview={...r,id:String(published.id||r.id),evidence:undefined}
            setAdded(x=>[liveReview,...x])
            setDraft(null)
            window.location.hash=`#/submitted/${liveReview.id}`
            return
          }
        }catch{}
      }
      setAdded(x=>[r,...x])
      setDraft(null)
      window.location.hash=`#/submitted/${r.id}`
    }
    void submitReview()
  }}/>
  else if(first==='submitted')view=<ReviewSubmitted review={added.find(r=>r.id===id)}/>
  else if(first==='auth'&&['signin','signup','forgot','reset','otp','google','confirmed'].includes(id))view=<Auth key={route} mode={id} kind={params.get('kind')||''}/>
  else if(path==='/help')view=<Help/>
  else if(first==='help'&&id)view=<HelpArticle key={id} id={id}/>
  else if(path==='/contact')view=<Contact key={route} topic={params.get('topic')||''}/>
  else if(path==='/preferences')view=<Preferences choices={cookies} save={setCookies}/>
  else if(editorialRoutes.includes(path.slice(1)))view=<Editorial id={path.slice(1)}/>
  else view=<ErrorPage general={path==='/error'}/>
  const tray=compared.length>0&&first!=='compare'&&!['products','services','product','service','write'].includes(first)
  if(['categories','search','compare','write'].includes(first)&&(!id||['products','services'].includes(id)))view=<><ResearchLinks path={path} base={first as 'categories'|'search'|'compare'|'write'} q={params.get('q')||''}/>{view}</>
  return <div className={`flex min-h-screen flex-col ${tray?'pb-20':''}`}><a href="#main" onClick={e=>{e.preventDefault();document.getElementById('main')?.focus()}} className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-white focus:p-3">Skip to content</a><Header key={route} path={path} s={s}/><main id="main" tabIndex={-1} className="outline-none"><ScreenBoundary>{view}</ScreenBoundary></main><Footer/>{message&&<div role="status" className={`fixed right-3 left-3 z-50 mx-auto flex max-w-lg items-center justify-between gap-2 rounded-xl bg-[#1c2b63] px-4 text-sm font-bold text-white shadow-lg ${tray?'bottom-20':'bottom-4'}`}><span>{message}</span><button className="grid size-11 shrink-0 place-items-center rounded-lg" aria-label="Dismiss message" onClick={()=>setMessage('')}><Icon name="close" size={18}/></button></div>}{tray&&<div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#cfd8f8] bg-white shadow-[0_-8px_28px_#14204b18]"><div className={`${shell} flex min-h-[64px] flex-wrap items-center justify-between gap-x-2 gap-y-1 py-1.5`}><span className="text-sm font-extrabold">{compared.length} of 4 selected</span><span className="hidden flex-1 text-sm text-muted md:block">{businesses.filter(b=>compared.includes(b.id)).map(b=>b.name).join(' · ')}</span><div className="flex flex-wrap items-center gap-2"><button className={textLink} onClick={()=>setCompared([])}>Clear</button><a href="#/compare" className={primary}>Compare <Icon name="arrow" size={17}/></a></div></div></div>}</div>
}
