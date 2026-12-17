import {test,expect,type Page} from '@playwright/test';

const base='http://127.0.0.1:5174';
const bodyText='The order arrived on the date shown and the team answered my question clearly. The item matched the description.';

async function useLiveDirectory(page:Page){
 await page.route('**/api/companies',route=>route.fulfill({
  status:200,
  contentType:'application/json',
  body:JSON.stringify([{
   slug:'northwind-studio',
   name:'Northwind Studio',
   domain:'northwind.example',
   category:'Home & Living',
   city:'Pune',
   mark:'NS',
   rating:4.2,
   review_count:34
  }])
 }));
}

async function completeToPreview(page:Page){
 await page.locator('.wr-business-option').first().click();
 await page.getByRole('button',{name:'Continue',exact:true}).click();
 await page.getByRole('button',{name:'Overall experience: 4 stars'}).click();
 await page.getByRole('button',{name:'Product or service quality: 5 stars'}).click();
 await page.getByRole('button',{name:'Continue',exact:true}).click();
 await page.getByLabel('Date of experience').fill('2026-12-10');
 await page.getByRole('button',{name:'Online',exact:true}).click();
 await page.getByLabel('Review title').fill('Clear updates and careful delivery');
 await page.getByLabel(/Your experience/).fill(bodyText);
 await page.getByRole('button',{name:'Continue',exact:true}).click();
 await page.getByRole('button',{name:'Continue',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Preview and submit'})).toBeVisible();
}

for(const width of [320,390,768,1024,1440,1920]){
 test(`write review fits ${width}px`,async({page})=>{
  await page.setViewportSize({width,height:1000});
  const errors:string[]=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(`${base}/write-a-review`);
  await expect(page.locator('.wr-directory-notice')).toBeVisible();
  expect(await page.locator('.wr-page').evaluate(element=>element.scrollWidth<=element.clientWidth)).toBe(true);
  expect(errors).toEqual([]);
 });
}

test('profile entry preselects the business and the five-step demo never claims publication',async({page})=>{
 const reviewPosts:string[]=[];
 page.on('request',request=>{if(request.url().includes('/api/reviews')&&request.method()==='POST')reviewPosts.push(request.url());});
 await page.goto(`${base}/write-a-review?company=raag-audio&rating=1`);
 await expect(page.locator('.wr-directory-notice')).toContainText('Fictional local businesses');
 await expect(page.getByText('Raag Audio',{exact:true}).first()).toBeVisible();
 await expect(page.getByRole('heading',{name:'Rate your experience'})).toBeVisible();
 await expect(page.getByText('1 out of 5 — Poor')).toBeVisible();
 await page.getByRole('group',{name:'Value for money rating'}).getByRole('button',{name:'Skip'}).click();
 await expect(page.getByRole('button',{name:'Skip'}).nth(1)).toHaveAttribute('aria-pressed','true');
 await page.getByRole('button',{name:'Continue',exact:true}).click();
 await page.getByLabel('Date of experience').fill('2026-12-10');
 await page.getByRole('button',{name:'In person',exact:true}).click();
 await page.getByLabel('Review title').fill('A useful everyday purchase');
 await page.getByLabel(/Your experience/).fill(bodyText);
 await page.getByLabel('What went well?').fill('Helpful support.');
 await page.getByLabel('What could be better?').fill('The package was delayed.');
 await page.locator('#wr-media-upload').setInputFiles({
  name:'item.svg',
  mimeType:'image/svg+xml',
  buffer:Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12"><rect width="12" height="12" fill="#047857"/></svg>')
 });
 await expect(page.locator('.wr-attachment-media img')).toBeVisible();
 await page.getByRole('button',{name:'Continue',exact:true}).click();
 await expect(page.getByText('Evidence can confirm a customer relationship.')).toBeVisible();
 await page.getByLabel('Order or booking reference').fill('ORDER-PRIVATE-123');
 await page.locator('#wr-evidence-upload').setInputFiles({
  name:'receipt.pdf',
  mimeType:'application/pdf',
  buffer:Buffer.from('%PDF-1.4 local preview')
 });
 await expect(page.getByText('receipt.pdf')).toBeVisible();
 await page.getByRole('button',{name:'Continue',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Preview and submit'})).toBeVisible();
 await expect(page.locator('.wr-review-preview')).not.toContainText('ORDER-PRIVATE-123');
 await expect(page.getByText(/file preview\(s\) and any order reference stay private/)).toBeVisible();
 await page.getByRole('checkbox').check();
 await page.getByRole('button',{name:'Complete demo preview'}).click();
 await expect(page.getByRole('heading',{name:'Your review preview is ready.'})).toBeVisible();
 await expect(page.getByText('No review was sent, published, or verified.')).toBeVisible();
 expect(reviewPosts).toEqual([]);
});

test('drafts resume from local storage without storing order references or attachments',async({page})=>{
 await page.goto(`${base}/write-a-review`);
 await expect(page.locator('.wr-directory-notice')).toBeVisible();
 await page.getByLabel('Business name or website URL').fill('Raag Audio');
 await page.locator('.wr-business-option').first().click();
 await page.getByRole('button',{name:'Continue',exact:true}).click();
 await page.getByRole('button',{name:'Overall experience: 3 stars'}).click();
 await page.getByRole('button',{name:'Continue',exact:true}).click();
 await page.getByLabel('Date of experience').fill('2026-12-11');
 await page.getByRole('button',{name:'Online',exact:true}).click();
 await page.getByLabel('Review title').fill('A useful first impression');
 await page.getByLabel(/Your experience/).fill(bodyText);
 await page.getByRole('button',{name:'Continue',exact:true}).click();
 await page.getByLabel('Order or booking reference').fill('PRIVATE-ORDER-456');
 await page.locator('#wr-evidence-upload').setInputFiles({
  name:'private-receipt.pdf',
  mimeType:'application/pdf',
  buffer:Buffer.from('%PDF-1.4 local preview')
 });
 await page.getByRole('button',{name:'Save draft'}).last().click();
 await expect(page.locator('.wr-step-card .wr-notice')).toContainText('Order references, consent and attachments were not saved');
 await page.reload();
 await expect(page.locator('.wr-draft-banner')).toBeVisible();
 await page.getByRole('button',{name:'Resume draft'}).click();
 await expect(page.getByRole('heading',{name:'Add optional evidence'})).toBeVisible();
 await expect(page.getByLabel('Order or booking reference')).toHaveValue('');
 await expect(page.locator('#wr-evidence-upload')).toHaveValue('');
 await expect(page.getByText('Draft restored. Files, order references and consent were not stored')).toBeVisible();
});

test('business add request continues to the shared request page with entered context',async({page})=>{
 await page.goto(`${base}/write-a-review`);
 await expect(page.locator('.wr-directory-notice')).toBeVisible();
 await page.getByLabel('Business name or website URL').fill('New local business');
 await page.getByRole('button',{name:'Request to add'}).click();
 await expect(page).toHaveURL(/\/request-business\?name=New\+local\+business/);
 await expect(page.getByLabel('Business name')).toHaveValue('New local business');
 await expect(page.getByText('No request service is connected.')).toBeVisible();
});

test('live directory submission stores ratings and review details but excludes private evidence',async({page})=>{
 await useLiveDirectory(page);
 let submitted:Record<string,unknown>|null=null;
 await page.route('**/api/reviews',async route=>{
  submitted=route.request().postDataJSON() as Record<string,unknown>;
  await route.fulfill({status:201,contentType:'application/json',body:JSON.stringify({id:17,company_slug:'northwind-studio',rating:4,title:'Clear updates and careful delivery'})});
 });
 await page.goto(`${base}/write-a-review`);
 await expect(page.locator('.wr-business-option').first()).toContainText('Northwind Studio');
 await completeToPreview(page);
 await page.getByRole('button',{name:'Edit evidence details'}).click();
 await page.getByLabel('Order or booking reference').fill('DO-NOT-SEND-THIS');
 await page.getByRole('button',{name:'Continue',exact:true}).click();
 await page.getByLabel('Public reviewer name').fill('Riya');
 await page.getByRole('checkbox').check();
 await page.getByRole('button',{name:'Submit review'}).click();
 await expect(page.getByRole('heading',{name:'Thank you for sharing your experience.'})).toBeVisible();
 await expect(page.getByText('It is not marked as purchase-verified')).toBeVisible();
 expect(submitted).not.toBeNull();
 expect(submitted).toMatchObject({
  companySlug:'northwind-studio',
  reviewerName:'Riya',
  rating:4,
  purchaseChannel:'online',
  aspectRatings:{quality:5}
 });
 expect(submitted).not.toHaveProperty('orderReference');
 expect(submitted).not.toHaveProperty('mediaFiles');
 expect(submitted).not.toHaveProperty('evidenceFiles');
});

test('backend submission errors stay visible and do not become success',async({page})=>{
 await useLiveDirectory(page);
 await page.route('**/api/reviews',route=>route.fulfill({
  status:503,
  contentType:'application/json',
  body:JSON.stringify({error:'Review service unavailable.'})
 }));
 await page.goto(`${base}/write-a-review`);
 await completeToPreview(page);
 await page.getByRole('checkbox').check();
 await page.getByRole('button',{name:'Submit review'}).click();
 await expect(page.getByRole('alert')).toContainText('Review service unavailable.');
 await expect(page.getByRole('heading',{name:'Preview and submit'})).toBeVisible();
 await expect(page.getByText('Thank you for sharing your experience.')).toHaveCount(0);
});
