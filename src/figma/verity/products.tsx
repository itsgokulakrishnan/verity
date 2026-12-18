import { useRef, useState } from 'react'
import { Badge, Empty, FilterButton, FilterChips, FilterPanel, Icon, outline, primary, Select, shell, Star, textLink } from './ui'

export const kinds = [
  { name:'Smartphones', category:'Electronics', icon:'screen', tint:'#dfe7ff' },
  { name:'Earbuds', category:'Electronics', icon:'chat', tint:'#e5def7' },
  { name:'Air fryers', category:'Home & Kitchen', icon:'home', tint:'#f5e3d3' },
  { name:'Robot vacuums', category:'Home & Kitchen', icon:'grid', tint:'#dcece8' },
] as const
type Kind = typeof kinds[number]['name']
type Row = [Kind,string,string,string,number,number,number,number,number,number,string,string,string]
const rows:Row[] = [
  ['Smartphones','Astra Mobile','Astra One X5','AX5-128',18999,4.5,486,361,68,2,'Bright outdoor display','Low-light photos lose detail','#555d8e'],
  ['Earbuds','Svara Audio','Svara Air Buds Pro','SV-210',3499,4.4,342,250,44,1,'Clear calls indoors','Wind noise on calls','#454e65'],
  ['Air fryers','Tava Home','Crisp 4.5L Air Fryer','TV-AF45',6299,4.6,276,205,52,4,'Even cooking for small batches','Basket coating needs gentle cleaning','#65514b'],
  ['Smartphones','Kite Digital','Kite Nova 5G','KN5-256',22999,4.3,391,302,54,5,'Battery lasts through a workday','Preinstalled apps','#3b7773'],
  ['Robot vacuums','Nivara Living','Sweep S2','NV-S2',17999,4.2,211,134,29,6,'Picks up everyday dust on tile','May miss corners','#647780'],
  ['Earbuds','Neel Sound','Neel Loop ANC','NL-310',4999,4.6,288,205,33,3,'Comfortable on long commutes','Touch controls are sensitive','#657baa'],
  ['Air fryers','Nivara Living','QuickCrisp 5L','NV-QC5',7499,4.4,183,126,38,9,'Roomy basket for family snacks','Takes up counter space','#344854'],
  ['Smartphones','Astra Mobile','Astra Lite 5G','AL5-128',12999,4.1,152,98,16,7,'Good value for everyday use','Slower with several apps open','#696e9c'],
  ['Earbuds','Svara Audio','Svara Pocket Buds','SV-101',1899,4.1,124,63,14,12,'Small case fits in a pocket','Limited noise isolation','#716084'],
  ['Robot vacuums','Tava Home','FloorMate R3','TV-R3',21999,4.5,123,99,18,10,'Maps multiple rooms reliably','Needs clear floor space','#3e514e'],
  ['Air fryers','Tava Home','Crisp Mini 3L','TV-AF30',4299,4.2,91,59,12,11,'Fits a small kitchen','Too small for larger batches','#975f54'],
  ['Smartphones','Kite Digital','Kite Nova Max','KNM-256',28999,4.6,203,157,30,8,'Smooth scrolling and multitasking','Feels heavy one-handed','#695777'],
  ['Earbuds','Neel Sound','Neel Everyday','NE-100',1299,4.0,39,0,3,15,'Simple pairing','Case battery wears down faster','#77746e'],
  ['Robot vacuums','Nivara Living','Sweep Mini','NV-S1',11999,4.0,57,23,5,14,'Easy to set up','Struggles with raised thresholds','#525976'],
]
export const products=rows.map(([kind,brand,name,model,price,rating,count,verified,longTerm,days,strength,concern,color])=>({kind,brand,name,model,price,rating,count,verified,longTerm,days,strength,concern,color,...{category:kinds.find(k=>k.name===kind)!.category,tint:kinds.find(k=>k.name===kind)!.tint}}))
export type Product=typeof products[number]
type ProductReview={business:string;rating:number;duration?:string;posted:number}
export function productMetrics(p:Product,reviews:ProductReview[]) {
  const added=reviews.filter(r=>r.business===p.model), count=p.count+added.length
  return {count,rating:(p.rating*p.count+added.reduce((sum,r)=>sum+r.rating,0))/count,longTerm:p.longTerm+added.filter(r=>r.duration==='6–12 months'||r.duration==='Over a year').length,days:Math.min(p.days,...added.map(r=>(Date.now()-r.posted)/86400000))}
}
const money=(value:number)=>`₹${value.toLocaleString('en-IN')}`
const number=(value:number)=>value.toLocaleString('en-IN')
const categories=['Electronics','Home & Kitchen']

export function ProductArt({p}: {p:Product}) {
  return <svg role="img" aria-label={`Illustration of ${p.name}`} viewBox="0 0 340 186" preserveAspectRatio="xMidYMid slice" className="block h-full w-full" fill="none">
    <defs><linearGradient id={`art-${p.model}`} x2="1" y2="1" gradientUnits="objectBoundingBox"><stop stopColor="#fff"/><stop offset="1" stopColor={p.tint}/></linearGradient></defs>
    <rect width="340" height="186" fill={`url(#art-${p.model})`}/><circle cx="170" cy="91" r="66" stroke="white" strokeWidth="1.5"/><circle cx="170" cy="91" r="81" stroke="white" strokeDasharray="3 7"/><ellipse cx="170" cy="155" rx="72" ry="8" fill={p.color} opacity=".15"/>
    {p.kind==='Smartphones'&&<><g transform="rotate(-13 152 88)"><rect x="112" y="23" width="73" height="131" rx="13" fill={p.color} stroke="#20283e" strokeWidth="2"/><rect x="119" y="30" width="28" height="32" rx="7" fill="#252b40"/><circle cx="127" cy="39" r="4.5" fill="#9baecc"/><circle cx="138" cy="51" r="4.5" fill="#9baecc"/></g><g transform="rotate(12 191 91)"><rect x="155" y="23" width="74" height="133" rx="13" fill="#242b43"/><rect x="160" y="28" width="64" height="123" rx="9" fill={p.color}/><path d="M160 110q40 0 64-49v47q-24 40-64 37Z" fill="#cddaff"/><path d="M160 91q41-3 64-58v29q-28 48-64 48Z" fill="#fff" opacity=".4"/><circle cx="192" cy="35" r="2.5" fill="#242b43"/></g></>}
    {p.kind==='Earbuds'&&<><rect x="108" y="72" width="123" height="80" rx="27" fill={p.color} stroke="#293247" strokeWidth="2"/><path d="M109 107h121" stroke="#edf0ff" opacity=".7"/><rect x="163" y="124" width="14" height="3" rx="1.5" fill="#e7f1ff"/><g fill="white" stroke="#47516a" strokeWidth="2"><path d="M134 58a15 15 0 1 1 18-18v31a6 6 0 0 1-12 0V56Z"/><path d="M205 58a15 15 0 1 0-18-18v31a6 6 0 0 0 12 0V56Z"/></g><path d="M128 43h9m66 0h9" stroke="#40495c" strokeWidth="3" strokeLinecap="round"/></>}
    {p.kind==='Air fryers'&&<><rect x="113" y="21" width="116" height="129" rx="25" fill={p.color} stroke="#28293b" strokeWidth="2"/><path d="M114 76h114v51q0 24-23 24h-66q-25 0-25-24Z" fill="#303343"/><rect x="130" y="34" width="82" height="30" rx="8" fill="#242833"/><circle cx="171" cy="49" r="8" stroke="#e4ecff" strokeWidth="1.6"/><rect x="159" y="82" width="23" height="52" rx="7" fill={p.color} stroke="#8890a1"/><path d="M127 28h83" stroke="white" opacity=".45"/></>}
    {p.kind==='Robot vacuums'&&<><path d="M105 108c0 22 29 39 65 39s65-17 65-39v-10H105Z" fill="#2e3446"/><ellipse cx="170" cy="97" rx="65" ry="39" fill={p.color} stroke="#2e3446" strokeWidth="2"/><ellipse cx="170" cy="96" rx="53" ry="29" stroke="#f4f6ff" opacity=".65"/><ellipse cx="177" cy="83" rx="15" ry="10" fill="#354052"/><ellipse cx="177" cy="80" rx="15" ry="8" fill="#aebbd3"/><path d="M151 120h18" stroke="white" strokeWidth="2" strokeLinecap="round"/></>}
  </svg>
}

function ProductCard({p,saved,selected,save,compare,view}: {p:Product;saved:boolean;selected:boolean;save:()=>void;compare:()=>void;view:()=>void}) {
  return <article className={`flex min-w-0 flex-col overflow-hidden rounded-2xl border bg-white shadow-[0_3px_12px_#15295b08] ${selected?'border-blue ring-1 ring-blue':'border-line hover:border-[#aab9f1]'}`}>
    <div className="relative aspect-[2/1] overflow-hidden border-b border-line"><ProductArt p={p}/><span className="absolute top-3 left-3"><Badge tone="neutral">{p.kind}</Badge></span><button type="button" aria-label={`${saved?'Unsave':'Save'} ${p.name}`} aria-pressed={saved} onClick={save} className="absolute top-2 right-2 grid size-11 place-items-center rounded-xl border border-line bg-white text-ink hover:border-blue aria-pressed:bg-[#edf1ff] aria-pressed:text-blue"><Icon name="save" size={18}/></button></div>
    <div className="flex flex-1 flex-col p-4"><p className="text-sm font-extrabold text-blue">{p.brand}</p><h3 className="text-xl font-extrabold tracking-tight">{p.name}</h3><p className="text-sm text-muted">Model {p.model}</p>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2"><div><strong className="text-lg">{money(p.price)}</strong><p className="text-sm text-muted">Indicative price</p></div><span className="inline-flex items-center gap-1.5 text-sm font-bold"><span className="text-blue"><Star size={15}/></span>{p.rating.toFixed(1)} <span className="font-normal text-muted">({number(p.count)} reviews)</span></span></div>
      <div className="mt-3 flex flex-wrap gap-1.5">{p.verified>0&&<Badge icon="shield" tone="green">{number(p.verified)} verified purchases</Badge>}<Badge icon="clock" tone="neutral">{p.longTerm} reviews after 6+ months</Badge></div>
      <div className="mt-4 grid gap-2 rounded-lg bg-[#f6f7fc] p-3 text-sm text-muted"><p className="flex gap-2"><Icon name="check" size={16} className="mt-0.5 text-[#226247]"/><span><strong className="text-ink">Strength:</strong> {p.strength}</span></p><p className="flex gap-2"><Icon name="info" size={16} className="mt-0.5 text-[#9a7b00]"/><span><strong className="text-ink">Concern:</strong> {p.concern}</span></p></div>
      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-4"><button type="button" className={`${outline} aria-pressed:border-blue aria-pressed:bg-[#edf1ff] aria-pressed:text-blue`} aria-label={`${selected?'Remove':'Compare'} ${p.name}`} aria-pressed={selected} onClick={compare}><Icon name={selected?'check':'compare'} size={16}/>{selected?'Selected':'Compare'}</button><button type="button" className={textLink} aria-label={`View ${p.name}`} onClick={view}>View product <Icon name="arrow" size={15}/></button></div>
    </div>
  </article>
}

const initial={category:'',kind:'',brand:'',price:'',rating:'',count:'',verified:''}
const collections=[['popular','Popular'],['rating','Highly rated'],['recent','Recently reviewed'],['saved','Saved products']]
const sorting:[string,string][]=[['','Collection default'],['popular','Most reviewed'],['rating','Highest rated'],['recent','Recently reviewed'],['low','Price: low to high'],['high','Price: high to low']]
const choices=(items:string[], label:string):[string,string][]=>[['',label],...items.map(x=>[x,x] as [string,string])]
const pageSize=6
const filterOptions:[keyof typeof initial,string,[string,string][]][] = [
  ['price','Indicative price',[['','Any price'],['0-5000','Under ₹5,000'],['5000-15000','₹5,000–₹14,999'],['15000-100000','₹15,000 and above']]],
  ['rating','Customer rating',[['','Any rating'],['4','4.0 stars and above'],['4.5','4.5 stars and above']]],
  ['count','Review count',[['','Any count'],['100','100+ reviews'],['250','250+ reviews']]],
  ['verified','Verified purchases',[['','Any coverage'],['any','At least one verified purchase'],['half','50% verified purchases or more']]],
]

export default function Products({saved,onSave,initialQuery='',initialKind='',reviews,comparisonIds,onCompare}: {saved:string[];onSave:(id:string)=>void;initialQuery?:string;initialKind?:string;reviews:ProductReview[];comparisonIds:string[];onCompare:(ids:string[])=>void}) {
  const [input,setInput]=useState(initialQuery),[query,setQuery]=useState(initialQuery),[f,setFilters]=useState({...initial,kind:initialKind}),[collection,setCollection]=useState('popular'),[sort,setSort]=useState(''),[page,setPage]=useState(1)
  const compared=comparisonIds.flatMap(id=>products.filter(p=>p.model===id)),setCompared=(items:Product[])=>onCompare(items.map(x=>x.model))
  const [notice,setNotice]=useState('')
  const [filtersOpen,setFiltersOpen]=useState(false)
  const resultTitle=useRef<HTMLHeadingElement>(null)
  const update=(key:keyof typeof initial,value:string)=>{setFilters(x=>({...x,[key]:value,...(key==='category'?{kind:''}:{})}));setPage(1)}
  const reset=()=>{setFilters(initial);setInput('');setQuery('');setPage(1);setSort('')}
  const changePage=(n:number)=>{setPage(n);resultTitle.current?.focus()}
  const list=products.map(p=>({...p,...productMetrics(p,reviews)})).filter(p=>{
    const words=query.toLowerCase().split(/\s+/)
    const [lo,hi]=f.price.split('-').map(Number)
    return words.every(w=>`${p.name} ${p.brand} ${p.model} ${p.kind} ${p.category}`.toLowerCase().includes(w)) &&
      (!f.category||p.category===f.category)&&(!f.kind||p.kind===f.kind)&&(!f.brand||p.brand===f.brand)&&
      (!f.price||(p.price>=lo&&p.price<hi))&&p.rating>=Number(f.rating)&&p.count>=Number(f.count)&&
      (!f.verified||(f.verified==='any'?p.verified>0:p.verified/p.count>=.5))&&(collection!=='saved'||saved.includes(p.model))
  })
  const order=sort||(collection==='saved'?'popular':collection)
  list.sort((a,b)=>order==='rating'?b.rating-a.rating||b.count-a.count:order==='recent'?a.days-b.days:order==='low'?a.price-b.price:order==='high'?b.price-a.price:b.count-a.count)
  const pages=Math.max(1,Math.ceil(list.length/pageSize)), current=Math.min(page,pages), offset=(current-1)*pageSize
  const activeFilters=Object.values(f).filter(Boolean).length
  const filters:[keyof typeof initial,string,[string,string][]][]=[
    ['category','Category',choices(categories,'All categories')],
    ['kind','Subcategory',choices(kinds.filter(k=>!f.category||k.category===f.category).map(k=>k.name),'All subcategories')],
    ['brand','Brand',choices([...new Set(products.map(p=>p.brand))].sort(),'All brands')],
    ...filterOptions,
  ]
  const clearFilters=()=>{setFilters(initial);setPage(1)}
  const filterFields=filters.map(([key,label,options])=><Select key={key} label={label} value={f[key]} onChange={v=>update(key,v)} options={options}/>)
  const applied=filters.filter(([key])=>f[key]).map(([key,,options])=>({id:key,label:options.find(([value])=>value===f[key])?.[1]||f[key],remove:()=>update(key,'')}))
  function toggleCompare(p:Product) {
    if(compared.some(x=>x.model===p.model)){setCompared(compared.filter(x=>x.model!==p.model));setNotice('');return}
    if(compared.length>=4){setNotice('You can compare up to four products. Remove one to add another.');return}
    if(compared.length&&compared[0].kind!==p.kind){setNotice(`Compare products in the same subcategory. Your selection contains ${compared[0].kind.toLowerCase()}.`);return}
    setCompared([...compared,p]);setNotice('')
  }
  return <>
    <section className="border-b border-[#e9e5db] bg-cream"><div className={`${shell} grid items-center gap-6 py-8 sm:py-11 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]`}>
      <div><Badge icon="search">Product research</Badge><h1 className="mt-3 text-4xl leading-[1.02] font-extrabold tracking-[-.065em] sm:text-[64px]">Discover <span className="text-blue">products.</span></h1><p className="mt-3 max-w-lg text-base leading-7 text-muted">See how products hold up in everyday use. Compare models and find out what owners liked, what went wrong, and what they’d watch for.</p>
      <form role="search" aria-label="Search products" className="mt-5 flex max-w-[640px] items-center gap-2 rounded-xl border border-[#d8dfef] bg-white p-1.5 pl-3 shadow-[0_6px_24px_#1f2d6c0a] sm:pl-4" onSubmit={e=>{e.preventDefault();setQuery(input.trim());setPage(1)}}>
        <Icon name="search" size={20} className="text-blue"/><input aria-label="Product name, brand or model" className="min-h-11 min-w-0 flex-1 rounded-sm text-base placeholder:text-muted" value={input} onChange={e=>setInput(e.target.value)} placeholder="Product name, brand or model"/>{input&&<button type="button" aria-label="Clear product search" onClick={()=>{setInput('');setQuery('');setPage(1)}} className="grid size-11 shrink-0 place-items-center rounded-lg hover:bg-[#edf1ff]"><Icon name="close" size={17}/></button>}<button className={primary}>Search</button>
      </form><p className="mt-3 flex items-center gap-2 text-sm font-bold text-muted"><Icon name="shield" size={17} className="text-blue"/> Customer experiences, not a storefront</p></div>
      <div className="relative isolate hidden overflow-hidden rounded-2xl border border-[#dce4fb] bg-[#eaf0ff] p-5 lg:block"><svg aria-hidden="true" className="pointer-events-none absolute -top-14 -right-12 -z-10 w-[280px]" viewBox="0 0 250 200" fill="none"><circle cx="155" cy="90" r="85" stroke="#b9c9f7"/><circle cx="155" cy="90" r="70" stroke="#b9c9f7" strokeDasharray="3 5"/><ellipse cx="145" cy="95" rx="113" ry="42" transform="rotate(-30 145 95)" stroke="#c5d2f8"/></svg><p className="text-xs font-extrabold tracking-[.13em] text-blue uppercase">Reading a product review</p><h2 className="mt-2 text-2xl font-extrabold tracking-tight">Look beyond the rating</h2><div className="mt-3 grid gap-2">{[['shield','Verified purchases','Shows when a review is linked to a purchase.'],['clock','Long-term use','Look for reviews written after 6+ months.']].map(([icon,label,copy])=><div key={label} className="flex items-center gap-3 rounded-xl border border-[#dce4fb] bg-white p-3"><span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#edf1ff] text-blue"><Icon name={icon} size={18}/></span><div><h3 className="text-sm font-extrabold">{label}</h3><p className="text-sm text-muted">{copy}</p></div></div>)}</div></div>
    </div></section>
    <div className={`${shell} py-7 sm:py-9`}>
      <div className="mb-6"><h2 className="mb-2 text-base font-extrabold">Explore by product type</h2><nav aria-label="Product subcategories" className="grid grid-cols-2 gap-2 sm:grid-cols-4">{kinds.map(k=><button key={k.name} type="button" aria-pressed={f.kind===k.name} onClick={()=>{setFilters({...f,category:f.kind===k.name?'':k.category,kind:f.kind===k.name?'':k.name});setPage(1)}} className="flex min-h-16 items-center gap-2 rounded-xl border border-line bg-white px-2.5 text-left text-sm font-extrabold hover:border-blue aria-pressed:border-blue aria-pressed:bg-[#eff3ff] sm:px-3"><span className="grid size-8 shrink-0 place-items-center rounded-lg text-ink" style={{background:k.tint}}><Icon name={k.icon} size={17}/></span><span className="min-w-0">{k.name}<span className="block font-medium text-muted">{products.filter(p=>p.kind===k.name).length} products</span></span></button>)}</nav></div>
      <div className="grid items-start gap-5 lg:grid-cols-[230px_minmax(0,1fr)]">
        <FilterPanel title="Filter products" count={activeFilters} reset={clearFilters}>{filterFields}</FilterPanel>
        <section className="min-w-0" aria-labelledby="product-results">
          <div className="flex flex-wrap gap-2" aria-label="Product collections">{collections.map(([value,label])=><button type="button" className={`${outline} aria-pressed:border-blue aria-pressed:bg-blue aria-pressed:text-white`} key={value} aria-pressed={collection===value} onClick={()=>{setCollection(value);setSort('');setPage(1)}}>{label}{value==='saved'&&saved.length>0?` (${saved.length})`:''}</button>)}</div>
          <div className="my-4 flex flex-wrap items-end justify-between gap-3"><div><h2 ref={resultTitle} tabIndex={-1} id="product-results" className="scroll-mt-4 text-2xl font-extrabold tracking-tight">Product results</h2><p role="status" className="mt-1 text-sm text-muted">{list.length?`${offset+1}–${Math.min(offset+pageSize,list.length)} of `:''}{list.length} {list.length===1?'product':'products'}{query?` for “${query}”`:''}</p></div><div className="flex flex-wrap items-end gap-2"><FilterButton count={activeFilters} onClick={()=>setFiltersOpen(true)} className="lg:hidden"/><Select label="Sort by" value={sort} onChange={v=>{setSort(v);setPage(1)}} options={sorting}/></div></div>
          {activeFilters>0&&<div className="mb-4"><FilterChips items={applied} reset={clearFilters}/></div>}
          {compared.length>0&&<div className="sticky top-2 z-10 mb-4 rounded-xl border border-[#cdd8fa] bg-[#edf1ff] p-3"><div className="flex flex-wrap items-center justify-between gap-2"><p role="status" className="text-sm font-extrabold">{compared.length} of 4 selected · {compared[0].kind}</p><div className="flex flex-wrap gap-2"><button className={textLink} onClick={()=>{setCompared([]);setNotice('')}}>Clear</button><a className={primary} href={`#/compare/products?items=${compared.map(p=>p.model).join(',')}`}>Compare products</a></div></div>{notice&&<p role="status" className="mt-2 text-sm font-bold">{notice}</p>}<div className="mt-2 flex flex-wrap gap-2">{compared.map(p=><button key={p.model} className={outline} aria-label={`Remove ${p.name} from comparison`} onClick={()=>toggleCompare(p)}>{p.name}<Icon name="close" size={14}/></button>)}</div></div>}
          {list.length>0?<div className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">{list.slice(offset,offset+pageSize).map(p=><ProductCard key={p.model} p={p} saved={saved.includes(p.model)} selected={compared.some(x=>x.model===p.model)} save={()=>onSave(p.model)} compare={()=>toggleCompare(p)} view={()=>{window.location.hash=`#/product/${p.model}`}}/>)}</div>:<Empty title={collection==='saved'&&saved.length===0?'No saved products yet':'No matching products'} action={<button className={outline} onClick={()=>{reset();setCollection('popular')}}>Browse all products</button>}>{collection==='saved'&&saved.length===0?'Use the bookmark on a product card to save it for this preview session.':'Try a different name, model, or brand, or broaden your filters.'}</Empty>}
          {pages>1&&<nav aria-label="Product result pages" className="mt-5 flex flex-wrap items-center gap-2"><button className={outline} disabled={current===1} onClick={()=>changePage(current-1)}>Previous</button>{Array.from({length:pages},(_,i)=><button key={i} className={`${outline} aria-[current=page]:border-blue aria-[current=page]:bg-blue aria-[current=page]:text-white`} aria-label={`Page ${i+1}`} aria-current={current===i+1?'page':undefined} onClick={()=>changePage(i+1)}>{i+1}</button>)}<button className={outline} disabled={current===pages} onClick={()=>changePage(current+1)}>Next</button></nav>}
          <p className="mt-5 border-t border-line pt-3 text-sm text-muted">Fictional sample products and reviews. Prices are indicative for the Indian market, not offers. Strengths and concerns reflect customer reports, not VERITY testing.</p>
        </section>
      </div>
    </div>
    {filtersOpen&&<FilterPanel title="Filter products" count={activeFilters} reset={clearFilters} onClose={()=>setFiltersOpen(false)} resultLabel={`Show ${list.length} ${list.length===1?'product':'products'}`}>{filterFields}</FilterPanel>}
  </>
}
