import { test as base, Page } from '@playwright/test';
import {APIUtils} from './APIUtils';

let apiUtils = APIUtils;

export const customizedtest = base.extend<{authPage: Page, createOrder: Page}>({
    authPage: async({browser},use) => {
        const context = await browser.newContext();
        const page = await context.newPage();
        await page.goto('https://rahulshettyacademy.com/client/auth/login');
        await page.locator('#userEmail').fill('vondoom22@gmail.com');
        await page.locator('#userPassword').fill('Vondoom99#');
        await page.locator('#login').click();
        await page.waitForLoadState('networkidle');
        await use(page);
    },

    createOrder: async({browser},use) => {
        const apiContext = await request.newContext();
        apiUtils = new APIUtils(apiContext, 'https://rahulshettyacademy.com/api/ecom/auth/login', 'Basic', 'vondoom22@gmail.com', 'Vondoom99#');
    }

})


