import {test,expect} from '@playwright/test';

const base='http://127.0.0.1:5174';

for(const width of [320,375,390,768,1024,1440,1920]){
 test(`request business fits ${width}px`,async({page})=>{
  await page.setViewportSize({width,height:1000});
  const errors:string[]=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(`${base}/request-business`);
  await expect(page.getByRole('heading',{name:'Can’t find a business?'})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  expect(errors).toEqual([]);
 });
}

test('prefills a website, finds an existing directory listing, and opens it',async({page})=>{
 await page.goto(`${base}/request-business?url=raagaudio.example`);
 await expect(page.getByLabel('Business website URL')).toHaveValue('https://raagaudio.example');
 await expect(page.getByLabel('Business name')).toHaveValue('Raag Audio');
 await expect(page.locator('.rb-match-heading')).toContainText('Existing business found');
 await page.getByRole('button',{name:'View matching business'}).click();
 await expect(page).toHaveURL(/\/businesses\?q=Raag%20Audio/);
 await expect(page.getByRole('heading',{name:'Discover businesses'})).toBeVisible();
});

test('validates required fields and saves a name-only request locally',async({page})=>{
 const posts:string[]=[];
 page.on('request',request=>{if(request.method()==='POST')posts.push(request.url());});
 await page.goto(`${base}/request-business`);
 await page.getByRole('button',{name:'Submit Request'}).click();
 await expect(page.getByRole('alert')).toContainText('Enter the business name.');
 await page.getByLabel('Business name').fill('Northwind Workshop');
 await page.getByRole('button',{name:'Submit Request'}).click();
 await expect(page.getByRole('alert')).toContainText('Choose the business category.');
 await page.locator('#rb-category').selectOption({label:'Electronics'});
 await page.getByRole('button',{name:'Submit Request'}).click();
 await expect(page.getByRole('alert')).toContainText('Choose Online, Physical store, or Both.');
 await page.getByRole('radio',{name:'Online'}).check();
 await page.getByLabel('Additional information').fill('Independent local electronics repair shop');
 await page.getByRole('button',{name:'Submit Request'}).click();
 await expect(page.getByRole('status')).toContainText('saved in your browser for demonstration only');
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('verity:business-add-requests:v1')||'[]'));
 expect(saved).toHaveLength(1);
 expect(saved[0]).toMatchObject({
  name:'Northwind Workshop',
  domain:'',
  category:'electronics',
  businessType:'online',
  details:'Independent local electronics repair shop'
 });
 expect(posts).toEqual([]);
 await page.reload();
 await page.getByLabel('Business name').fill('Northwind Workshop');
 await expect(page.getByText('Request already pending',{exact:true})).toBeVisible();
});

test('offers similar sample businesses and preserves search entry context',async({page})=>{
 await page.goto(`${base}/request-business?name=Raag`);
 await expect(page.locator('.rb-suggestions')).toContainText('Possible matches');
 await expect(page.getByText('Raag Audio',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Use details'}).click();
 await expect(page.getByLabel('Business website URL')).toHaveValue('https://raagaudio.example');
 await expect(page.locator('#rb-category')).toHaveValue('electronics');
});
