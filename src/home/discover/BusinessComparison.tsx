import {Fragment,useEffect,useMemo,useRef,useState,type ReactNode} from 'react';
import {Link,useNavigate,useSearchParams} from 'react-router-dom';
import {ArrowLeft,ArrowRight,ArrowUpRight,BadgeCheck,Check,Clipboard,FileCheck2,Info,Plus,RefreshCw,Search,Share2,ShieldCheck,Trash2,X} from 'lucide-react';
import {Header,Footer} from '../components/Layout';
import {StarRating} from '../components/Cards';
import {experiences} from '../website/data';
import {directory} from './data';
import {normalizeBusinessIds,useBusinessComparison} from './BusinessComparisonContext';
import '../india.css';
import './discover.css';
import './comparison.css';

type Cell={value:string;available:boolean;content:ReactNode};
type ComparisonRow={id:string;label:string;group:string;getCell:(business:typeof directory[number])=>Cell};
const unavailable:Cell={value:'not-enough-data',available:false,content:<span className="bc-unavailable"><Info size={14}/>Not enough data</span>};
const textCell=(value:string|undefined):Cell=>value?{value,available:true,content:<p className="bc-copy">{value}</p>}:unavailable;
const formatDate=(date:string)=>new Intl.DateTimeFormat('en-IN',{day:'numeric',month:'short',year:'numeric'}).format(new Date(`${date}T12:00:00`));

function recentReviews(business:typeof directory[number]){
  return [...(experiences[business.id]?.reviews||[])].sort((a,b)=>b.date.localeCompare(a.date));
}

function getRows():ComparisonRow[]{
  return [
    {id:'rating',label:'Overall rating',group:'At a glance',getCell:business=>({value:`${business.rating.score??'unrated'}:${business.rating.count}`,available:business.rating.score!==null,content:<div className="bc-rating-cell"><StarRating rating={business.rating}/></div>})},
    {id:'identity',label:'Business identity',group:'At a glance',getCell:business=>({value:business.identityVerified?'verified':'not-verified',available:true,content:business.identityVerified?<span className="bc-verified"><BadgeCheck size={16}/>Identity verified</span>:<span className="bc-unverified"><ShieldCheck size={15}/>Not verified</span>})},
    {id:'evidence',label:'Evidence-supported reviews',group:'At a glance',getCell:business=>business.evidence.total?({value:`${business.evidence.count}/${business.evidence.total}`,available:true,content:<span className="bc-evidence"><FileCheck2 size={15}/><strong>{business.evidence.count.toLocaleString('en-IN')} of {business.evidence.total.toLocaleString('en-IN')}</strong><small>{Math.round(business.evidence.count/business.evidence.total*100)}% of reviews</small></span>}):unavailable},
    {id:'quality',label:'Product or service quality',group:'Customer experience',getCell:business=>textCell(experiences[business.id]?.quality)},
    {id:'value',label:'Value for money',group:'Customer experience',getCell:()=>unavailable},
    {id:'delivery',label:'Delivery reliability',group:'Customer experience',getCell:business=>textCell(experiences[business.id]?.delivery)},
    {id:'support',label:'Customer support',group:'Customer experience',getCell:business=>textCell(experiences[business.id]?.support)},
    {id:'refunds',label:'Refund and return experience',group:'Customer experience',getCell:business=>textCell(experiences[business.id]?.refunds)},
    {id:'resolution',label:'Issue resolution',group:'Customer experience',getCell:()=>unavailable},
    {id:'sentiment',label:'Recent customer sentiment',group:'Recent experiences',getCell:business=>{
      const latest=recentReviews(business)[0];
      return latest?{value:`${latest.date}:${latest.rating}:${latest.text}`,available:true,content:<div className="bc-latest-review"><span>{latest.rating}/5 · {formatDate(latest.date)}</span><p>“{latest.text}”</p></div>}:unavailable;
    }},
    {id:'strength',label:'Customer-reported strengths',group:'Recent experiences',getCell:business=>textCell(business.strength)},
    {id:'concern',label:'Customer-reported concerns',group:'Recent experiences',getCell:business=>textCell(business.concern)},
    {id:'excerpts',label:'Review excerpts',group:'Recent experiences',getCell:business=>{
      const reviews=recentReviews(business).slice(0,2);
      return reviews.length?{value:reviews.map(review=>`${review.date}:${review.rating}:${review.text}`).join('|'),available:true,content:<div className="bc-excerpts">{reviews.map(review=><blockquote key={`${review.date}-${review.name}`}><p>“{review.text}”</p><footer><span>{review.name} · {formatDate(review.date)}</span>{review.purchase&&<small><Check size={12}/>Verified purchase</small>}</footer></blockquote>)}</div>}:unavailable;
    }}
  ];
}

function selectionMessage(result:string){
  if(result==='incompatible')return 'Choose businesses in the same category to compare them fairly.';
  if(result==='limit')return 'You can compare up to four businesses. Replace one to continue.';
  if(result==='unavailable')return 'That business is no longer available in the directory.';
  if(result==='already-selected')return 'That business is already in this comparison.';
  return '';
}

export default function BusinessComparison(){
  const navigate=useNavigate(),[params,setParams]=useSearchParams();
  const {selectedIds,toggle,remove,replace,setSelection,clear}=useBusinessComparison();
  const [query,setQuery]=useState(''),[replaceTarget,setReplaceTarget]=useState<string|null>(null),[view,setView]=useState<'all'|'differences'>('all');
  const [notice,setNotice]=useState(''),[shareStatus,setShareStatus]=useState(''),[shareUrl,setShareUrl]=useState('');
  const [saved,setSaved]=useState(false);
  const shareDialog=useRef<HTMLDialogElement>(null),searchInput=useRef<HTMLInputElement>(null);
  const syncingQuery=useRef<string|null>(null);
  const selected=selectedIds.map(id=>directory.find(business=>business.id===id)).filter((business):business is typeof directory[number]=>Boolean(business));
  const category=selected[0]?.category;
  const replacementConstraint=replaceTarget?selected.find(business=>business.id!==replaceTarget)?.category:null;
  const rows=useMemo(getRows,[]);

  useEffect(()=>{
    const currentQuery=params.get('businesses')||'';
    if(syncingQuery.current!==null){
      if(currentQuery===syncingQuery.current)syncingQuery.current=null;
      return;
    }
    const rawIds=(params.get('businesses')||'').split(',').filter(Boolean);
    const queryIds=normalizeBusinessIds(rawIds);
    if(params.has('businesses')){
      if(queryIds.join(',')!==selectedIds.join(','))setSelection(queryIds);
      if(queryIds.join(',')!==rawIds.join(',')){
        const next=new URLSearchParams(params);
        if(queryIds.length)next.set('businesses',queryIds.join(','));
        else next.delete('businesses');
        setParams(next,{replace:true});
      }
    }else if(selectedIds.length){
      const next=new URLSearchParams(params);next.set('businesses',selectedIds.join(','));setParams(next,{replace:true});
    }
  },[params,selectedIds,setParams,setSelection]);

  useEffect(()=>{
    if(selectedIds.length<2){setSaved(false);return;}
    try{setSaved(localStorage.getItem('verity:business-comparison:saved:v1')===JSON.stringify(selectedIds));}
    catch{setSaved(false);setNotice('Saved comparisons are unavailable in this browser.');}
  },[selectedIds]);

  const results=useMemo(()=>{
    const q=query.trim().toLowerCase();
    return directory.filter(business=>
      (!(replaceTarget?replacementConstraint:category)||(replaceTarget?replacementConstraint:category)===business.category)&&
      (!q||`${business.name} ${business.category} ${business.location} ${business.domain}`.toLowerCase().includes(q))
    ).slice(0,6);
  },[category,query]);

  const visibleRows=useMemo(()=>rows.filter(row=>{
    if(view==='all'||selected.length<2)return true;
    return new Set(selected.map(business=>row.getCell(business).value)).size>1;
  }),[rows,selected,view]);
  const groups=[...new Set(visibleRows.map(row=>row.group))];
  const rated=selected.map(business=>business.rating.score).filter((score):score is number=>score!==null);
  const totalReviews=selected.reduce((sum,business)=>sum+business.rating.count,0);
  const averageRange=rated.length?`${Math.min(...rated).toFixed(1)}–${Math.max(...rated).toFixed(1)} / 5`:'No published ratings yet';
  const summary=selected.length<2
    ?'Add another business from the same category to compare customer experiences.'
    :`${selected.length} businesses · ${totalReviews.toLocaleString('en-IN')} published reviews · ratings range ${averageRange}. Information coverage varies by business; missing details are marked below.`;

  function updateUrl(ids:string[]){
    const next=new URLSearchParams(params);
    const query=ids.join(',');
    if((params.get('businesses')||'')===query)return;
    if(ids.length)next.set('businesses',query);
    else next.delete('businesses');
    syncingQuery.current=query;
    setParams(next,{replace:true});
  }
  function addBusiness(id:string){
    setNotice('');
    if(replaceTarget){
      const result=replace(replaceTarget,id);
      if(result==='replaced'){const next=selectedIds.map(selectedId=>selectedId===replaceTarget?id:selectedId);updateUrl(next);setReplaceTarget(null);setQuery('');return;}
      setNotice(selectionMessage(result));return;
    }
    const result=toggle(id);
    if(result==='added')updateUrl([...selectedIds,id]);
    else if(result==='removed')updateUrl(selectedIds.filter(selectedId=>selectedId!==id));
    else setNotice(selectionMessage(result));
  }
  function removeBusiness(id:string){
    const next=selectedIds.filter(selectedId=>selectedId!==id);
    remove(id);updateUrl(next);
    if(replaceTarget===id)setReplaceTarget(null);
  }
  function clearComparison(){clear();updateUrl([]);setReplaceTarget(null);setNotice('Comparison cleared.');}
  function beginReplace(id:string){
    setReplaceTarget(id);setQuery('');setNotice(`Choose a ${category} business to replace ${directory.find(business=>business.id===id)?.name||'this business'}.`);searchInput.current?.focus();
  }
  function saveComparison(){
    try{localStorage.setItem('verity:business-comparison:saved:v1',JSON.stringify(selectedIds));setSaved(true);setNotice('Comparison saved on this device.');}
    catch{setNotice('This browser could not save the comparison. Your current selection is still available.');}
  }
  async function shareComparison(){
    const url=new URL('/compare',window.location.origin);url.searchParams.set('businesses',selectedIds.join(','));
    setShareUrl(url.href);
    try{
      if(!navigator.clipboard)throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(url.href);setShareStatus('Comparison link copied.');
    }catch{
      setShareStatus('Copy the link below to share this comparison.');shareDialog.current?.showModal();
    }
  }
  function open(path:string){
    if(path==='/compare'||path==='/businesses'||path==='/categories'||path.startsWith('/categories/')||path.startsWith('/company/')){navigate(path);return;}
    setNotice('That destination is not available in this preview.');
  }

  return <div className="verity-home db-page bc-page" lang="en-IN">
    <a className="v-skip" href="#bc-main">Skip to content</a>
    <Header onOpen={open}/>
    <main id="bc-main" className="v-container">
      <nav className="db-breadcrumb" aria-label="Breadcrumb"><Link to="/">Home</Link><ArrowRight size={13}/><span aria-current="page">Business comparison</span></nav>
      <section className="bc-intro">
        <div><p className="v-eyebrow">CUSTOMER EXPERIENCE, SIDE BY SIDE</p><h1>Compare before you choose.</h1><p>Look beyond the score. Compare the experiences, evidence and details customers have shared.</p></div>
        <Link className="bc-back-link" to="/businesses"><ArrowLeft size={15}/>Browse businesses</Link>
      </section>
      <section className="bc-selector" aria-labelledby="bc-selector-title">
        <div className="bc-selector-heading"><div><p className="v-eyebrow">BUILD YOUR COMPARISON</p><h2 id="bc-selector-title">{replaceTarget?'Replace a business':'Add businesses'}</h2><p>{replaceTarget&&replacementConstraint?`Choose a ${replacementConstraint} business to keep the comparison compatible.`:replaceTarget?'Choose a business from any category to start a new comparison.':category?`Choose another ${category} business. Comparisons are limited to one category.`:'Search the directory, then add businesses from the same category.'}</p></div><span className="bc-selected-count">{selected.length} / 4 selected</span></div>
        <form className="bc-search" role="search" onSubmit={event=>event.preventDefault()}>
          <Search size={19}/><label className="v-sr" htmlFor="bc-business-search">Search businesses to compare</label>
          <input ref={searchInput} id="bc-business-search" value={query} onChange={event=>setQuery(event.target.value)} placeholder={category?`Search ${category} businesses`:'Search business name or category'} autoComplete="off"/>
          {query&&<button type="button" className="bc-clear-query" aria-label="Clear business search" onClick={()=>setQuery('')}><X size={15}/></button>}
          {replaceTarget&&<button type="button" className="bc-cancel-replace" onClick={()=>{setReplaceTarget(null);setNotice('');}}>Cancel replace</button>}
        </form>
        {selected.length>0&&<div className="bc-compatible-note"><Info size={14}/>{replaceTarget&&!replacementConstraint?'Replacing the only business can change the comparison category.':`${replacementConstraint||category} businesses only, so the experiences are comparable.`}</div>}
        <div className="bc-candidates" aria-label="Business search results">
          {results.map(business=>{
            const alreadySelected=selectedIds.includes(business.id);
            const canReplace=Boolean(replaceTarget)&&business.id!==replaceTarget&&!alreadySelected&&(!replacementConstraint||business.category===replacementConstraint);
            const canAdd=!replaceTarget&&selected.length<4&&!alreadySelected&&(!category||business.category===category);
            return <article className="bc-candidate" key={business.id}>
              <span className="db-brand-mark" aria-hidden="true"><b>{business.initials}</b></span>
              <div><strong>{business.name}</strong><small>{business.category} · {business.location}</small></div>
              <button type="button" disabled={!canAdd&&!canReplace} onClick={()=>addBusiness(business.id)}>
                {canReplace?<><RefreshCw size={14}/>Replace</>:alreadySelected?<><Check size={14}/>Selected</>:!category||business.category===category?selected.length>=4?'Limit reached':<><Plus size={14}/>Add</>:<>Different category</>}
              </button>
            </article>;
          })}
          {!results.length&&<p className="bc-no-results">No matching businesses in the current category.</p>}
        </div>
      </section>
      {notice&&<p className="bc-status" role="status">{notice}</p>}
      {selected.length===0
        ?<section className="bc-empty"><span><Search size={24}/></span><h2>Start with a business</h2><p>Choose a business above. We’ll show comparable businesses from its category.</p><Link className="v-text-action" to="/businesses">Explore all businesses<ArrowRight size={16}/></Link></section>
        :<section className="bc-comparison-section" aria-labelledby="bc-table-title">
          <div className="bc-summary"><div><p className="v-eyebrow">YOUR COMPARISON</p><h2 id="bc-table-title">{selected.length<2?'One business selected':'Compare customer experiences'}</h2><p>{summary}</p></div><div className="bc-actions">
            <button type="button" disabled={selected.length<2} onClick={saveComparison}>{saved?<><Check size={15}/>Saved</>:<>Save comparison</>}</button>
            <button type="button" disabled={selected.length<2} onClick={shareComparison}><Share2 size={15}/>Share</button>
            <button type="button" className="bc-clear-all" onClick={clearComparison}><Trash2 size={15}/>Clear</button>
          </div></div>
          <p className="bc-status bc-share-status" role="status">{shareStatus}</p>
          {selected.length<2
            ?<><div className="bc-insufficient"><Info size={18}/><div><strong>Not enough businesses to compare yet</strong><p>Add one more business in {category} to see a side-by-side comparison.</p></div></div>{selected.map(business=><div className="bc-single-selection" key={business.id}><span className="db-brand-mark" aria-hidden="true"><b>{business.initials}</b></span><span><strong>{business.name}</strong><small>{business.category} · {business.location}</small></span><button type="button" aria-label={`Replace ${business.name}`} onClick={()=>beginReplace(business.id)}><RefreshCw size={14}/>Replace</button><button type="button" aria-label={`Remove ${business.name}`} onClick={()=>removeBusiness(business.id)}><X size={15}/>Remove</button></div>)}</>
            :<>
              <div className="bc-view-toggle" role="group" aria-label="Comparison rows"><button type="button" aria-pressed={view==='all'} onClick={()=>setView('all')}>Show All</button><button type="button" aria-pressed={view==='differences'} onClick={()=>setView('differences')}>Show Differences</button><span>{visibleRows.length} of {rows.length} details</span></div>
              <div className="bc-table-scroll" role="region" aria-label="Business comparison table. Scroll horizontally to compare businesses." tabIndex={0}>
                <table className="bc-table"><thead><tr><th className="bc-sticky-label" scope="col">What customers experience</th>{selected.map(business=><th className="bc-business-head" scope="col" key={business.id}>
                  <div className="bc-business-title"><span className="db-brand-mark" aria-hidden="true"><b>{business.initials}</b></span><div><strong>{business.name}</strong><small>{business.category} · {business.location}</small></div><button type="button" aria-label={`Remove ${business.name}`} onClick={()=>removeBusiness(business.id)}><X size={16}/></button></div>
                  <div className="bc-business-actions"><button type="button" aria-label={`Replace ${business.name}`} onClick={()=>beginReplace(business.id)}><RefreshCw size={13}/>Replace</button><Link to={`/company/${business.id}`}>View business profile<ArrowUpRight size={14}/></Link></div>
                </th>)}</tr></thead><tbody>
                  {groups.map(group=><Fragment key={group}><tr className="bc-group-row"><th colSpan={selected.length+1}>{group}</th></tr>{visibleRows.filter(row=>row.group===group).map(row=>{
                    const cells=selected.map(row.getCell);
                    return <tr className="bc-data-row" key={row.id}><th className="bc-sticky-label" scope="row">{row.label}</th>{cells.map((cell,index)=><td key={`${row.id}-${selected[index].id}`} data-available={cell.available}>{cell.content}</td>)}</tr>;
                  })}</Fragment>)}
                </tbody></table>
              </div>
              {!visibleRows.length&&<div className="bc-no-differences"><Check size={17}/>No differences found in the available information. Choose Show All to review every field.</div>}
            </>}
        </section>}
      <p className="bc-data-note"><Info size={14}/>Local sample directory. Missing information is not a negative result; review excerpts and verification labels are limited to the data available here.</p>
    </main>
    <Footer onOpen={open}/>
    <dialog className="v-dialog bc-share-dialog" ref={shareDialog} aria-labelledby="bc-share-title">
      <button className="v-icon-button v-dialog-close" aria-label="Close share dialog" onClick={()=>shareDialog.current?.close()}><X/></button>
      <span className="v-dialog-symbol"><Clipboard size={23}/></span><h2 id="bc-share-title">Share this comparison</h2><p>Copy this link to share the businesses and comparison view.</p>
      <label>Comparison link<input readOnly value={shareUrl} onFocus={event=>event.currentTarget.select()}/></label>
      <button className="v-button" onClick={()=>shareDialog.current?.close()}>Done<ArrowRight size={16}/></button>
    </dialog>
  </div>;
}
