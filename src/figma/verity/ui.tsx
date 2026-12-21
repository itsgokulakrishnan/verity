import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { businesses, businessLink, categories, categoryLink, getCategory, matches, presentDate, ratingText, searchLink, stats, forBusiness, type Business, type Media, type Review, type Store } from './data'

const paths: Record<string, ReactNode> = {
  search:<><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/></>,
  arrow:<path d="M4 12h16m-6-6 6 6-6 6"/>, back:<path d="M20 12H4m6-6-6 6 6 6"/>, up:<path d="M6 18 18 6M8 6h10v10"/>,
  down:<path d="m6 9 6 6 6-6"/>, shield:<><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m8.5 12 2.5 2.5 4.5-5"/></>,
  users:<><circle cx="9" cy="8" r="3"/><path d="M3 20v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2M16 5a3 3 0 0 1 0 6m2 3a4 4 0 0 1 3 4v2"/></>,
  globe:<><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></>,
  bag:<><rect x="4" y="7" width="16" height="14" rx="2"/><path d="M8 9V6a4 4 0 0 1 8 0v3"/></>,
  plane:<path d="m22 2-7 20-4-9-9-4 20-7ZM11 13 22 2"/>,
  bank:<path d="m3 9 9-6 9 6H3Zm1 12h16M6 11v6m4-6v6m4-6v6m4-6v6"/>,
  screen:<><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M12 17v4m-5 0h10"/></>,
  home:<path d="m3 11 9-8 9 8m-2-2v11H5V9m5 11v-6h4v6"/>,
  heart:<path d="M20.8 4.8a5.3 5.3 0 0 0-7.5 0L12 6.1l-1.3-1.3a5.3 5.3 0 0 0-7.5 7.5l1.3 1.3L12 21l7.5-7.4 1.3-1.3a5.3 5.3 0 0 0 0-7.5Z"/>,
  edit:<path d="m14 5 5 5M4 20l4-1L21 6l-4-4L4 15l-1 5Zm8 0h9"/>,
  check:<path d="m5 12 4 4L19 6"/>, trend:<path d="m3 17 6-6 4 4 7-8m-5 0h5v5"/>,
  menu:<path d="M4 6h16M4 12h16M4 18h16"/>, close:<path d="m6 6 12 12M6 18 18 6"/>,
  chat:<path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H4l1.6-4.1A7.5 7.5 0 1 1 20 11.5Z"/>,
  compare:<path d="M3 8h17m-4-4 4 4-4 4m5 4H4m4-4-4 4 4 4"/>,
  save:<path d="M6 4h12v17l-6-4-6 4z"/>,
  pin:<><path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2"/></>,
  grid:<><rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/></>,
  share:<><path d="M12 15V3m-4 4 4-4 4 4M5 12v8h14v-8"/></>,
  info:<><circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v.1"/></>,
  image:<><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m4 18 5-4 3 2 4-5 5 5"/></>,
  clock:<><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
  filter:<path d="M4 7h16M7 12h10m-7 5h4"/>,
  file:<path d="M6 3h8l4 4v14H6V3Zm8 0v5h4M9 12h6m-6 4h6"/>,
}
export function Icon({ name, size=20, className='' }: {name:string; size?:number; className?:string}) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 ${className}`}>{paths[name] || paths.info}</svg>
}
export function Star({ size=16 }: {size?:number}) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="currentColor"><path d="m12 1.4 3.16 6.8 7.44.9-5.5 5.1 1.45 7.38L12 17.9l-6.55 3.68L6.9 14.2 1.4 9.1l7.44-.9z"/></svg>
}
export const shell='mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-12'
export const primary='inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-blue px-4 text-sm font-extrabold text-white hover:bg-[#243cc5] disabled:cursor-not-allowed disabled:bg-[#555f85]'
export const outline='inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-line bg-white px-4 text-sm font-bold text-ink hover:border-blue hover:text-blue disabled:cursor-not-allowed disabled:text-muted'
export const textLink='inline-flex min-h-11 items-center gap-2 text-sm font-extrabold text-blue hover:underline'
export const panel='rounded-2xl border border-line bg-white p-5 sm:p-6'
export const field='min-h-12 min-w-0 w-full rounded-lg border border-[#cdd4e3] bg-white px-3 text-base text-ink placeholder:text-muted [&:is(select:not([multiple]):not([size]))]:pe-11'
export function Brand({ dark=false }: {dark?:boolean}) {
  return <a href="#/" aria-label="VERITY home" className={`inline-flex min-h-11 shrink-0 items-center gap-2.5 text-[24px] font-extrabold tracking-[-.065em] ${dark ? 'text-white' : 'text-ink'}`}><span className="grid size-8 place-items-center rounded-[9px] bg-blue text-white"><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="m4 6 7 13L20 5m-9 7 2 4" stroke="currentColor" strokeWidth="2.35" strokeLinecap="round" strokeLinejoin="round"/></svg></span>VERITY<span className={`-ml-2 ${dark?'text-[#aab8ff]':'text-blue'}`}>.</span></a>
}
export function Badge({ children, icon, tone='blue' }: {children:ReactNode; icon?:string; tone?:'blue'|'green'|'amber'|'neutral'}) {
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-extrabold ${ {blue:'bg-[#edf1ff] text-blue', green:'bg-[#e5f4ec] text-[#226247]', amber:'bg-[#fff1db] text-[#7d4b18]',neutral:'bg-[#edf0f6] text-muted'}[tone]}`}>{icon && <Icon name={icon} size={14}/>} {children}</span>
}
export function Heading({ tag,title,children,tone='blue' }: {tag:string;title:string;children?:ReactNode;tone?:'blue'|'sun'}) {
  return <div><p className={`mb-2 flex items-center gap-2 text-xs font-extrabold tracking-[.17em] uppercase ${tone==='sun'?'text-sun-ink':'text-blue'}`}><span className={`size-1.5 rounded-full ${tone==='sun'?'bg-sun-ink':'bg-blue'}`}/>{tag}</p><h2 className="text-[30px] leading-[1.12] font-extrabold tracking-[-.052em] sm:text-[38px]">{title}</h2>{children && <p className="mt-2 max-w-2xl text-base text-muted">{children}</p>}</div>
}
export function Page({ tag,title,children }: {tag:string;title:string;children?:ReactNode}) {
  return <section className="border-b border-[#e9e5db] bg-cream"><div className={`${shell} py-9 sm:py-13`}><p className="mb-3 text-sm font-extrabold tracking-[.13em] text-blue uppercase">{tag}</p><h1 className="max-w-4xl text-4xl leading-[1.04] font-extrabold tracking-[-.065em] sm:text-[60px]">{title}</h1>{children && <div className="mt-4 max-w-2xl text-base leading-7 text-muted">{children}</div>}</div></section>
}
export function Empty({title,children,action}: {title:string;children:ReactNode;action?:ReactNode}) {
  return <div className={`${panel} grid justify-items-start gap-2`}><span className="mb-1 grid size-11 place-items-center rounded-xl bg-[#edf1ff] text-blue"><Icon name="info"/></span><h2 className="text-xl font-extrabold">{title}</h2><p className="text-sm text-muted">{children}</p>{action && <div className="mt-2">{action}</div>}</div>
}
export function Select({label,value,onChange,options}: {label:string;value:string;onChange:(v:string)=>void;options:[string,string][]}) {
  return <label className="grid min-w-0 gap-1.5 text-sm font-bold">{label}<select className={field} data-selected={value!==''||undefined} value={value} onChange={e=>onChange(e.target.value)}>{options.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>
}
export type ActiveFilter = {id:string;label:string;remove:()=>void}
export function FilterChips({items,reset}: {items:ActiveFilter[];reset:()=>void}) {
  if(!items.length)return null
  return <div role="group" aria-label="Applied filters" className="flex min-w-0 flex-wrap items-center gap-2"><span className="text-sm font-bold text-muted">Applied:</span>{items.map(item=><button type="button" key={item.id} onClick={item.remove} aria-label={`Remove filter: ${item.label}`} className="inline-flex min-h-11 max-w-full items-center gap-2 rounded-full border border-[#d5dfff] bg-[#eff3ff] px-3 text-left text-sm font-bold text-blue hover:border-blue"><span className="min-w-0">{item.label}</span><Icon name="close" size={14}/></button>)}<button type="button" onClick={reset} className={textLink}>Clear filters</button></div>
}
export function FilterButton({count,onClick,className=''}: {count:number;onClick:()=>void;className?:string}) {
  return <button type="button" aria-haspopup="dialog" className={`${outline} min-h-12 ${count?'border-[#b4c4ff] text-blue':''} ${className}`} onClick={onClick}><Icon name="filter" size={17} className="text-blue"/> Filters{count>0&&<Badge>{count} active</Badge>}</button>
}
export function FilterCheck({label,checked,onChange}:{label:string;checked:boolean;onChange:(checked:boolean)=>void}) {
  return <label className={`flex min-h-11 items-center gap-2 rounded-lg border px-2.5 py-2 text-sm font-bold ${checked?'border-[#8099ee] bg-[#f1f4ff]':'border-line bg-white'}`}><input type="checkbox" className="size-5 shrink-0 accent-blue" checked={checked} onChange={e=>onChange(e.target.checked)}/>{label}</label>
}
function FilterDrawer({title,heading,children,footer,onClose}: {title:string;heading:ReactNode;children:ReactNode;footer:ReactNode;onClose:()=>void}) {
  const ref=useRef<HTMLDialogElement>(null), id=useId()
  useEffect(()=>{
    const dialog=ref.current, trigger=document.activeElement, root=document.documentElement, overflow=root.style.overflow
    if(!dialog)return
    root.style.overflow='hidden'
    if(!dialog.open)dialog.showModal()
    return ()=>{if(dialog.open)dialog.close();root.style.overflow=overflow;if(trigger instanceof HTMLElement&&trigger.isConnected)trigger.focus({preventScroll:true})}
  },[])
  return <dialog ref={ref} aria-label={title} onCancel={e=>{e.preventDefault();onClose()}} onClick={e=>{if(e.currentTarget===e.target)onClose()}} className="fixed inset-y-0 start-auto end-0 m-0 h-dvh max-h-none w-full max-w-[420px] border-0 bg-white p-0 text-ink shadow-2xl backdrop:bg-[#131a35]/60">
    <div className="flex h-full flex-col" aria-describedby={id}><div className="flex shrink-0 items-center justify-between gap-3 border-b border-line bg-[#f3f6ff] p-4">{heading}<button autoFocus type="button" aria-label="Close filters" onClick={onClose} className="grid size-11 shrink-0 place-items-center rounded-lg border border-line bg-white text-ink hover:border-blue"><Icon name="close" size={20}/></button></div><div className="min-h-0 flex-1 overflow-y-auto overscroll-contain"><p id={id} className="px-4 pt-4 text-sm text-muted">Changes apply as you make them.</p>{children}</div><div className="shrink-0 border-t border-line bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">{footer}</div></div>
  </dialog>
}
export function FilterPanel({title,count,reset,onClose,resultLabel,children,sticky=true}: {title:string;count:number;reset:()=>void;onClose?:()=>void;resultLabel?:string;children:ReactNode;sticky?:boolean}) {
  const id=useId()
  const heading=<div className="flex min-w-0 items-center gap-2.5"><span className="grid size-10 shrink-0 place-items-center rounded-xl border border-[#dce5ff] bg-white text-blue"><Icon name="filter" size={19}/></span><div><h2 id={id} className="text-base leading-tight font-extrabold">{title}</h2><p role="status" className="mt-1 text-sm text-muted">{count?`${count} active`:'No filters applied'}</p></div></div>
  const fields=<div className="grid min-w-0 gap-3 p-4 [&_select[data-selected]]:border-[#8099ee] [&_select[data-selected]]:bg-[#f1f4ff] [&_select]:text-sm">{children}</div>
  const clear=<button type="button" disabled={!count} className="inline-flex min-h-11 items-center rounded-lg px-2 text-sm font-extrabold text-blue hover:underline disabled:text-muted disabled:no-underline" onClick={reset}>Clear all</button>
  return onClose?<FilterDrawer title={title} heading={heading} onClose={onClose} footer={<div className="flex flex-wrap justify-between gap-2">{clear}<button type="button" className={primary} onClick={onClose}>{resultLabel||'Show results'} <Icon name="arrow" size={16}/></button></div>}>{fields}</FilterDrawer>:
    <aside aria-labelledby={id} className={`hidden min-w-0 flex-col rounded-2xl border border-line bg-white shadow-[0_8px_24px_-18px_#20306d70] lg:flex ${sticky?'sticky top-4 max-h-[calc(100dvh-2rem)]':''}`}><header className="shrink-0 rounded-t-2xl border-b border-line bg-[#f3f6ff] p-3">{heading}</header><div className="min-h-0 overflow-y-auto overscroll-contain">{fields}</div><div className="shrink-0 border-t border-line px-3 py-1">{clear}</div></aside>
}
const businessLogoArtwork: Record<string, ReactNode> = {
  kaaru:<><path d="M10 20h28l-3 17H13l-3-17Z"/><path d="M8 20h32l-4-9H12l-4 9Z"/><path d="M12 11v9m8-9v9m8-9v9m8-9v9M18 37v-9h12v9"/></>,
  loom:<><path d="M17 9h14l-2 30H19L17 9Z"/><path d="M15 14h18M14 20h20M14 26h20M15 32h18"/><path d="m18 10 12 28M30 10 18 38"/></>,
  mitti:<><path d="M17 21h14l-2 17H19l-2-17Z"/><path d="M15 20h18v4H15z"/><path d="M24 19c-1-8 3-12 9-14-1 7-3 11-9 14Zm0 0c-1-6-5-8-10-9 1 5 4 8 10 9Z"/></>,
  gul:<><path d="M24 11c0 6 3 9 9 9-6 0-9 3-9 9 0-6-3-9-9-9 6 0 9-3 9-9Z"/><path d="M24 29v10m-7 0h14"/><circle cx="24" cy="21" r="2"/></>,
  raasta:<><circle cx="24" cy="24" r="16"/><path d="m29 17-3 10-10 4 4-10 9-4Z"/><path d="M24 8v4m0 24v4M8 24h4m24 0h4"/></>,
  safar:<><circle cx="32" cy="15" r="6"/><path d="m7 36 11-15 7 9 5-6 11 12H7Z"/><path d="M11 39h26"/></>,
  nivesh:<><rect x="9" y="15" width="30" height="23" rx="4"/><path d="M14 15v-4h21v4m-26 8h30m-11 7h6"/><circle cx="29" cy="30" r="1"/></>,
  rupee:<><path d="M14 13h20M14 20h20m-18 0c0 7 4 10 12 10l-11 9"/><path d="M14 13c7 0 14 2 14 7"/></>,
  byte:<><rect x="12" y="10" width="24" height="19" rx="2"/><path d="M8 35h32l-3 4H11l-3-4Z"/><path d="M19 16h10m-10 5h6"/></>,
  cloud:<><path d="M15 31h19a7 7 0 0 0 0-14 11 11 0 0 0-21-2 8 8 0 0 0 2 16Z"/><path d="M15 31v8h22v-8m-17 0v-5h12v5"/></>,
  aangan:<><path d="m8 23 16-14 16 14"/><path d="M13 21v18h22V21m-14 18V28h8v11"/><path d="M18 22h3m6 0h3"/></>,
  ghar:<><path d="m9 23 15-13 15 13"/><path d="M14 21v18h20V21"/><path d="m35 11 1-4m3 7 4-1m-7 7 3 2"/></>,
  neem:<><path d="M24 39V19"/><path d="M24 25C10 25 8 16 10 9c10 0 15 5 14 16Zm0-6c0-11 7-15 15-14 1 8-3 14-15 14Z"/><path d="M18 18 24 24m8-8-8 8"/></>,
  saans:<><path d="M8 17h7c6 0 6 14 12 14h13"/><path d="M8 24h5c6 0 6 10 12 10h15"/><path d="M8 31h4c5 0 5 6 10 6h18"/></>,
}
export function Logo({ b, large=false }: {b:Business;large?:boolean}) {
  return <span role="img" aria-label={`Illustrative logo for ${b.name}`} className={`grid shrink-0 place-items-center rounded-xl p-2 ${large?'size-16 sm:size-[76px]':'size-12'} ${b.tint}`}><svg aria-hidden="true" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="size-full">{businessLogoArtwork[b.id]||<><circle cx="24" cy="24" r="16"/><text x="24" y="29" fill="currentColor" stroke="none" textAnchor="middle" fontSize="12" fontWeight="700">{b.mark}</text></>}</svg></span>
}
const ratingTones = {
  none:{fill:'bg-[#647087]',ink:'text-muted',surface:'bg-[#eef0f5]',onFill:'text-white'},
  low:{fill:'bg-[#b6263b]',ink:'text-[#9b2233]',surface:'bg-[#fce7eb]',onFill:'text-white'},
  middle:{fill:'bg-sun',ink:'text-sun-ink',surface:'bg-sun-soft',onFill:'text-sun-ink'},
  high:{fill:'bg-[#167344]',ink:'text-[#11603a]',surface:'bg-[#e2f4ea]',onFill:'text-white'},
}
export function ratingTone(rating:number|null) {
  const value=Number(rating?.toFixed(1)??0)
  return ratingTones[value>=4?'high':value>=3?'middle':value>0?'low':'none']
}
export function Stars({ rating, size=18 }: {rating:number;size?:number}) {
  const tone=ratingTone(rating)
  const score=Number(rating.toFixed(1))
  return <span className="inline-flex shrink-0 gap-[3px]" role="img" aria-label={score>0?`${score} out of 5 stars`:'Not rated'}>{[1,2,3,4,5].map(i=><span key={i} className="relative grid place-items-center overflow-hidden rounded-[4px] bg-[#e9edf4] text-[#606d83]" style={{width:size,height:size}}><Star size={size-5}/><span className={`absolute inset-y-0 start-0 overflow-hidden ${tone.fill} ${tone.onFill}`} style={{width:`${Math.max(0,Math.min(1,score-i+1))*100}%`}}><span className="grid h-full place-items-center" style={{width:size}}><Star size={size-5}/></span></span></span>)}</span>
}
export function BusinessCard({b,s}: {b:Business;s:Store}) {
  const m=stats(forBusiness(s,b.id))
  return <article className="rounded-xl border border-line bg-white p-4 hover:border-[#b3bff5] sm:p-5"><div className="flex items-start gap-3"><a href={businessLink(b.id)} className="flex min-w-0 flex-1 items-start gap-3 rounded-lg"><Logo b={b}/><div className="min-w-0"><h3 className="text-lg font-extrabold tracking-tight">{b.name}</h3><p className="text-sm text-muted">{b.city} · {getCategory(b.category)?.name}</p></div></a><button type="button" aria-label={`${s.saved.includes(b.id)?'Unsave':'Save'} ${b.name}`} aria-pressed={s.saved.includes(b.id)} onClick={()=>s.save(b.id)} className="grid size-11 shrink-0 place-items-center rounded-lg text-muted hover:bg-[#edf1ff] aria-pressed:bg-[#edf1ff] aria-pressed:text-blue"><Icon name="save" size={18}/></button></div><div className="mt-4 flex flex-wrap items-center gap-2"><Stars rating={m.rating||0}/><strong className="text-sm">{ratingText(m.rating)}</strong><span className="text-sm text-muted">· {m.count} reviews</span></div><div className="mt-3 flex flex-wrap gap-1.5">{b.verified && <Badge icon="shield">Identity verified</Badge>}{m.evidence>0 && <Badge tone="green">{m.evidence}/{m.count} verified purchases</Badge>}</div><div className="mt-3 flex flex-wrap items-center justify-between gap-1 border-t border-line pt-1"><a href={businessLink(b.id)} className={textLink}>View profile <Icon name="arrow" size={15}/></a><button type="button" className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-sm font-bold text-muted hover:text-blue aria-pressed:bg-[#edf1ff] aria-pressed:text-blue" aria-pressed={s.compared.includes(b.id)} onClick={()=>s.compare(b.id)}><Icon name="compare" size={16}/>{s.compared.includes(b.id)?'Selected':'Compare'}</button></div></article>
}
export function ReviewCard({r,s,showBusiness=false,detail=false}: {r:Review;s:Store;showBusiness?:boolean;detail?:boolean}) {
  const b=businesses.find(x=>x.id===r.business)
  return <article className={panel}><div className="flex flex-wrap items-center gap-3"><span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-[#e9e5ff] text-sm font-extrabold text-[#503494]">{r.name.split(/\s+/).slice(0,2).map(x=>x[0]).join('')}</span><div><h3 className="text-sm font-extrabold">{r.name}</h3><p className="text-sm text-muted">{presentDate(r.posted)}</p></div>{r.evidence && <span className="sm:ml-auto"><Badge tone={r.evidence==='verified'?'green':'neutral'} icon={r.evidence==='verified'?'check':'file'}>{r.evidence==='verified'?'Verified purchase':'Evidence not verified'}</Badge></span>}</div><div className="mt-4 flex flex-wrap items-center gap-2"><Stars rating={r.rating}/>{r.update && <Badge tone="neutral" icon="clock">Living Review</Badge>}</div>{detail ? <h2 className="mt-2 text-xl font-extrabold">{r.title}</h2> : <h3 className="mt-2 text-lg font-extrabold"><a href={`#/review/${r.id}`} className="hover:text-blue hover:underline">{r.title}</a></h3>}<p className="mt-1 text-sm leading-6 text-muted">{r.body}</p>{detail && <p className="mt-3 text-sm font-semibold">Experience date: {presentDate(r.date)}</p>}{detail && r.media?.length ? <div className="mt-4 grid gap-3 sm:grid-cols-2">{r.media.map(m=><MediaTile key={m.url} m={m}/>)}</div>:null}<div className="mt-3 flex flex-wrap items-center justify-between gap-1">{showBusiness && b && <a href={businessLink(b.id)} className={textLink}>{b.name}<Icon name="arrow" size={15}/></a>}{!detail && r.response && <Badge tone="neutral" icon="chat">Business responded</Badge>}<button type="button" aria-pressed={s.votes.includes(r.id)} onClick={()=>s.vote(r.id)} className="ml-auto min-h-11 rounded-lg px-3 text-sm font-bold text-muted hover:text-blue aria-pressed:bg-[#edf1ff] aria-pressed:text-blue">{s.votes.includes(r.id)?'Helpful · 1':'Helpful'}</button></div></article>
}
export function MediaTile({m}: {m:Media}) {
  const [failed,setFailed]=useState(false)
  return <figure className="overflow-hidden rounded-xl border border-line bg-[#f5f6fb]">{failed ? <p className="grid aspect-video place-items-center p-4 text-sm text-muted">This attachment couldn’t be displayed.</p> : m.kind==='image'? <img src={m.url} alt={m.name} onError={()=>setFailed(true)} className="aspect-video w-full object-cover"/> : <video controls preload="metadata" aria-label={m.name} src={m.url} onError={()=>setFailed(true)} className="aspect-video w-full bg-ink"/>}<figcaption className="p-3 text-sm text-muted">{m.name}</figcaption></figure>
}
export function Search({s,initial='',autoFocus=false,palette=false,onNavigate}: {s:Store;initial?:string;autoFocus?:boolean;palette?:boolean;onNavigate?:()=>void}) {
  const [q,setQ]=useState(initial), [open,setOpen]=useState(false), [active,setActive]=useState(-1)
  const id=useId(), ref=useRef<HTMLInputElement>(null)
  useEffect(()=>{
    if(!autoFocus)return
    const frame=requestAnimationFrame(()=>ref.current?.focus())
    return ()=>cancelAnimationFrame(frame)
  },[autoFocus])
  const trimmed=q.trim()
  const choices=trimmed ? [...businesses.filter(b=>matches(b,trimmed)).slice(0,3).map(b=>({label:b.name,detail:'Business',href:businessLink(b.id),icon:'home'})), ...(s.suggest?.(trimmed)||[]), ...categories.filter(c=>[c.name,...c.subs].some(n=>n.toLowerCase().includes(trimmed.toLowerCase()))).slice(0,2).map(c=>({label:c.name,detail:'Category',href:categoryLink(c.id),icon:c.icon})), {label:`Search for “${trimmed}”`,detail:'See results',href:searchLink(trimmed),icon:'search'}] : palette ? [] : s.recent.map(t=>({label:t,detail:'Recent search',href:searchLink(t),icon:'clock'}))
  const shown=open && choices.length>0
  function go(href:string,term=trimmed) {
    if(term)s.remember(term)
    setOpen(false)
    const same=window.location.hash===href
    window.location.hash=href
    onNavigate?.()
    if(palette&&same)requestAnimationFrame(()=>document.getElementById('main')?.focus())
  }
  function move(next:number) {
    setActive(next)
    requestAnimationFrame(()=>document.getElementById(`${id}-${next}`)?.scrollIntoView({block:'nearest'}))
  }
  return <form role="search" aria-label={palette?'Header search':undefined} className="relative" onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget)){setOpen(false);setActive(-1)}}} onSubmit={e=>{e.preventDefault();go(shown&&active>=0?choices[active]?.href||searchLink(trimmed):searchLink(trimmed))}}>
    <div className="flex min-h-14 items-center gap-1.5 rounded-xl border border-[#d8dfef] bg-white p-1.5 pl-3 text-muted shadow-[0_6px_24px_#1f2d6c0a] sm:gap-2"><Icon name="search" size={20}/><input ref={ref} role="combobox" aria-label="Search businesses, products, services, or websites" aria-autocomplete="list" aria-expanded={shown} aria-controls={shown?id:undefined} aria-activedescendant={shown&&active>=0?`${id}-${active}`:undefined} autoComplete="off" value={q} onFocus={()=>setOpen(true)} onChange={e=>{setQ(e.target.value);setOpen(true);setActive(-1)}} onKeyDown={e=>{if(e.nativeEvent.isComposing)return;if(e.key==='Escape'&&shown&&!palette){e.stopPropagation();setOpen(false);setActive(-1)}if(choices.length&&['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();setOpen(true);move(e.key==='ArrowDown'?(active+1)%choices.length:active<=0?choices.length-1:active-1)}}} className="min-h-11 min-w-0 flex-1 rounded-sm px-1 text-sm text-ink placeholder:text-muted sm:text-base" placeholder="Business, product, or service"/>
      {palette&&q&&<button type="button" aria-label="Clear search input" className="grid size-11 shrink-0 place-items-center rounded-lg text-muted hover:bg-[#edf1ff] hover:text-blue" onClick={()=>{setQ('');setActive(-1);ref.current?.focus()}}><Icon name="close" size={16}/></button>}
      <button className={`${primary} shrink-0 ${palette?'max-sm:w-11 max-sm:px-0':''}`}>{palette?<><span className="sr-only sm:not-sr-only">Search</span><Icon name="arrow" size={17}/></>:<>Search<Icon name="arrow" size={17} className="hidden sm:block"/></>}</button>
    </div>
    {shown && <div id={id} role="listbox" aria-label="Search suggestions" className={`mt-2 w-full rounded-xl border border-line bg-white p-1.5 ${palette?'max-h-[45dvh] overflow-y-auto':'absolute top-full z-40 shadow-xl'}`}>{choices.map((x,i)=><div key={x.href} id={`${id}-${i}`} role="option" aria-selected={active===i} onMouseDown={e=>e.preventDefault()} onClick={()=>go(x.href)} className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm ${active===i?'bg-[#edf1ff]':'hover:bg-[#f6f7fd]'}`}><Icon name={x.icon} size={17} className="text-blue"/><span className="min-w-0 flex-1"><strong>{x.label}</strong>{palette&&<span className="block text-sm text-muted">{x.detail}</span>}</span>{palette?<Icon name="arrow" size={15} className="text-blue"/>:<span className="text-right text-muted">{x.detail}</span>}</div>)}</div>}
    {palette&&trimmed&&choices.length===1&&<p className="mt-3 text-sm text-muted" role="status">No quick matches. Try another term or open all search results.</p>}
    {palette&&!trimmed&&<div className="mt-4 grid gap-4"><p className="text-sm text-muted">Try a business name, product model, service, or website.</p>
      {s.recent.length>0&&<section className="border-b border-line pb-2"><div className="flex items-center justify-between gap-2"><h3 className="text-sm font-extrabold">Recent searches</h3><button type="button" className={textLink} onClick={()=>{s.clearRecent();ref.current?.focus()}}>Clear history</button></div>{s.recent.map(term=><button type="button" key={term} className="flex min-h-11 w-full items-center gap-2 rounded-lg px-2 text-left text-sm font-bold hover:bg-[#f2f5ff]" onClick={()=>go(searchLink(term),term)}><Icon name="clock" size={16} className="text-muted"/><span className="min-w-0 flex-1">{term}</span><Icon name="arrow" size={15} className="text-blue"/></button>)}</section>}
      <section><h3 className="mb-2 text-sm font-extrabold">Browse categories</h3><div className="flex flex-wrap gap-2">{categories.slice(0,4).map(c=><button key={c.id} type="button" className={outline} onClick={()=>go(categoryLink(c.id))}><Icon name={c.icon} size={16} className="text-blue"/>{c.name}</button>)}</div></section>
      <div className="flex flex-wrap gap-x-5 rounded-xl bg-[#f2f5ff] px-3"><button type="button" className={textLink} onClick={()=>go('#/discover')}>Browse businesses <Icon name="arrow" size={15}/></button><button type="button" className={textLink} onClick={()=>go('#/checker')}>Check a website <Icon name="arrow" size={15}/></button></div>
    </div>}
  </form>
}

export function Modal({title,children,onClose}: {title:string;children:ReactNode;onClose:()=>void}) {
  const ref=useRef<HTMLDialogElement>(null), id=useId()
  useEffect(()=>{const el=ref.current; if(el && !el.open)el.showModal(); return ()=>{if(el?.open)el.close()}},[])
  return <dialog ref={ref} aria-labelledby={id} onCancel={e=>{e.preventDefault();onClose()}} onClick={e=>{if(e.target===e.currentTarget)onClose()}} className="fixed inset-0 m-auto max-h-[90dvh] w-[92vw] max-w-[610px] overflow-auto rounded-2xl border border-line bg-white p-0 text-ink shadow-2xl backdrop:bg-[#131a35]/60"><div className="p-5 sm:p-7"><div className="mb-4 flex items-center justify-between gap-3"><h2 id={id} className="text-2xl font-extrabold">{title}</h2><button onClick={onClose} aria-label="Close dialog" className={`${outline} size-11 px-0`}><Icon name="close"/></button></div>{children}</div></dialog>
}
