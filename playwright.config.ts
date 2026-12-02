import { defineConfig, devices } from '@playwright/test';

/**
 * Read environment variables from file.
 * https://github.com/motdotla/dotenv
 */
// import dotenv from 'dotenv';
// import path from 'path';
// dotenv.config({ path: path.resolve(__dirname, '.env') });

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: './tests', // directory for running tests
  timeout: 40 * 1000, // general timeout
  expect: {
    timeout: 5 * 1000, // for assertions
  
  },
  reporter: 'html',
  use: {
    browserName: 'chromium', // browser to run the tests on
    headless: false, // run browser in background 
    actionTimeout: 10 * 10000, // custom timeout for actions this supersedes common timeout  
    navigationTimeout: 30*10000, // for page navigations 
    screenshot: "on",
    trace: "on"
  },
});