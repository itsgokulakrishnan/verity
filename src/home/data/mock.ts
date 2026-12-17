import type { Business, Product, Category } from '../types';
export const businesses: Business[] = [
 {id:'kestrel',name:'Kestrel Audio Works',category:'Electronics',initials:'KA',rating:{score:4.7,count:100},evidence:{count:88,total:100},strength:'Thoughtful support, even after the warranty.'},
 {id:'vero',name:'Vero Coffee Studio',category:'Home & Living',initials:'VC',rating:{score:4.6,count:100},evidence:{count:82,total:100},strength:'Helpful advice from people who know coffee.'},
 {id:'meridian',name:'Meridian Travel Goods',category:'Travel',initials:'MT',rating:{score:4.5,count:100},evidence:{count:79,total:100},strength:'Helpful support for everyday adventures.'}
];
export const products: Product[] = [
 {id:'reference-h1',businessId:'kestrel',name:'Reference H1 Wireless',image:'/images/headphones.jpg',rating:{score:4.7,count:100},verified:{count:91,total:100},strength:'Comfort that lasts through the whole album.'},
 {id:'house-blend',businessId:'vero',name:'House Blend No. 02',image:'/images/coffee.jpg',rating:{score:4.6,count:100},verified:{count:86,total:100},strength:'A balanced roast, morning after morning.'},
 {id:'carry-on',businessId:'meridian',name:'Everyday Travel Pack',image:'/images/luggage.jpg',rating:{score:4.5,count:100},verified:{count:89,total:100},strength:'Comfortable straps for the daily commute.'}
];
export const categories: Category[] = [
 ['Electronics','MonitorSmartphone'],['Fashion','Shirt'],['Home & Living','Armchair'],['Online Shopping','ShoppingBag'],['Travel','Plane'],['Food & Dining','Utensils'],['Beauty & Personal Care','Sparkles'],['Automotive','CarFront'],['Software & Technology','Laptop'],['Financial Services','Landmark'],['Education','GraduationCap'],['Health & Wellness','HeartPulse'],['Local Services','Wrench']
].map(([name,icon])=>({name,icon}));
export const sampleReviews = [
 {id:'r1',reviewerId:'demo-jamie-r',name:'Jamie R.',initials:'JR',business:'Kestrel Audio Works',score:4,title:'The replacement was easier than expected',body:'One earcup stopped working after eight months. Support asked for a short video and arranged a replacement within four days. I would have preferred a repair, but the process was straightforward.',context:'Warranty experience · After 8 months'},
 {id:'r2',reviewerId:'demo-priya-s',name:'Priya S.',initials:'PS',business:'Vero Coffee Studio',score:5,title:'They helped me find the right roast',body:'I was getting a bitter cup with my usual settings. The team suggested a coarser grind and a different blend. Two weeks later, it is part of my morning routine.',context:'Purchase experience · After 2 weeks'},
 {id:'r3',reviewerId:'demo-morgan-t',name:'Morgan T.',initials:'MT',business:'Meridian Travel Goods',score:3,title:'A useful bag, with one frustrating detail',body:'Comfortable on a full commute and plenty of room for my laptop. The side pocket is too tight for my bottle, though. Worth checking the dimensions before ordering.',context:'Product experience · After 3 months'}
];
