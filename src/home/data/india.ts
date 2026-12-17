import type { Business, Product, Category } from '../types';
export const businesses:Business[]=[
 {id:'raag-audio',name:'Raag Audio',initials:'RA',category:'Electronics',domain:'raagaudio.example',location:'Bengaluru',rating:{score:4.6,count:240},evidence:{count:192,total:240},strength:'Patient support, even after the purchase.'},
 {id:'malnad-coffee',name:'Malnad Coffee Collective',initials:'MC',category:'Food & Drink',domain:'malnadcoffee.example',location:'Chikkamagaluru',rating:{score:4.7,count:180},evidence:{count:153,total:180},strength:'Fresh roasts and a dependable delivery.'},
 {id:'safar-everyday',name:'Safar Everyday',initials:'SE',category:'Travel & Lifestyle',domain:'safareveryday.example',location:'Pune',rating:{score:4.4,count:150},evidence:{count:108,total:150},strength:'Practical design for the daily commute.'}
];
export const products:(Product & {price:number;category:string})[]=[
 {id:'raag-one',businessId:'raag-audio',name:'Raag One Wireless',category:'Electronics',image:'/images/headphones.jpg',price:6499,rating:{score:4.6,count:120},verified:{count:102,total:120},strength:'Comfortable on long calls; case feels bulky.'},
 {id:'malnad-filter',businessId:'malnad-coffee',name:'Morning Filter Blend · 250 g',category:'Food & Drink',image:'/images/coffee.jpg',price:449,rating:{score:4.7,count:100},verified:{count:88,total:100},strength:'Rich everyday brew; a bold roast profile.'},
 {id:'safar-daypack',businessId:'safar-everyday',name:'Everyday Commuter Pack',category:'Travel & Lifestyle',image:'/images/luggage.jpg',price:2299,rating:{score:4.4,count:80},verified:{count:60,total:80},strength:'Easy on the shoulders; snug bottle pocket.'}
];
export const categories:Category[]=[['Electronics','Headphones'],['Fashion & Lifestyle','Shirt'],['Home & Living','Armchair'],['Food & Drink','Coffee'],['Travel & Stays','Plane'],['Local Services','Wrench'],['Beauty & Care','Sparkles'],['Finance & Insurance','Landmark'],['Health & Wellness','HeartPulse'],['Education','GraduationCap'],['Software','Laptop'],['Automotive','CarFront']].map(([name,icon])=>({name,icon}));
export const services=[{name:'Namma Home Care',detail:'Appliance servicing · Bengaluru',path:'/services/namma-home-care'},{name:'Sukoon Space Studio',detail:'Interior design · Pune',path:'/services/sukoon-space-studio'}];
export const groups=['Businesses','Products','Services','Websites'] as const;
export const suggestions=[...businesses.map(b=>({label:b.name,detail:`${b.category} · ${b.location}`,type:'Businesses',path:`/business/${b.id}`})),...products.map(p=>({label:p.name,detail:p.category,type:'Products',path:`/product/${p.id}`})),...services.map(s=>({label:s.name,detail:s.detail,type:'Services',path:s.path})),...businesses.map(b=>({label:b.domain!,detail:'Sample domain · No safety assessment',type:'Websites',path:`/check-website?url=${b.domain}`}))];
