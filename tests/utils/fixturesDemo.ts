// Rename Playwright's built-in `test` to `base` so we can extend it with our own custom fixtures
import { test as base, Page } from '@playwright/test';

// Define a custom fixture type `{ authenticatedPage: Page }` so TypeScript knows
// any test using `customTest` can destructure `{ authenticatedPage }` as a Playwright `Page`
export const customTest = base.extend<{ authenticatedPage: Page }>({

    // Fixture function runs once per test that requests `authenticatedPage`
    // 1st param: `{ browser }` destructured from Playwright's built-in fixtures
    // 2nd param: `use` callback that hands the prepared fixture value over to the test
    authenticatedPage: async ({ browser }, use) => {

        // SETUP PHASE (runs BEFORE the test body executes)
        // Create an isolated browser context and page, then log in
        const context = await browser.newContext();
        const page = await context.newPage();
        await page.goto('https://rahulshettyacademy.com/client/auth/login');
        await page.locator('#userEmail').fill('vondoom22@gmail.com');
        await page.locator('#userPassword').fill('Vondoom99#');
        await page.locator('#login').click();

        // HANDOFF PHASE: Pauses this fixture and runs the test with `page` as `authenticatedPage`
        // Execution resumes after `await use(page)` once the test finishes (even if it fails)
        await use(page);

        // TEARDOWN PHASE (runs AFTER the test body completes)
        // Close the context to clean up cookies, storage, and open pages
        await context.close();
    }
});