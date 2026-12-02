import test, { BrowserContext, expect } from "@playwright/test";

let webContext: BrowserContext;

test.beforeAll(async({browser})=> {
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto("https://rahulshettyacademy.com/client/auth/login");
    await page.locator('#userEmail').fill('vondoom22@gmail.com'); 
    await page.locator('#userPassword').fill('Vondoom99#');
    await page.locator('#login').click();
    await page.waitForLoadState('networkidle');
    await context.storageState({path: 'state.json'}) //captures state of the application after login, including cookies and local storage
    webContext = await browser.newContext({storageState:'state.json'})
})

test('E2E TEST', async () => {
    const page = await webContext.newPage();
    await page.goto('https://rahulshettyacademy.com/client/#/dashboard/dash');
    const prodName = "iphone 13 pro"
    await page.locator('.card-body').first().waitFor();
    const products = await page.locator('.card-body').all();
    for (let index = 0; index < products.length; index++) {
        let product = await products[index].locator('b').textContent();
        if (product == prodName) {
            await products[index].locator('button').nth(1).click();
            break;
        }
    }
    await page.locator('button[routerlink="/dashboard/cart"]').click();
    await page.locator('.items').first().waitFor();
    // Returns a locator matching only the h3 that contains "iphone 13 pro"
    await expect(page.locator('.cartSection h3').getByText(prodName)).toBeVisible();
    await page.locator('.totalRow button').click();
    await page.locator('input.input.txt').nth(1).fill('345');
    await page.locator('input.input.txt').nth(2).fill('john wayne');
    await page.locator('input.input.txt').nth(3).fill('rahulshettyacademy');
    await page.locator('.small button').click();
    expect(await page.locator('.small p').textContent()).toBe('* Coupon Applied');
    expect(await page.locator('.user__name label ').textContent()).toBe('vondoom22@gmail.com');
    await page.locator('[placeholder*="Select Country"]').pressSequentially('Ind');
    const dropdown = page.locator(".ta-results");
    await dropdown.waitFor();
    const optionsCount = await dropdown.locator("button").count();
    for (let i = 0; i < optionsCount; i++) {
        let text = await dropdown.locator("button").nth(i).textContent();
        if (text == ' India') {
            await dropdown.locator("button").nth(i).click();
            break;
        }
    }
    await page.locator('.actions a').click();
    expect(await page.locator('tbody h1').textContent()).toBe(' Thankyou for the order. ');
    const orderId = (await page.locator('td label').last().textContent() as string).split(' ')[2];
    await page.locator('td label').first().click();
    await expect(page.locator('table tbody th').getByText(orderId)).toBeVisible();
})

