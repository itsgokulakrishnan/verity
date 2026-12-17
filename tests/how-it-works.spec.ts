import {test,expect} from '@playwright/test';

const base='http://127.0.0.1:5174';

for(const width of [320,375,390,768,1024,1440,1920]){
 test(`How VERITY works fits ${width}px`,async({page})=>{
  await page.setViewportSize({width,height:1000});
  const errors:string[]=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(`${base}/how-it-works`);
  await expect(page.getByRole('heading',{level:1})).toHaveText(/Better information\.\s*Better decisions\./);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  expect(errors).toEqual([]);
 });
}

test('explains each consumer step with sample business, reviews and comparison UI',async({page})=>{
 const apiRequests:string[]=[];
 page.on('request',request=>{if(request.url().includes('/api/'))apiRequests.push(request.url());});
 await page.goto(`${base}/how-it-works`);
 await expect(page.locator('.hiw-hero-preview')).toContainText('Raag Audio');
 await expect(page.locator('.hiw-search-preview')).toContainText('Search suggestions and this result are examples');
 await expect(page.locator('.hiw-review-list')).toContainText('Fictional examples');
 await expect(page.locator('.hiw-privacy-preview')).toContainText('files are not uploaded or verified');
 await expect(page.locator('.hiw-compare-preview')).toContainText('Sukoon Space Studio');
 await expect(page.locator('.hiw-composer-preview li')).toHaveCount(5);
 await expect(page.getByRole('heading',{name:'Clear signals. Independent perspectives.'})).toBeVisible();
 expect(apiRequests).toEqual([]);
});

test('search, comparison, FAQ and final calls to action navigate accessibly',async({page})=>{
 await page.goto(`${base}/how-it-works`);
 await page.locator('#v-search-input').fill('Raag Audio');
 await page.getByRole('button',{name:'Submit search'}).click();
 await expect(page).toHaveURL(/\/search\?q=Raag\+Audio/);
 await page.goto(`${base}/how-it-works`);
 await page.getByRole('link',{name:'Open this sample comparison'}).click();
 await expect(page).toHaveURL(/\/compare\?businesses=sukoon-space,aangan-wares/);
 await page.goto(`${base}/how-it-works`);
 const faq=page.getByText('What does a verified-purchase label tell me?',{exact:true});
 await faq.click();
 await expect(page.locator('.hiw-faq-list details').first()).toHaveAttribute('open','');
 await expect(page.locator('.hiw-faq-list details').first()).toContainText('does not confirm that every statement');
 await page.getByRole('link',{name:'Explore businesses',exact:true}).last().click();
 await expect(page).toHaveURL(`${base}/businesses`);
});
