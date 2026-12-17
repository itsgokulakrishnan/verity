import {test,expect} from '@playwright/test';

const base='http://127.0.0.1:5174';

for(const width of [320,375,390,768,1024,1440,1920])test(`Search results fits ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:1000});
 const errors:string[]=[];
 page.on('pageerror',error=>errors.push(error.message));
 await page.goto(`${base}/search?q=interior%20designers%20in%20Pune`);
 await expect(page.getByRole('heading',{level:1})).toHaveText('Find the experience behind the name.');
 await expect(page.locator('.sr-result')).toHaveCount(1);
 await expect(page.locator('.sr-result h3')).toContainText('Sukoon Space Studio');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 expect(errors).toEqual([]);
 if([390,1440].includes(width))await page.screenshot({path:`/tmp/verity-search-${width}.png`,fullPage:true});
});

test('searches names, websites, categories, locations and customer-reported details',async({page})=>{
 await page.goto(`${base}/search?q=interior%20designers%20in%20Pune`);
 await expect(page.locator('.sr-result h3')).toContainText('Sukoon Space Studio');
 await expect(page.locator('.sr-result mark').first()).toContainText('Interior');
 await expect(page.locator('.sr-customer-notes')).toContainText('Project timelines can shift');
 await page.goto(`${base}/search?q=https%3A%2F%2Fraagaudio.example%2Fproducts`);
 await expect(page.locator('.sr-result h3')).toContainText('Raag Audio');
 await page.goto(`${base}/search?q=top-rated%20travel%20agencies`);
 await expect(page.locator('.sr-result h3').first()).toContainText('Pahad Slow Stays');
 await expect(page.locator('.sr-category-results')).toContainText('Travel');
 await page.goto(`${base}/search?q=interior%20designers%20in%20Bangalore`);
 await page.locator('.sr-tabs').getByRole('button',{name:/Businesses/}).click();
 await expect(page.getByRole('heading',{name:'No matching results yet'})).toBeVisible();
});

test('tabs, filters, sorting and pagination stay in the URL',async({page})=>{
 await page.goto(`${base}/search?q=travel`);
 await expect(page.locator('.sr-result')).toHaveCount(3);
 await page.locator('.sr-tabs').getByRole('button',{name:/Categories/}).click();
 await expect(page).toHaveURL(/tab=categories/);
 await expect(page.locator('.sr-result')).toHaveCount(0);
 await expect(page.locator('.sr-category-results a').first()).toContainText('Travel');
 await page.locator('.sr-tabs').getByRole('button',{name:/Businesses/}).click();
 await page.getByLabel('Sort search results').selectOption('highest');
 await expect(page.locator('.sr-result h3').first()).toContainText('Pahad Slow Stays');
 await page.locator('#search-desktop-category').selectOption('Travel & Stays');
 await page.locator('#search-desktop-location').selectOption('Dehradun');
 await page.locator('#search-desktop-evidence').selectOption('80');
 await expect(page.locator('.sr-result')).toHaveCount(1);
 await expect(page.locator('.sr-result h3')).toContainText('Pahad Slow Stays');
 await expect(page).toHaveURL(/category=Travel\+%26\+Stays/);
 await expect(page).toHaveURL(/location=Dehradun/);
 await expect(page).toHaveURL(/evidence=80/);
 await page.reload();
 await expect(page.locator('.sr-result')).toHaveCount(1);
 await expect(page.locator('#search-desktop-location')).toHaveValue('Dehradun');
});

test('search submissions announce loading skeletons before results update',async({page})=>{
 await page.goto(`${base}/search?q=Raag`);
 await page.getByRole('combobox',{name:'Search businesses, categories, or websites'}).fill('Malnad');
 await page.getByRole('button',{name:'Submit search'}).click();
 await expect(page.locator('.sr-skeleton')).toHaveCount(3);
 await expect(page.locator('.sr-skeleton')).toHaveCount(0);
 await expect(page.locator('.sr-result h3')).toContainText('Malnad Coffee Collective');
});

test('autocomplete, recent searches and shared navigation reach search results',async({page})=>{
 await page.goto(base);
 const homeSearch=page.getByRole('combobox',{name:'Search businesses, categories, or websites'});
 await homeSearch.fill('Raag');
 await homeSearch.press('ArrowDown');
 await homeSearch.press('Enter');
 await expect(page).toHaveURL(/\/search\?q=Raag%20Audio&tab=businesses/);
 await expect(page.locator('.sr-result h3')).toContainText('Raag Audio');
 await expect(page.getByRole('heading',{name:'Recent searches'})).toHaveCount(0);
 await page.goto(`${base}/search`);
 await expect(page.getByRole('heading',{name:'Recent searches'})).toBeVisible();
 await page.getByRole('region',{name:'Recent searches'}).getByRole('button',{name:'Raag Audio'}).click();
 await expect(page).toHaveURL(/\/search\?q=Raag%20Audio/);
 await expect(page.locator('.sr-result')).toHaveCount(1);
 await expect(page.getByRole('heading',{name:'Raag Audio',exact:true})).toBeVisible();

 await page.goto(`${base}/businesses`);
 await page.getByRole('link',{name:'Search businesses and categories'}).click();
 await expect(page).toHaveURL(`${base}/search`);
 await page.goto(`${base}/businesses`);
 await page.getByLabel('Search businesses',{exact:true}).fill('Malnad');
 await page.getByRole('button',{name:'Search',exact:true}).click();
 await expect(page).toHaveURL(/\/search\?q=Malnad&tab=businesses/);
 await expect(page.locator('.sr-result h3')).toContainText('Malnad Coffee Collective');

 await page.goto(`${base}/categories/travel`);
 await page.getByRole('button',{name:'Search',exact:true}).click();
 await expect(page).toHaveURL(/\/search\?q=Travel&tab=businesses/);
 await expect(page.locator('.sr-result')).toHaveCount(3);
});

test('mobile filter drawer, save, compare, invalid and empty states work',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto(`${base}/search?q=audio`);
 await page.locator('.sr-tabs').getByRole('button',{name:/Businesses/}).click();
 await page.getByRole('button',{name:'Filters'}).click();
 await page.locator('#search-mobile-evidence').selectOption('100');
 await page.getByRole('button',{name:'Show 0 businesses'}).click();
 await expect(page.getByRole('heading',{name:'No matching results yet'})).toBeVisible();
 await page.goto(`${base}/search?q=Home%20%26%20Living`);
 await page.getByRole('button',{name:'Save Sukoon Space Studio'}).click();
 await expect(page.getByRole('button',{name:'Unsave Sukoon Space Studio'})).toHaveAttribute('aria-pressed','true');
 await page.getByRole('button',{name:'Compare',exact:true}).first().click();
 await page.getByRole('button',{name:'Compare',exact:true}).first().click();
 await expect(page.getByRole('button',{name:'Compare selected',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Compare selected',exact:true}).click();
 await expect(page).toHaveURL(/\/compare\?businesses=/);

 await page.goto(`${base}/search?q=https%3A%2F%2F`);
 await expect(page.getByRole('heading',{name:'Check the search you entered'})).toBeVisible();
 await page.goto(`${base}/search?q=not-a-real-business`);
 await expect(page.getByRole('heading',{name:'No matching results yet'})).toBeVisible();
 await page.getByRole('button',{name:'Request to add a business'}).click();
 await expect(page).toHaveURL(/\/request-business\?name=not-a-real-business/);
 await expect(page.getByRole('heading',{name:'Can’t find a business?'})).toBeVisible();
 await expect(page.getByLabel('Business name')).toHaveValue('not-a-real-business');
});
