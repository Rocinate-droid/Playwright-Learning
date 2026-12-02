import { expect, request, test } from '@playwright/test';
import { promises } from 'node:dns';
import {APIUtils} from './utils/APIUtils';
import { customTest } from './utils/fixturesDemo';

/*
If Id is present
tagname#id (or) #id

If class attribute is present
css -> tagnjme. class (or) .class

Write css based on any Attribute
css -> [attribute='value']

Write Css with traversing from Parent to child
parenttagname >> childtagname

If needs to write the locator based on text
text=''
*/

//{} recognised as global fixture
let token = '';
let apiUtils: APIUtils;

test.beforeAll(async () => {
    const apiContext = await request.newContext();
    apiUtils = new APIUtils(apiContext, 'https://rahulshettyacademy.com/api/ecom/auth/login', 'Basic', 'vondoom22@gmail.com', 'Vondoom99#');
    token = await apiUtils.getToken() as string;
    console.log(token);
})

test('OrderApi', async () => {
    const orderResponse = await apiUtils.placeOrder('https://rahulshettyacademy.com/api/ecom/order/create-order', { country: "India", productOrderedId: "6960eae1c941646b7a8b3ed3" });
    console.log(orderResponse);
})

customTest('Fixtures Demo', async ({authenticatedPage})=> {
    authenticatedPage.goto("https://rahulshettyacademy.com/client")
})

test('First Playwright Test', async ({ browser }) => {
    const context = await browser.newContext();
    const page = await context.newPage();
    page.addInitScript(value => {
        window.localStorage.setItem('token', value);
    },token)
    const username = page.locator('#username');
    //const password = page.locator('[type="password"]');    
    await page.goto("http://rahulshettyacademy.com/loginpagePractise");
    await expect(page).toHaveTitle("LoginPage Practise | Rahul Shetty Academy");
    //await username.fill('rahulshetty');
    //await password.fill('Learning@830$3mK2');
    await page.locator('#signInBtn').click();
    await expect(page.locator('[style*="block"]')).toContainText("Incorrect username/password.");
    await username.fill('');
    await username.fill('rahulshettyacademy')
    await page.locator('#signInBtn').click();
    //console.log(await page.locator('.card-body a').first().textContent());
    //console.log(await page.locator('.card-body a').nth(1).textContent());
    const allTitles = await page.locator('.card-body a').allTextContents();
    // alltextcontent can return 0 elements if used by itself , so we have to put the condition if allTitles.length also
    await page.close();
})

test('Registration and Login test', async ({ browser }) => {
    const context = await browser.newContext();
    const page = await context.newPage();
    page.addInitScript(value => {
        window.localStorage.setItem('token', value);
    }, token)
    await page.goto("https://rahulshettyacademy.com/client/auth/login");
    /*await page.locator('.text-reset').click();
    await page.locator('#firstName').fill('Von');
    await page.locator('#lastName').fill('Doom');
    await page.locator('#userEmail').fill('vondoom22@gmail.com');
    await page.locator('#userMobile').fill('9876543210');
    await page.selectOption('[formcontrolname="occupation"]','Engineer');
    await page.locator('[value="Male"]').click();
    await page.locator('#userPassword').fill('Vondoom99#');
    await page.locator('#confirmPassword').fill('Vondoom99#');
    await page.locator('[formcontrolname="required"]').click();
    await page.locator('#login').click();
    await expect(page.locator('.headcolor')).toHaveText("Account Created Successfully");
    await page.locator('.btn-primary').click();
    */
    //await page.locator('#userEmail').fill('vondoom22@gmail.com'); 
    //await page.locator('#userPassword').fill('Vondoom99#');
    //await page.locator('#login').click();
    await page.waitForLoadState('networkidle');
    // await page.locator('.card-body b').waitFor();
    // waitfor only works the element is visible on the page and contains single element
    const titles = await page.locator('.card-body b').allTextContents();
    console.log(titles);
})

test('UI Controls', async ({ browser }) => {
    const context = await browser.newContext();
    const page = await context.newPage();
    const username = page.locator('#username');
    const password = page.locator('[type="password"]');
    const docLink = page.locator('[href*="documents-request"]');
    await page.goto("http://rahulshettyacademy.com/loginpagePractise");
    await expect(page).toHaveTitle("LoginPage Practise | Rahul Shetty Academy");
    await username.fill('rahulshetty');
    await password.fill('Learning@830$3mK2');
    await page.locator('#signInBtn').click();
    await expect(page.locator('[style*="block"]')).toContainText("Incorrect username/password.");
    await username.fill('');
    const dropdown = await page.locator('select.form-control');
    dropdown.selectOption('consult');
    await page.locator('.radiotextsty').last().click();
    await page.locator('#okayBtn').click();
    await expect(page.locator('.radiotextsty').last()).toBeChecked();
    // isChecked will return boolean
    await page.locator('#terms').click();
    await page.locator('#terms').uncheck();
    expect(await page.locator('#terms').isChecked()).toBeFalsy();
    // the placement of await is based on where the action is performed
    await expect(docLink).toHaveAttribute('class', 'blinkingText');
    const [newPage] = await Promise.all(
        [
            context.waitForEvent('page'),//listen for new page opening
            docLink.click()
        ]
    )
    // promise.all is used for parallel execution
    const text = await newPage.locator('.red').textContent() as string;
    const arraytext = text.split('@');
    const domain = arraytext[1].split(" ")[0];
    console.log(domain);
    await username.fill(domain);
    await page.locator('#signInBtn').click();
    console.log(await username.inputValue());
})

test.only('E2E TEST', async ({ browser }) => {
    const context = await browser.newContext();
    const page = await context.newPage();
    page.addInitScript(value => {
        window.localStorage.setItem('token', value);
    },token)
    page.route('**/*{jpg,png,jpeg}', route => route.abort());
    page.route('**/*.css', route => route.abort());
    await page.goto('https://rahulshettyacademy.com/client/#/dashboard/dash');
    //await page.goto("https://rahulshettyacademy.com/client/auth/login");
    //await page.locator('#userEmail').fill('vondoom22@gmail.com');
   //await page.locator('#userPassword').fill('Vondoom99#');
    //await page.locator('#login').click();
    page.on('request', request=> console.log(request.url()));
    page.on('response', response=> console.log(response.url(), response.status()));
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

test('Playwright locators and timeouts', async ({ browser }) => {
    // TIMEOUT HIERARCHY (highest to lowest priority):
    // step level timeout > page.setDefaultTimeout > config timeout > test.setTimeout (overall)

    test.setTimeout(60000);
    // custom test level timeout - overall max time for this entire test to finish (default is 30s)
    // this is different from action/expect timeouts - it controls the total test duration

    const slowExpect = expect.configure({ timeout: 9000 });
    // creates a custom expect with 9s timeout instead of the default 5s
    // useful when you need longer waits for specific assertions without changing global config

    const context = await browser.newContext();
    const page = await context.newPage();

    page.setDefaultTimeout(9000);
    // sets default timeout for all actions (click, fill, etc.) on this page to 9s
    // this supersedes global config timeout but is overridden by step level timeout
    // does NOT affect expect assertions - those use expect timeout (default 5s)

    await page.goto('https://rahulshettyacademy.com/angularpractice/');
    // goto has its own default timeout of 30s (navigation timeout), separate from action timeout
    await page.getByLabel('Check me out if you Love IceCreams!').click();
    // no custom timeout - uses page.setDefaultTimeout (9s) set above
    await page.getByLabel('Employed').check();
    await page.getByLabel('Gender').selectOption('Female');
    // getByLabel works when the input is associated with a label
    // association 1: input is wrapped inside the label eg: <label>Gender <select>...</select></label>
    // association 2: label has a 'for' attribute pointing to the input's id eg: <label for="gender">Gender</label> <select id="gender">...</select>
    await page.getByPlaceholder('Password').fill('Password');
    await page.getByRole('button', { name: 'Submit' }).click();
    // all actions above use the 9s default timeout from setDefaultTimeout
    await page.getByText('Success! The Form has been submitted successfully!.').isVisible();
    // isVisible returns boolean, does not auto-wait or assert - use expect().toBeVisible() instead

    await page.getByRole('link', { name: 'Shop' }).click({ timeout: 15000 });
    // step level timeout (15s) - this supersedes both setDefaultTimeout and config timeout
    // highest priority in the timeout hierarchy

    await page.locator('app-card').filter({ hasText: 'Nokia Edge' }).getByRole('button').click();
    // no custom timeout - falls back to page.setDefaultTimeout (9s)
    // easier way to add product to cart using filter + getByRole
    await page.getByText('Success! The Form has been submitted successfully!.').isVisible();

    await expect(page.getByText('Success! The Form has been submitted successfully!.')).toBeVisible({ timeout: 10_000 });
    // expect assertions have their own timeout (default 5s), separate from action timeouts
    // step level expect timeout (10s) supersedes the default 5s and config level expect timeout
    // you can set global expect timeout in config file under expect: { timeout: value }

    await slowExpect(page.locator('.my-4').first()).toHaveText('Shop');
    // uses the custom expect created above with 9s timeout instead of default 5s
    // reusable way to set custom expect timeout without passing {timeout} every time

})

test('E2E TEST WITH PAGE LOCATORS', async ({ browser }) => {
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto("https://rahulshettyacademy.com/client/auth/login");
    await page.getByPlaceholder('email@example.com').fill('vondoom22@gmail.com');
    await page.getByPlaceholder('enter your passsword').fill('Vondoom99#');
    await page.getByRole('button', { name: 'Login' }).click();
    const prodName = "iphone 13 pro"
    await page.locator('.card-body').filter({ hasText: prodName }).getByRole('button', { name: ' Add To Cart' }).click();
    await page.locator('.card-body').first().waitFor();
    await page.getByRole('listitem').getByRole('button', { name: 'Cart' }).click();
    await page.locator('.items').first().waitFor();
    await expect(page.locator('.cartSection h3').getByText(prodName)).toBeVisible();
    await page.getByRole('button', { name: 'Checkout' }).click();
    await page.locator('input.input.txt').nth(1).fill('345');
    await page.locator('input.input.txt').nth(2).fill('john wayne');
    await page.locator('input.input.txt').nth(3).fill('rahulshettyacademy');
    await page.locator('.small button').click();
    expect(await page.locator('.small p').textContent()).toBe('* Coupon Applied');
    expect(await page.locator('.user__name label ').textContent()).toBe('vondoom22@gmail.com');
    await page.getByPlaceholder('Select Country').pressSequentially('Ind');
    await page.getByRole('button', { name: 'India' }).nth(1).click();
    await page.getByText('Place Order ').click();
    await expect(page.getByText('Thankyou for the order.')).toBeVisible();
    const orderId = (await page.locator('td label').last().textContent() as string).split(' ')[2];
    await page.getByText('Orders History Page').click();
    await expect(page.getByText(orderId)).toBeVisible();
})
