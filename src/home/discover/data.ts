import {businesses} from '../data/india';
import type {Business} from '../types';
import type {CompanyDirectoryRecord} from '../../api';
export interface DiscoveryBusiness extends Business {identityVerified:boolean;purchaseCount:number;lastReviewed:string|null;concern:string}
export const sampleDate='2026-12-17';
export function discoveryBusinessesFromCompanies(records: CompanyDirectoryRecord[]): DiscoveryBusiness[] {
 return records.map(record=>{
  const reviewCount=Number(record.review_count)||0;
  const evidenceCount=Math.min(reviewCount,Number(record.verified_review_count)||0);
  const initials=record.name.split(/\s+/).slice(0,2).map(part=>part[0]).join('').toUpperCase();
  return {
   id:record.slug,
   name:record.name,
   initials,
   category:record.category,
   domain:record.domain,
   location:record.city||record.location,
   rating:{score:Number(record.rating)||null,count:reviewCount},
   evidence:{count:evidenceCount,total:reviewCount},
   strength:record.description||'',
   concern:'',
   identityVerified:Boolean(record.verified),
   purchaseCount:evidenceCount,
   lastReviewed:null,
  };
 });
}
const extra=[
 ['raag-audio',true,168,'2026-12-16','Replacement stock can take a few days.'],
 ['malnad-coffee',true,135,'2026-12-14','Delivery dates occasionally slip.'],
 ['safar-everyday',false,90,'2026-11-08','Bottle pockets run small.']
] as const;
export const directory:DiscoveryBusiness[]=[...businesses.map((b,i)=>({...b,identityVerified:extra[i][1],purchaseCount:extra[i][2],lastReviewed:extra[i][3],concern:extra[i][4]})),
 {id:'namma-home-care',name:'Namma Home Care',initials:'NH',category:'Local Services',domain:'nammahome.example',location:'Bengaluru',rating:{score:4.3,count:120},evidence:{count:84,total:120},strength:'Technicians explain repairs clearly.',concern:'Weekend slots fill quickly.',identityVerified:true,purchaseCount:72,lastReviewed:'2026-12-17'},
 {id:'sukoon-space',name:'Sukoon Space Studio',initials:'SS',category:'Home & Living',domain:'sukoonspace.example',location:'Pune',rating:{score:4.5,count:80},evidence:{count:68,total:80},strength:'Thoughtful solutions for small spaces.',concern:'Project timelines can shift.',identityVerified:false,purchaseCount:48,lastReviewed:'2026-12-10'},
 {id:'tara-thread',name:'Tara Thread Co.',initials:'TT',category:'Fashion & Lifestyle',domain:'tarathread.example',location:'Jaipur',rating:{score:4.2,count:200},evidence:{count:160,total:200},strength:'Comfortable fabrics for everyday wear.',concern:'Sizing varies between collections.',identityVerified:true,purchaseCount:150,lastReviewed:'2026-12-12'},
 {id:'niva-naturals',name:'Niva Naturals',initials:'NN',category:'Beauty & Care',domain:'nivanaturals.example',location:'Kochi',rating:{score:4.1,count:100},evidence:{count:65,total:100},strength:'Clear ingredient information.',concern:'Some packaging is difficult to recycle.',identityVerified:false,purchaseCount:60,lastReviewed:'2026-10-22'},
 {id:'pahad-stays',name:'Pahad Slow Stays',initials:'PS',category:'Travel & Stays',domain:'pahadstays.example',location:'Dehradun',rating:{score:4.8,count:60},evidence:{count:54,total:60},strength:'Hosts share useful local advice.',concern:'Connectivity varies by property.',identityVerified:true,purchaseCount:48,lastReviewed:'2026-12-15'},
 {id:'kaagaz-work',name:'Kaagaz Work Tools',initials:'KW',category:'Software',domain:'kaagazwork.example',location:'Hyderabad',rating:{score:3.9,count:100},evidence:{count:55,total:100},strength:'Straightforward invoicing workflows.',concern:'Some reports need manual exports.',identityVerified:true,purchaseCount:40,lastReviewed:'2026-11-28'},
 {id:'aangan-wares',name:'Aangan Daily Wares',initials:'AD',category:'Home & Living',domain:'aanganwares.example',location:'Ahmedabad',rating:{score:4.6,count:50},evidence:{count:45,total:50},strength:'Well-finished everyday ceramics.',concern:'Popular colours sell out quickly.',identityVerified:false,purchaseCount:40,lastReviewed:'2026-12-06'},
 {id:'sur-taal',name:'Sur Taal Learning',initials:'ST',category:'Education',domain:'surtaal.example',location:'Mumbai',rating:{score:4.5,count:20},evidence:{count:18,total:20},strength:'Lessons adapt to individual pace.',concern:'Rescheduling requires advance notice.',identityVerified:false,purchaseCount:12,lastReviewed:'2026-11-02'},
 {id:'nayi-raah',name:'Nayi Raah Outdoors',initials:'NR',category:'Travel & Lifestyle',domain:'nayiraah.example',location:'Delhi',rating:{score:null,count:0},evidence:{count:0,total:0},strength:'',concern:'',identityVerified:false,purchaseCount:0,lastReviewed:null}
];
export const categoryNames=[...new Set(directory.map(b=>b.category))].sort();
export const locations=[...new Set(directory.map(b=>b.location!))].sort();
export interface Filters {q:string;category:string;location:string;rating:string;reviews:string;purchase:string;mode:string;sort:string;evidence:string}
export function filterBusinesses(filters:Filters,source:DiscoveryBusiness[]=directory){
 const q=filters.q.trim().toLowerCase().replace(/^https?:\/\//,'').replace(/^www\./,'').replace(/\/$/,'');
 const relevance=(b:DiscoveryBusiness)=>!q?0:b.name.toLowerCase()===q?3:b.name.toLowerCase().startsWith(q)?2:b.name.toLowerCase().includes(q)?1:0;
 return source.filter(b=>(!q||`${b.name} ${b.category} ${b.domain}`.toLowerCase().includes(q))&&(!filters.category||b.category===filters.category)&&(!filters.location||b.location===filters.location)&&(!Number(filters.rating)||(b.rating.score??-1)>=Number(filters.rating))&&b.rating.count>=Number(filters.reviews)&&(!Number(filters.evidence)||(b.evidence.total>0&&b.evidence.count/b.evidence.total*100>=Number(filters.evidence)))&&(!filters.purchase||b.purchaseCount>0&&(filters.purchase==='any'||b.purchaseCount/b.rating.count>=.8))&&(filters.mode!=='evidence'||b.rating.count>=50&&b.evidence.count/b.rating.count>=.8)&&(filters.mode!=='recent'||!!b.lastReviewed&&b.lastReviewed>='2026-11-18')).sort((a,b)=>{
 const recent=(b.lastReviewed||'').localeCompare(a.lastReviewed||'');
 return (filters.sort==='highest'?(b.rating.score??-1)-(a.rating.score??-1):filters.sort==='most'?b.rating.count-a.rating.count:filters.sort==='recent'?recent:relevance(b)-relevance(a))||b.rating.count-a.rating.count||a.name.localeCompare(b.name);
 });
}
