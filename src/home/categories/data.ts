import {directory} from '../discover/data';
export type DiscoveryScope='business'|'product'|'service';
export interface CategoryNode {id:string;slug:string;name:string;parentId:string|null;scopes:DiscoveryScope[];icon?:string;popular?:boolean;businessCategories?:string[]}
const definitions:[string,string,string,string[],string[],boolean?][]=[
 ['online-shopping','Online Shopping','ShoppingBag',['Marketplaces','D2C Brands','Grocery Delivery','Gifting & Stationery'],[],true],
 ['electronics','Electronics','Headphones',['Mobiles & Accessories','Audio & Headphones','Computers & Laptops','Home Appliances'],['Electronics'],true],
 ['fashion','Fashion','Shirt',['Clothing','Footwear','Jewellery & Watches','Bags & Accessories'],['Fashion & Lifestyle'],true],
 ['beauty-personal-care','Beauty & Personal Care','Sparkles',['Skincare','Haircare','Cosmetics','Salons & Grooming'],['Beauty & Care']],
 ['food-dining','Food & Dining','Utensils',['Restaurants & Cafés','Coffee & Tea','Food Delivery','Packaged Foods'],['Food & Drink'],true],
 ['home-living','Home & Living','Armchair',['Furniture & Décor','Kitchen & Dining','Home Improvement','Interior Design'],['Home & Living'],true],
 ['automotive','Automotive','CarFront',['Car Dealers','Two-wheelers','EVs & Charging','Repairs & Servicing'],[]],
 ['travel','Travel','Plane',['Hotels & Homestays','Travel Booking','Tour Operators','Travel Accessories'],['Travel & Lifestyle','Travel & Stays'],true],
 ['financial-services','Financial Services','Landmark',['Banking','Insurance','Payments & UPI','Loans & Credit'],[]],
 ['education','Education','GraduationCap',['Online Learning','Coaching & Test Preparation','Skill Development','Music & Arts Classes'],['Education']],
 ['healthcare','Healthcare','HeartPulse',['Hospitals & Clinics','Diagnostics','Pharmacies','Dental Care'],[]],
 ['software-technology','Software & Technology','Laptop',['Business Software','Apps & Digital Tools','IT Services','Internet Providers'],['Software']],
 ['real-estate','Real Estate','Building2',['Property Developers','Property Portals','Rental Services','Property Management'],[]],
 ['local-services','Local Services','Wrench',['Home Repairs','Cleaning Services','Packers & Movers','Professional Services'],['Local Services']]
];
const slugify=(name:string)=>name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/&/g,'and').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
export const categoryNodes:CategoryNode[]=definitions.flatMap(([id,name,icon,children,businessCategories,popular])=>[
 {id,slug:id,name,parentId:null,scopes:['business','product','service'],icon,popular,businessCategories},
 ...children.map(child=>({id:`${id}/${slugify(child)}`,slug:slugify(child),name:child,parentId:id,scopes:['business','product','service'] as DiscoveryScope[]}))
]);
export const parents=categoryNodes.filter(n=>n.parentId===null);
export const childrenOf=(id:string)=>categoryNodes.filter(n=>n.parentId===id);
export const businessCount=(node:CategoryNode)=>businessesIn(node).length;
export const categoryPath=(node:CategoryNode)=>`/categories/${node.id}`;
export function searchCategories(query:string){const q=query.trim().toLocaleLowerCase('en-IN');return parents.filter(p=>p.name.toLocaleLowerCase('en-IN').includes(q)||childrenOf(p.id).some(c=>c.name.toLocaleLowerCase('en-IN').includes(q)));}

/** Explicit membership keeps parent counts and subcategory results consistent. */
export const businessMemberships:Record<string,string[]>={
 'raag-audio':['electronics/audio-and-headphones'],
 'malnad-coffee':['food-dining/coffee-and-tea'],
 'safar-everyday':['travel/travel-accessories'],
 'namma-home-care':['local-services/home-repairs'],
 'sukoon-space':['home-living/interior-design'],
 'tara-thread':['fashion/clothing'],
 'niva-naturals':['beauty-personal-care/skincare'],
 'pahad-stays':['travel/hotels-and-homestays'],
 'kaagaz-work':['software-technology/business-software'],
 'aangan-wares':['home-living/kitchen-and-dining'],
 'sur-taal':['education/music-and-arts-classes'],
 'nayi-raah':['travel/travel-accessories']
};
export const businessesIn=(node:CategoryNode)=>directory.filter(b=>(businessMemberships[b.id]||[]).some(id=>id===node.id||id.startsWith(`${node.id}/`)));
export const categoryForLabel=(label:string)=>parents.find(p=>p.name===label||p.businessCategories?.includes(label)||({ 'Finance & Insurance':'financial-services','Health & Wellness':'healthcare'} as Record<string,string>)[label]===p.id);
export const descriptions:Record<string,string>={
 'online-shopping':'Explore the experiences behind online marketplaces and independent brands.',electronics:'Look beyond specifications to everyday use, delivery and after-sales support.',fashion:'Discover how brands measure up on fit, quality and the buying experience.',
 'beauty-personal-care':'Explore customer experiences with personal care brands and businesses.', 'food-dining':'From your daily coffee to dining out, find the experiences behind the choice.', 'home-living':'Find perspective on the businesses that help make a home.',automotive:'Explore buying, servicing and ownership experiences from customers.',travel:'Learn from experiences with stays, travel providers and everyday travel essentials.',
 'financial-services':'Explore customer experiences with financial service providers. Reviews are not financial advice.',education:'Discover experiences with learning providers, courses and classes.',healthcare:'Explore customer service experiences with healthcare providers. Reviews do not assess clinical quality.', 'software-technology':'Find customer perspectives on digital tools, software and technology providers.', 'real-estate':'Explore experiences with property businesses and rental services.', 'local-services':'Get to know local experts through the experiences of their customers.'
};
const relatedGroups=[['online-shopping','electronics','fashion','beauty-personal-care'],['food-dining','travel','local-services'],['home-living','real-estate','local-services','automotive'],['education','software-technology','financial-services','healthcare']];
export const relatedCategories=(parent:CategoryNode)=>parents.filter(p=>p.id!==parent.id&&relatedGroups.some(g=>g.includes(parent.id)&&g.includes(p.id))).slice(0,3);
