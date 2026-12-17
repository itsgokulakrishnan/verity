import { defineConfig } from '@playwright/test';
export default defineConfig({testDir:'./tests',use:{headless:true,launchOptions:{executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'}},workers:1,reporter:'list'});
