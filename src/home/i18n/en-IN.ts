/** Locale boundary: add dictionaries here before enabling a language in the UI. */
export const locale = 'en-IN';
export const messages = {
 brand: 'VERITY', tagline: 'Know before you choose. Independent consumer research, built for India.',
 hero: {eyebrow:'India-first · Independent reviews',line1:'Know before',line2:'you choose.',description:'Research businesses, products, and services with customer reviews and side-by-side comparisons.'},
 search: {label:'Search businesses, categories, or websites',placeholder:'Try a business, category or website',submit:'Search',clear:'Clear search',suggestions:'Explore the sample directory',empty:'No sample matches. Try “coffee”, “audio” or “Bengaluru”.'},
 sections: {categories:'Explore by category',businesses:'Find businesses worth a closer look',products:'Look beyond the product description.',why:'What a verified purchase tells you'},
 sample:'Interactive preview · Fictional businesses, products and review data.',
 saved:'Saved on this device',unsaved:'Removed from saved items',
 futureTitle:'This part of VERITY is on its way.',futureBody:'You’re exploring a homepage preview. This destination isn’t built yet. No requests, reviews or website checks have been submitted.',
};
export const number = (value:number)=>new Intl.NumberFormat(locale).format(value);
export const rupees = (value:number)=>new Intl.NumberFormat(locale,{style:'currency',currency:'INR',maximumFractionDigits:0}).format(value);
