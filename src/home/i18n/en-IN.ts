/** Locale boundary: add dictionaries here before enabling a language in the UI. */
export const locale = 'en-IN';
export const messages = {
 brand: 'VERITY', tagline: 'Know before you choose.',
 hero: {eyebrow:'A clearer way to choose',line1:'Your next choice.',line2:'A little more certain.',description:'Discover businesses, products and services through the experiences that matter. Built for the way India chooses.'},
 search: {label:'Search businesses, products, services or websites',placeholder:'Try a brand, product, service or website',submit:'Search',clear:'Clear search',suggestions:'Explore the sample directory',empty:'No sample matches. Try “coffee”, “audio” or “Bengaluru”.'},
 sections: {categories:'Where would you like to start?',businesses:'Get to know the business.',products:'Look beyond the product description.',why:'A rating is just the beginning.'},
 sample:'Interactive preview · Fictional businesses, products and review data.',
 saved:'Saved on this device',unsaved:'Removed from saved items',
 futureTitle:'This part of VERITY is on its way.',futureBody:'You’re exploring a homepage preview. This destination isn’t built yet. No requests, reviews or website checks have been submitted.',
};
export const number = (value:number)=>new Intl.NumberFormat(locale).format(value);
export const rupees = (value:number)=>new Intl.NumberFormat(locale,{style:'currency',currency:'INR',maximumFractionDigits:0}).format(value);
