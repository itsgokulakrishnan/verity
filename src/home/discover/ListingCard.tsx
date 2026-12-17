import {ArrowUpRight,BadgeCheck,MapPin,FileCheck2} from 'lucide-react';
import {BookmarkButton,StarRating} from '../components/Cards';
import {number} from '../i18n/en-IN';
import type {DiscoveryBusiness} from './data';
export function ListingCard({business:b,selected,full,compatible=true,onSelect,onOpen}:{business:DiscoveryBusiness;selected:boolean;full:boolean;compatible?:boolean;onSelect:()=>void;onOpen:(path:string)=>void}){
 const evidence=b.evidence.total?Math.round(b.evidence.count/b.evidence.total*100):0;
 const color=['indigo','coffee','teal','rose','olive'][b.name.length%5];
 return <article className={`db-card db-brand-${color}${selected?' db-card-selected':''}`} aria-label={b.name}>
  <div className="db-brand-strip"><span className="db-brand-mark" aria-hidden="true"><b>{b.initials}</b></span><div className="db-card-identity"><h3><button onClick={()=>onOpen(`/business/${b.id}`)}>{b.name}</button>{b.identityVerified&&<BadgeCheck size={14} className="db-inline-verified" aria-label="Business identity verified; not an endorsement"/>}</h3><span className="db-card-category">{b.category} · {b.domain}</span></div><BookmarkButton name={b.name}/></div>
  <div className="db-card-body">
  
  <StarRating rating={b.rating}/>
  <div className="db-evidence-line"><FileCheck2 size={14}/><span>{b.rating.count?<><strong>{evidence}%</strong> evidence-supported reviews</>:'No evidence-supported reviews yet'}</span></div>
  <div className="db-feedback">{b.rating.count?<dl><div><dt>Customers like</dt><dd>{b.strength}</dd></div><div><dt>Worth knowing</dt><dd>{b.concern}</dd></div></dl>:<p className="db-no-evidence">A new discovery. Customer strengths and concerns will appear as experiences are shared.</p>}</div>
  <div className="db-assurance"><span><MapPin size={12}/>{b.location}</span><span>{number(b.purchaseCount)} verified purchases</span></div></div>
  <div className="db-card-actions"><label title={!compatible&&!selected?'Select businesses in the same category':full&&!selected?'Remove a selected business to add another':undefined}><input type="checkbox" checked={selected} disabled={!selected&&(!compatible||full)} onChange={onSelect} aria-label={`Compare ${b.name}`}/>{selected?'Selected':compatible?'Compare':'Different category'}</label><button onClick={()=>onOpen(`/business/${b.id}`)}>View Profile<ArrowUpRight size={16}/></button></div>
 </article>;
}
