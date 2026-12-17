import {test,expect} from '@playwright/test';

const base='http://127.0.0.1:5174';

for(const width of [320,390,768,1024,1440]){
 test(`consumer authentication fits ${width}px`,async({page})=>{
  await page.setViewportSize({width,height:900});
  const errors:string[]=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(`${base}/login`);
  await expect(page.getByRole('heading',{name:'Welcome back'})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  expect(errors).toEqual([]);
 });
}

test('sign in validates email and password without claiming authentication',async({page})=>{
 await page.goto(`${base}/login`);
 await page.getByLabel('Email address').fill('reader@example.com');
 await page.locator('#va-password').fill('correct horse battery');
 await page.getByRole('button',{name:'Show password'}).click();
 await expect(page.locator('#va-password')).toHaveAttribute('type','text');
 await page.getByRole('button',{name:'Sign in',exact:true}).click();
 await expect(page.getByRole('alert')).toContainText('Sign-in is not configured');
 await expect(page.getByRole('alert')).toContainText('credentials were not sent');
 await page.getByRole('button',{name:'Continue with Google'}).click();
 await expect(page.getByRole('status')).toContainText('Google sign-in is not configured');
});

test('OTP preview clearly states no code was sent and cannot be verified',async({page})=>{
 await page.goto(`${base}/login`);
 await page.getByRole('button',{name:'Sign in with a one-time code'}).click();
 await page.getByRole('button',{name:'Mobile'}).click();
 await expect(page.getByText('+91')).toBeVisible();
 await page.getByLabel('Mobile number').fill('9876543210');
 await page.getByRole('button',{name:'Continue with a code'}).click();
 await expect(page.getByRole('status')).toContainText('No code was sent');
 await expect(page.getByLabel('6-digit verification code')).toBeVisible();
 await expect(page.getByRole('button',{name:/Resend unavailable/})).toBeDisabled();
 await page.getByLabel('6-digit verification code').fill('123456');
 await page.getByRole('button',{name:'Verify code'}).click();
 await expect(page.getByRole('alert')).toContainText('OTP verification is not configured');
});

test('sign up validates fields, shows password strength and requires consent',async({page})=>{
 await page.goto(`${base}/signup`);
 await page.getByLabel('Full name').fill('Riya Sharma');
 await page.getByLabel('Email address').fill('riya@example.com');
 await page.locator('#va-signup-password').fill('short');
 await expect(page.getByText('Password strength: Needs work')).toBeVisible();
 await page.locator('#va-signup-password').fill('Ameaningful1');
 await expect(page.getByText('Password strength: Strong')).toBeVisible();
 await expect(page.getByRole('checkbox')).not.toBeChecked();
 await page.getByRole('checkbox').check();
 await page.getByRole('button',{name:'Create account'}).click();
 await expect(page.getByRole('alert')).toContainText('No account was created');
 await expect(page.getByRole('alert')).toContainText('no message was sent');
 await expect(page.getByRole('link',{name:'Sign in',exact:true})).toHaveAttribute('href','/login');
});

test('terms and privacy consent links do not lead to unrelated placeholder pages',async({page})=>{
 await page.goto(`${base}/signup`);
 await page.getByRole('link',{name:'Privacy Policy'}).click();
 await expect(page).toHaveURL(/\/privacy$/);
 await expect(page.getByRole('heading',{name:'Privacy Policy'})).toBeVisible();
 await expect(page.getByText('This document is not available in the current frontend preview.')).toBeVisible();
 await page.getByRole('link',{name:'Return to account creation'}).click();
 await page.getByRole('link',{name:'Terms of Service'}).click();
 await expect(page.getByRole('heading',{name:'Terms of Service'})).toBeVisible();
});

test('forgot and reset password flows do not send messages or change passwords',async({page})=>{
 await page.goto(`${base}/forgot-password`);
 await page.getByLabel('Email address').fill('reader@example.com');
 await page.getByRole('button',{name:'Request reset instructions'}).click();
 await expect(page.getByRole('alert')).toContainText('No email or text message was sent');
 await page.goto(`${base}/reset-password`);
 await expect(page.getByRole('status')).toContainText('No reset link can be issued');
 await page.locator('#va-reset-password').fill('Ameaningful1');
 await page.locator('#va-confirm-password').fill('Ameaningful2');
 await page.getByRole('button',{name:'Reset password'}).click();
 await expect(page.getByRole('alert')).toContainText('passwords do not match');
 await page.locator('#va-confirm-password').fill('Ameaningful1');
 await page.getByRole('button',{name:'Reset password'}).click();
 await expect(page.getByRole('alert')).toContainText('Your password has not been changed');
});
