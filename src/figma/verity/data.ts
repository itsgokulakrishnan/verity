export const categories = [
  { id: 'shopping', name: 'Shopping', icon: 'bag', tint: 'bg-violet-100 text-violet-800', subs: ['Online marketplaces', 'Fashion & accessories'], lead: 'Compare places to shop, from everyday finds to independent brands.' },
  { id: 'travel', name: 'Travel', icon: 'plane', tint: 'bg-blue-100 text-blue-800', subs: ['Travel bookings', 'Tours & stays'], lead: 'See how bookings, changes and support worked for other travellers.' },
  { id: 'finance', name: 'Finance', icon: 'bank', tint: 'bg-emerald-100 text-emerald-800', subs: ['Personal finance', 'Payments'], lead: 'Understand the customer experience behind financial services.' },
  { id: 'technology', name: 'Technology', icon: 'screen', tint: 'bg-orange-100 text-orange-800', subs: ['Electronics', 'Digital services'], lead: 'Research the service, delivery and support behind technology brands.' },
  { id: 'home', name: 'Home & Living', icon: 'home', tint: 'bg-pink-100 text-pink-800', subs: ['Furniture & décor', 'Home services'], lead: 'Learn what to expect before furnishing or caring for your home.' },
  { id: 'wellness', name: 'Health & Wellness', icon: 'heart', tint: 'bg-lime-100 text-lime-900', subs: ['Everyday wellness', 'Fitness services'], lead: 'Read customer experiences about service, not medical advice.' },
]
type Category = typeof categories[number]
export type Business = { id: string; name: string; category: string; sub: string; city: string; site: string; mark: string; tint: string; verified: boolean; description: string }
const businessRows: [string, string, string, number, string, string, string, boolean, string][] = [
  ['kaaru','Kaaru Market','shopping',0,'Bengaluru','KM','bg-[#eedfff] text-[#522e83]',true,'An online marketplace for homeware, stationery and gifts by independent Indian makers.'],
  ['loom','Loom Lane','shopping',1,'Jaipur','LL','bg-[#ffeadb] text-[#8d421b]',true,'A Jaipur-based label offering everyday cotton clothing and hand-finished accessories.'],
  ['mitti','Mitti & More','shopping',0,'Delhi','MM','bg-[#dcf2e7] text-[#205d49]',true,'An online store for everyday essentials and small-batch gifts.'],
  ['gul','Gul Studio','shopping',1,'Mumbai','GS','bg-[#ffe3ee] text-[#872950]',false,'An independent shop for bags and accessories.'],
  ['raasta','Raasta Trips','travel',0,'Pune','RT','bg-[#dfe9ff] text-[#213b90]',true,'An online booking service for domestic breaks, stays and rail itineraries.'],
  ['safar','Safar Stories','travel',1,'Delhi','SS','bg-[#ffecd9] text-[#804617]',false,'A small operator offering guided weekend trips across northern India.'],
  ['nivesh','Nivesh Desk','finance',0,'Mumbai','ND','bg-[#def2d9] text-[#325b25]',true,'A personal budgeting service with expense tracking and planning tools.'],
  ['rupee','Rupee Relay','finance',1,'Bengaluru','RR','bg-[#dcebff] text-[#254481]',false,'A payment-tracking service for independent sellers.'],
  ['byte','Byte Bazar','technology',0,'Hyderabad','BB','bg-[#172343] text-white',true,'An online retailer for refurbished laptops and everyday electronics.'],
  ['cloud','Cloud Kosh','technology',1,'Pune','CK','bg-[#ebdfff] text-[#543581]',true,'A cloud storage and document-sharing service for small teams.'],
  ['aangan','Aangan Living','home',0,'Jaipur','AL','bg-[#fce6d8] text-[#754426]',true,'A furniture and décor studio with delivery across selected Indian cities.'],
  ['ghar','Ghar Saaf','home',1,'Delhi','GS','bg-[#dff2e8] text-[#245d4a]',false,'A booking service for home cleaning in the Delhi NCR region.'],
  ['neem','Neem & Nadi','wellness',0,'Mumbai','NN','bg-[#e8f0d5] text-[#3f5d2b]',true,'An online store selling everyday wellness and self-care essentials.'],
  ['saans','Saans Studio','wellness',1,'Bengaluru','SS','bg-[#ffe8ed] text-[#7c3647]',false,'A studio offering online and in-person mobility and breathing classes.'],
]
export const businesses: Business[] = businessRows.map(([id,name,category,sub,city,mark,tint,verified,description]) => ({id,name,category,sub: categories.find(c => c.id === category)!.subs[sub],city,site:`${id === 'kaaru' ? 'kaarumarket' : name.toLowerCase().replace(/[^a-z]/g, '')}.example`,mark,tint,verified,description}))
export const dimensions = ['Quality', 'Value for money', 'Delivery', 'Customer support', 'Refunds'] as const
export type Media = { name:string; url:string; kind:'image' | 'video' }
export type Review = {
  id:string; business:string; name:string; title:string; body:string; rating:number; date:string; posted:number
  scores: Record<string, number>; evidence?: 'verified' | 'pending'; strength?:string; issue?:string
  response?: string; resolved?:boolean; update?:string; media?:Media[]
}
const daysAgo = (days:number) => Date.now() - days * 86400000
export const dateInput = (t = Date.now()) => {
  const d = new Date(t)
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
}
export const presentDate = (v:string | number) => new Date(typeof v === 'string' ? `${v}T12:00:00` : v).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })
const voices = ['Ananya S.', 'Rohan M.', 'Meera K.', 'Dev P.', 'Priya N.', 'Arjun R.', 'Neha A.', 'Ishaan B.']
const observations: Record<string,[string,string,string,string,string,string]> = {
  shopping:['Looks just like the listing','The colours matched the photos, and the packaging held up well on the way to Bengaluru.','Accurate listings','The return took longer than expected','The item was collected promptly, but I had to follow up twice before the refund reached my UPI account.','Refund delays'],
  travel:['The booking details were clear','I could see the full cost up front, and the confirmation included useful check-in instructions.','Clear booking details','Hard to reach support while travelling','I needed to move my booking by a day. The email response came after I had already made other arrangements.','Slow support'],
  finance:['Easy to see what I was spending','The transaction breakdown made sense and I could export the records without contacting support.','Clear transaction records','A verification delay','The document status did not change for several days. A support reply eventually explained what was missing.','Verification delays'],
  technology:['Setup was straightforward','The instructions were clear and I was up and running the same evening. The pricing matched what I saw at checkout.','Easy setup','Slow replacement response','I shared the order details and described the issue. It took two follow-ups to get a clear next step.','Slow support'],
  home:['Good finish and careful handling','Everything arrived in good condition. The team was careful with the narrow staircase and called ahead.','Careful handling','The time slot changed twice','I planned the afternoon around the arrival time, but only heard about the change after checking in.','Scheduling delays'],
  wellness:['Easy to fit into my routine','The information was clear before I paid and I did not have to hunt for instructions after checkout.','Clear instructions','Cancellation could be clearer','I could not find the cancellation steps in the confirmation, so I had to wait for a reply before I knew what to do.','Unclear cancellation'],
}
const samplePhoto: Media = { name:'Illustrative photo: Kaaru order packaging',kind:'image',url:`data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420"><rect width="640" height="420" fill="#e4ded0"/><ellipse cx="334" cy="325" rx="183" ry="32" fill="#c9ba9e"/><path d="M180 163l168-53 114 65-159 62z" fill="#dab47d"/><path d="M180 163v111l123 56v-93z" fill="#b68657"/><path d="M303 237v93l159-67v-88z" fill="#c99b65"/><path d="m240 144 120 71v36l24-10v-37l-118-68z" fill="#eed7ad"/><rect x="367" y="229" width="61" height="29" rx="2" transform="rotate(-22 367 229)" fill="#faf4df"/></svg>')}` }
const staticSeed: Review[] = businesses.flatMap((b, i) => {
  const o = observations[b.category]
  const count = b.verified ? 5 + i%4 : 1 + i%2
  return Array.from({ length:count }, (_,j) => {
    const negative = j === 1 || (j === 4 && i % 2 === 0)
    const rating = negative ? (i+j)%3+2 : 5 - ((i+j)%4 === 2 ? 1 : 0)
    const date = dateInput(daysAgo(i + j*4 + 5))
    return { id:`${b.id}-${j+1}`, business:b.id, name:voices[(i+j)%voices.length], title:o[negative?3:0], body:o[negative?4:1], rating, date, posted:daysAgo(i+j*4+1),
      scores:{ Quality:negative?4:rating, 'Value for money':rating, ...(['shopping','technology','home','wellness'].includes(b.category) ? {Delivery:negative ? 3 : 5} : {}), 'Customer support':negative?2:5, ...(negative && b.category === 'shopping' ? {Refunds:j===1?3:2} : {}) },
      evidence:b.verified && (j%3 !== 2) ? 'verified' as const : undefined, strength:negative ? undefined : o[2], issue:negative ? o[5] : undefined,
      response:negative && j===1 && b.verified ? 'Thank you for flagging this. Our support team followed up privately to confirm the next steps.' : undefined,
      resolved:negative && j===1 && b.verified ? i%3===0 : undefined,
      update:negative && j===1 && b.verified && i%3===0 ? 'Support got back to me and I’ve confirmed the issue is resolved. I’ve kept my original rating because it reflects the initial experience.' : undefined,
      media:i===0 && j===0 ? [samplePhoto] : undefined,
    }
  })
})
export let seed: Review[] = staticSeed

  type LiveCompany = {
    slug?: string
    id?: string | number
    name?: string
    company_name?: string
    domain?: string
    category?: string
    city?: string
    location?: string
    description?: string
    rating?: number | string | null
    review_count?: number | string
    reviews?: number | string
    verified_review_count?: number | string
    verifiedReviewCount?: number | string
    claimed?: boolean
    verified?: boolean
    mark?: string
  }

  type LiveReview = {
    id?: string | number
    company_slug?: string
    reviewer_name?: string
    name?: string
    rating?: number | string
    title?: string
    body?: string
    experience_type?: string
    experience_date?: string | null
    created_at?: string
    verification_status?: string
    aspect_ratings?: string | Record<string, number>
    public_media?: string | Array<{url:string;type?:string;alt?:string;visibility?:string}>
  }

  function exportCategory(category:string) {
    const value = category.toLowerCase()
    if (value.includes('home') || value.includes('living') || value.includes('furniture')) return 'home'
    if (value.includes('electronic') || value.includes('technology') || value.includes('software')) return 'technology'
    if (value.includes('finance') || value.includes('payment') || value.includes('insurance')) return 'finance'
    if (value.includes('travel') || value.includes('hospitality')) return 'travel'
    if (value.includes('health') || value.includes('wellness') || value.includes('fitness')) return 'wellness'
    return 'shopping'
  }

  function exportSubcategory(category:string) {
    const c = getCategory(exportCategory(category))
    return c?.subs[0] || category
  }

  export async function hydrateLiveVerityData() {
    try {
      const [companyResponse, reviewResponse] = await Promise.all([
        fetch('/api/companies'),
        fetch('/api/reviews?limit=50'),
      ])
      if (!companyResponse.ok || !reviewResponse.ok) return false

      const liveCompanies = await companyResponse.json() as LiveCompany[]
      const liveReviews = await reviewResponse.json() as LiveReview[]

      if (Array.isArray(liveCompanies) && liveCompanies.length) {
        const liveBusinesses: Business[] = liveCompanies.map((company, index) => {
          const name = String(company.name || company.company_name || 'Listed business')
          const slug = String(company.slug || company.id || `business-${index + 1}`)
          const category = String(company.category || 'Shopping')
          const city = String(company.city || company.location || 'India')
          const domain = String(company.domain || '')
          const tintOptions = [
            'bg-[#eedfff] text-[#522e83]',
            'bg-[#dcecf5] text-[#254481]',
            'bg-[#dcf2e7] text-[#205d49]',
            'bg-[#ffe3ee] text-[#872950]',
          ]
          return {
            id: slug,
            name,
            category: exportCategory(category),
            sub: exportSubcategory(category),
            city,
            site: domain,
            mark: String(company.mark || name.split(/\s+/).map(part => part[0]).join('')).slice(0, 2).toUpperCase(),
            tint: tintOptions[index % tintOptions.length],
            verified: Boolean(company.claimed || company.verified),
            description: String(company.description || 'Independent business profile and customer experience information.'),
          }
        })
        businesses.splice(0, businesses.length, ...liveBusinesses)
      }

      if (Array.isArray(liveReviews) && liveReviews.length) {
        const liveSeed: Review[] = liveReviews.map((review, index) => {
          let aspectScores: Record<string, number> = {}
          if (typeof review.aspect_ratings === 'string') {
            try { aspectScores = JSON.parse(review.aspect_ratings) as Record<string, number> } catch {}
          } else if (review.aspect_ratings && typeof review.aspect_ratings === 'object') {
            aspectScores = review.aspect_ratings
          }
          const scores: Record<string, number> = {}
          if (aspectScores.quality) scores.Quality = Number(aspectScores.quality)
          if (aspectScores.value) scores['Value for money'] = Number(aspectScores.value)
          if (aspectScores.delivery) scores.Delivery = Number(aspectScores.delivery)
          if (aspectScores.support) scores['Customer support'] = Number(aspectScores.support)
          if (aspectScores.refund) scores.Refunds = Number(aspectScores.refund)

          let media: Media[] | undefined
          let publicMedia: LiveReview['public_media']
          publicMedia = review.public_media
          if (typeof publicMedia === 'string') {
            try { publicMedia = JSON.parse(publicMedia) as Array<{url:string;type?:string;alt?:string;visibility?:string}> } catch { publicMedia = undefined }
          }
          if (Array.isArray(publicMedia)) {
            media = publicMedia
              .filter(item => item.visibility === 'public' && typeof item.url === 'string')
              .map(item => ({ name: item.alt || 'Customer-shared media', url: item.url, kind: item.type === 'video' ? 'video' : 'image' }))
          }

          const dateValue = review.experience_date || review.created_at || ''
          const posted = review.created_at ? Date.parse(review.created_at) : Date.now() - index * 86400000
          return {
            id: String(review.id || `live-review-${index + 1}`),
            business: String(review.company_slug || ''),
            name: String(review.reviewer_name || review.name || 'Anonymous reviewer'),
            title: String(review.title || 'Customer experience'),
            body: String(review.body || ''),
            rating: Number(review.rating) || 0,
            date: dateValue ? dateValue.slice(0, 10) : dateInput(posted),
            posted: Number.isFinite(posted) ? posted : Date.now() - index * 86400000,
            scores,
            evidence: review.verification_status === 'verified' ? 'verified' : undefined,
            media,
          }
        })
        seed = liveSeed
      }
      return true
    } catch {
      return false
    }
  }
export const getCategory = (id:string): Category | undefined => categories.find(c => c.id === id)
export const getBusiness = (id:string) => businesses.find(b => b.id === id)
export const businessLink = (id:string, tab='overview') => `#/business/${id}${tab === 'overview' ? '' : `/${tab}`}`
export const categoryLink = (id:string, sub='') => `#/categories/${id}${sub ? `?sub=${encodeURIComponent(sub)}` : ''}`
export const searchLink = (q:string) => `#/search${q ? `?q=${encodeURIComponent(q)}` : ''}`
export const writeLink = (id:string) => `#/write${id ? `?business=${id}` : ''}`
export const normalise = (s:string) => {
  const term=s.toLowerCase().trim().replace(/^https?:\/\//,'').replace(/^www\./,'')
  return /^[^\s/]+\.[a-z]+(?:[/?#]|$)/.test(term) ? term.split(/[/?#]/)[0] : term
}
export function matches(b:Business, query:string) {
  const words = normalise(query).split(/\s+/)
  return words.every(w => `${b.name} ${b.site} ${b.city} ${b.sub} ${getCategory(b.category)?.name}`.toLowerCase().includes(w))
}
export function stats(reviews:Review[]) {
  const count = reviews.length, average = (list:number[]) => list.length ? list.reduce((a,b) => a+b,0)/list.length : null
  const tally = (key:'issue' | 'strength') => {
    const result:Record<string,number> = {}
    reviews.forEach(r => {const val=r[key]; if(val) result[val]=(result[val]||0)+1})
    return Object.entries(result).sort((a,b)=>b[1]-a[1])
  }
  return { count, rating:average(reviews.map(r=>r.rating)), evidence:reviews.filter(r=>r.evidence==='verified').length,
    dimensions:dimensions.map(label => { const values=reviews.flatMap(r=>r.scores[label] ? [r.scores[label]] : []); return {label,value:average(values),count:values.length} }),
    distribution:[5,4,3,2,1].map(n=> ({rating:n,count:reviews.filter(r=>r.rating===n).length})),
    strengths:tally('strength'), issues:tally('issue'), resolved:reviews.filter(r=>r.resolved===true).length, responded:reviews.filter(r=>r.response).length,
    recent:Math.max(0,...reviews.map(r=>r.posted)),
  }
}
export const ratingText = (n:number|null) => n === null ? 'Not rated' : n.toFixed(1)
export type Store = {
  reviews:Review[]; saved:string[]; compared:string[]; votes:string[]; recent:string[]
  suggest?:(q:string)=>{label:string;detail:string;href:string;icon:string}[]
  save:(id:string)=>void; compare:(id:string)=>void; vote:(id:string)=>void; remember:(q:string)=>void; clearRecent:()=>void
}
export const forBusiness = (s:Store, id:string) => s.reviews.filter(r=>r.business===id)
