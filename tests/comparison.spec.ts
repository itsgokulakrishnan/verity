import {test,expect} from '@playwright/test';
const base='http://127.0.0.1:5174';

for(const width of [320,390,768,1024,1440,1920])test(`Business comparison fits ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:900});
 const errors:string[]=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto(`${base}/compare?businesses=sukoon-space,aangan-wares`);
 await expect(page.getByRole('heading',{level:1})).toHaveText('Compare before you choose.');
 await expect(page.locator('.bc-table-scroll')).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 if(width<=600)expect(await page.locator('.bc-table-scroll').evaluate(element=>element.scrollWidth>element.clientWidth)).toBe(true);
 expect(errors).toEqual([]);
});

test('comparison shows evidence, unavailable data, excerpts and differences without a winner',async({page})=>{
 await page.goto(`${base}/compare?businesses=sukoon-space,aangan-wares`);
 await expect(page.getByRole('columnheader',{name:/Sukoon Space Studio/})).toBeVisible();
 await expect(page.getByRole('columnheader',{name:/Aangan Daily Wares/})).toBeVisible();
 await expect(page.locator('.bc-rating-cell .v-review-count')).toHaveCount(2);
 await expect(page.locator('.bc-unavailable').first()).toBeVisible();
 await expect(page.locator('.bc-table')).toContainText('Evidence-supported reviews');
 await expect(page.locator('.bc-table')).toContainText('Not verified');
 await expect(page.locator('.bc-table')).toContainText('Not enough information');
 await expect(page.locator('.bc-summary')).toContainText('ratings range 4.5–4.6 / 5');
 const allRows=await page.locator('.bc-data-row').count();
 await page.getByRole('button',{name:'Show Differences'}).click();
 const differences=await page.locator('.bc-data-row').count();
 expect(differences).toBeGreaterThan(0);
 expect(differences).toBeLessThan(allRows);
 await page.getByRole('button',{name:'Show All'}).click();
 await expect(page.getByRole('row',{name:/Value for money/})).toContainText('Not enough information');
});

test('selection carries from homepage through discovery and into comparison',async({page})=>{
 await page.goto(base);
 await page.getByRole('checkbox',{name:'Compare Safar Everyday'}).check();
 await page.getByRole('button',{name:'Compare',exact:true}).click();
 await expect(page).toHaveURL(/\/compare\?businesses=safar-everyday/);
 await page.getByRole('banner').getByRole('link',{name:'VERITY home'}).click();
 await page.getByRole('button',{name:'Discover businesses',exact:true}).click();
 await expect(page).toHaveURL(/\/businesses$/);
 await expect(page.getByRole('checkbox',{name:'Compare Safar Everyday'})).toBeChecked();
 await page.getByLabel('Search businesses',{exact:true}).fill('Nayi Raah');
 await page.getByRole('checkbox',{name:'Compare Nayi Raah Outdoors'}).check();
 await page.getByRole('button',{name:'Compare selected'}).click();
 await expect(page).toHaveURL(/\/compare\?businesses=safar-everyday(%2C|,)nayi-raah/);
 await expect(page.getByRole('columnheader',{name:/Nayi Raah Outdoors/})).toBeVisible();
 await expect(page.locator('.bc-data-row').filter({hasText:'Overall customer rating'})).toContainText('Not yet rated');
});

test('category selection shares the tray and incompatible additions are blocked',async({page})=>{
 await page.goto(`${base}/categories/travel`);
 await page.getByRole('checkbox',{name:'Compare Safar Everyday'}).check();
 await page.getByRole('checkbox',{name:'Compare Nayi Raah Outdoors'}).check();
 await page.getByRole('button',{name:'Compare selected'}).click();
 await expect(page).toHaveURL(/\/compare\?businesses=safar-everyday,nayi-raah/);
 await page.getByRole('button',{name:'Replace Safar Everyday'}).click();
 const search=page.getByRole('textbox',{name:'Search businesses to compare'});
 await search.fill('Raag Audio');
 await expect(page.getByRole('button',{name:'Different category'})).toHaveCount(0);
 await expect(page.getByText('Travel businesses only')).toBeVisible();
});

test('replace, remove, save and share actions work',async({page})=>{
 await page.addInitScript(()=>{Object.defineProperty(navigator,'clipboard',{value:{writeText:async(value:string)=>{(window as unknown as {copied:string}).copied=value;}}});});
 await page.setViewportSize({width:390,height:844});
 await page.goto(`${base}/compare?businesses=safar-everyday`);
 await expect(page.getByText('Not enough businesses to compare yet')).toBeVisible();
 await page.getByRole('button',{name:'Replace Safar Everyday'}).click();
 await page.getByRole('textbox',{name:'Search businesses to compare'}).fill('Nayi Raah');
 await page.getByRole('button',{name:'Replace',exact:true}).click();
 await expect(page.locator('.bc-single-selection')).toContainText('Nayi Raah Outdoors');
 await page.getByRole('button',{name:'Remove Nayi Raah Outdoors'}).click();
 await expect(page.getByText('Start with a business')).toBeVisible();
 await page.getByRole('textbox',{name:'Search businesses to compare'}).fill('Sukoon Space');
 await page.getByRole('button',{name:'Add',exact:true}).click();
 await page.getByRole('textbox',{name:'Search businesses to compare'}).fill('Aangan Daily');
 await page.getByRole('button',{name:'Add',exact:true}).click();
 await page.getByRole('button',{name:'Save comparison'}).click();
 await expect(page.locator('.bc-status:not(.bc-share-status)')).toContainText('Comparison saved on this device');
 await page.getByRole('button',{name:'Share'}).click();
 await expect(page.locator('.bc-share-status')).toContainText('Comparison link copied');
 expect(decodeURIComponent(await page.evaluate(()=>(window as unknown as {copied:string}).copied))).toContain('/compare?businesses=sukoon-space,aangan-wares');
 const scroll=page.locator('.bc-table-scroll');
 expect(await scroll.evaluate(element=>element.scrollWidth>element.clientWidth)).toBe(true);
 expect(await page.locator('.bc-table thead th').first().evaluate(element=>getComputedStyle(element).position)).toBe('sticky');
 expect(await page.locator('.bc-table .bc-sticky-label').last().evaluate(element=>getComputedStyle(element).position)).toBe('sticky');
});
