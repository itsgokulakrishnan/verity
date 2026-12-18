import {categoryForLabel,categoryPath} from './categories/data';
import {useNavigate} from 'react-router-dom';
import {useEffect,useRef,useState} from 'react';
import {Headphones,Shirt,Armchair,Coffee,Plane,Wrench,Sparkles,Landmark,HeartPulse,GraduationCap,Laptop,CarFront,FileCheck2,ScanLine,History,ArrowUpRight,ArrowRight,X,Info,MapPin} from 'lucide-react';
import type {LucideIcon} from 'lucide-react';
import {Header,Footer,SectionHeading} from './components/Layout';
import {BusinessCard,ProductCard,StarRating} from './components/Cards';
import {SearchBar} from './components/SearchBar';
import {businesses,products,categories} from './data/india';
import {ComparisonTray} from './discover/ComparisonTray';
import {businessesAreCompatible,useBusinessComparison} from './discover/BusinessComparisonContext';
import {messages as m,locale} from './i18n/en-IN';
import {getCompanies} from '../api';
import './india.css';
const icons:Record<string,LucideIcon>={Headphones,Shirt,Armchair,Coffee,Plane,Wrench,Sparkles,Landmark,HeartPulse,GraduationCap,Laptop,CarFront};
type CompanyApiRecord={slug?:string;id?:string|number;name?:string;company_name?:string;category?:string;domain?:string;city?:string;location?:string;rating?:number|string|null;review_count?:number|string;reviews?:number|string;verified_review_count?:number|string;verifiedReviewCount?:number|string;description?:string};
export default function Homepage(){const navigate=useNavigate();const {selectedIds,toggle}=useBusinessComparison();const [all,setAll]=useState(false),[destination,setDestination]=useState(''),[comparisonNotice,setComparisonNotice]=useState('');const [directoryBusinesses,setDirectoryBusinesses]=useState<typeof businesses>([]);const dialog=useRef<HTMLDialogElement>(null);
useEffect(()=>{
 let active=true;
 getCompanies().then(records=>{
  if(!active)return;
  setDirectoryBusinesses(records.slice(0,6).map((record:CompanyApiRecord)=>{
   const name=String(record.name||record.company_name||'Listed business');
   const initials=name.split(/\s+/).slice(0,2).map((part:string)=>part[0]).join('').toUpperCase();
   const reviewCount=Number(record.review_count??record.reviews??0);
   const verifiedCount=Number(record.verified_review_count??record.verifiedReviewCount??0);
   return {
    id:String(record.slug||record.id),
    name,
    initials,
    category:String(record.category||'General'),
    domain:String(record.domain||''),
    location:String(record.city||record.location||'India'),
    rating:{score:Number(record.rating||0),count:reviewCount},
    evidence:{count:verifiedCount,total:reviewCount},
    strength:String(record.description||'Customer experiences and published profile details are available.')
   };
  }));
 }).catch(()=>{
  if(active)setDirectoryBusinesses([]);
 });
 return()=>{active=false};
},[]);
function open(path:string){if(path.startsWith('/business/')){navigate(`/company/${path.slice('/business/'.length)}`);return;}if(path.startsWith('/product/')){navigate('/products');return;}if(['/search','/check-website','/businesses','/discover','/compare','/categories','/products','/services','/ask','/request-listing','/preferences','/guidelines','/about','/how-it-works','/trust','/help','/contact','/for-businesses','/write-a-review','/login'].includes(path)||path.startsWith('/search?')||path.startsWith('/categories/')){navigate(path==='/compare'&&selectedIds.length?`/compare?businesses=${selectedIds.join(',')}`:path);return;}setDestination(path);dialog.current?.showModal();}function toggleComparison(id:string){const result=toggle(id);setComparisonNotice(result==='incompatible'?'Compare businesses from the same category.':result==='limit'?'You can compare up to four businesses. Remove one to add another.':'');}const featured=directoryBusinesses[0]||businesses[1];const collection=directoryBusinesses.length?directoryBusinesses:businesses;
 return <div className="verity-home" lang={locale}><a href="#v-main" className="v-skip">Skip to content</a><Header onOpen={open}/><main id="v-main"><section className="v-hero"><div className="v-container v-hero-grid"><div className="v-hero-copy-block"><p className="v-eyebrow"><span/> {m.hero.eyebrow}</p><h1>{m.hero.line1}<br/><em>{m.hero.line2}</em></h1><p className="v-hero-copy">{m.hero.description}</p><SearchBar onOpen={open}/><p className="v-hero-location"><MapPin size={14}/>From a neighbourhood service to your next big purchase.</p></div><aside className="v-hero-preview" aria-label="Illustrative business experience"><div className="v-preview-heading"><span>BEHIND EVERY DECISION</span><span className="v-sample-pill">Sample story</span></div><div className="v-hero-photo"><img src="/images/coffee.jpg" alt="Roasted coffee beans, illustrative photograph" width="720" height="477"/><span>Everyday choices. Better context.</span></div><div className="v-preview-business"><span className="v-initials tone-malnad-coffee">MC</span><div><h2>{featured.name}</h2><p>Chikkamagaluru, Karnataka</p></div><button className="v-icon-button" aria-label="Explore Malnad Coffee Collective" onClick={()=>open('/business/malnad-coffee')}><ArrowUpRight size={20}/></button></div><StarRating rating={featured.rating}/><blockquote>“A lovely everyday brew. Delivery took a day longer than expected, but the roast was worth the wait.”</blockquote><div className="v-preview-author"><span>AS</span><div><b>Ananya S.</b><small>Fictional customer experience</small></div><FileCheck2 size={19}/></div></aside></div><div className="v-container v-sample-disclosure"><Info size={15}/>{m.sample}</div></section>
 <section className="v-section v-categories-section" id="categories"><div className="v-container"><SectionHeading title={m.sections.categories} description="Everyday essentials, local experts, and everything in between." action={all?'Show fewer':'All categories'} onClick={()=>setAll(!all)}/><div className="v-categories">{categories.slice(0,all?categories.length:6).map((category,i)=>{const Icon=icons[category.icon];return <button className={`v-category category-tone-${i%4}`} key={category.name} onClick={()=>open(categoryForLabel(category.name)?categoryPath(categoryForLabel(category.name)!):'/categories')}><span><Icon size={22}/></span><b>{category.name}</b><ArrowUpRight size={15}/></button>;})}</div><div style={{marginTop:16}}><button className="v-button" onClick={()=>open('/categories')}>Explore category directory<ArrowRight size={16}/></button></div></div></section>
 <section className="v-section" id="discover-businesses"><div className="v-container"><SectionHeading title={m.sections.businesses} description="Look at the experiences behind the name, before you commit." action="Discover businesses" onClick={()=>open('/businesses')}/><div className="v-collection-label"><span>{directoryBusinesses.length?'FROM THE LIVE DIRECTORY':'THE SAMPLE COLLECTION'}</span><small>{directoryBusinesses.length?'Published profiles and review metrics':'Fictional ratings & evidence metrics'}</small></div>{comparisonNotice&&<p className="v-comparison-notice" role="status">{comparisonNotice}</p>}<div className="v-card-grid">{collection.map(b=>{const selected=selectedIds.includes(b.id);return <BusinessCard key={b.id} business={b} onOpen={open} selected={selected} compareDisabled={selectedIds.length>=4||Boolean(selectedIds[0]&&!businessesAreCompatible(selectedIds[0],b.id))} onCompare={()=>toggleComparison(b.id)}/>;})}</div></div></section>
 <section className="v-section v-products-section" id="discover-products"><div className="v-container"><SectionHeading title={m.sections.products} description="Comfort, quality, and the little details you notice after buying." action="Discover products" onClick={()=>open('/products')}/><div className="v-collection-label"><span>FOR EVERYDAY LIFE</span><small>Fictional products · Illustrative prices & photos</small></div><div className="v-card-grid">{products.map(p=><ProductCard key={p.id} product={p} business={businesses.find(b=>b.id===p.businessId)!} onOpen={open}/>)}</div></div></section>
 <section className="v-section v-why"><div className="v-container"><div className="v-why-heading"><p className="v-eyebrow">WHY VERITY</p><h2>{m.sections.why}</h2><p>More of the context. Less of the guesswork.</p></div><div className="v-benefits">{[{Icon:FileCheck2,title:'Evidence adds context.',body:'See which experiences have supporting evidence. A verified purchase confirms a transaction, not that every opinion is true.',label:'Evidence-supported reviews'},{Icon:ScanLine,title:'Choose for what matters to you.',body:'Product DNA and Ask Verity will help you explore strengths, trade-offs and the questions behind a purchase.',label:'Smarter insights · Planned'},{Icon:History,title:'Go beyond the first impression.',body:'Living Reviews will follow how experiences change, from the first week to the years that come after.',label:'Long-term experiences · Planned'}].map(({Icon,title,body,label})=><article key={title}><span className="v-benefit-icon"><Icon size={25}/></span><h3>{title}</h3><p>{body}</p><small>{label}</small></article>)}</div></div></section></main><Footer onOpen={open}/><ComparisonTray/>
 <dialog className="v-dialog" ref={dialog} aria-labelledby="v-dialog-title" aria-describedby="v-dialog-description" onClick={e=>{if(e.currentTarget===e.target)dialog.current?.close();}}><button className="v-icon-button v-dialog-close" aria-label="Close" onClick={()=>dialog.current?.close()}><X/></button><span className="v-dialog-symbol"><ScanLine size={26}/></span><p className="v-eyebrow">HOMEPAGE PREVIEW</p><h2 id="v-dialog-title">{m.futureTitle}</h2><p id="v-dialog-description">{m.futureBody}</p><p className="v-route"><small>Intended destination</small><code>{destination}</code></p><button className="v-button" onClick={()=>dialog.current?.close()}>Back to exploring<ArrowRight size={17}/></button></dialog></div>;
}
