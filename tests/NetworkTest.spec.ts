import { expect, request, test } from '@playwright/test';
import { APIUtils } from './utils/APIUtils';

let token = '';
let apiUtils: APIUtils;

// Fake response payload to inject when intercepting the orders API
// This simulates a scenario where the user has no orders
const fakePayloadOrders = {data:[],message:'No Orders'};

// beforeAll runs once before all tests in this file
// Here we authenticate via API so we can skip the UI login flow
test.beforeAll(async () => {
    // request.newContext() creates a standalone API context (no browser needed)
    const apiContext = await request.newContext();
    apiUtils = new APIUtils(apiContext, 'https://rahulshettyacademy.com/api/ecom/auth/login', 'Basic', 'vondoom22@gmail.com', 'Vondoom99#');
    // getToken() calls the login API and stores the JWT token internally
    // We also save it to the outer `token` variable for injecting into the browser's localStorage
    token = await apiUtils.getToken() as string;
})

test('Place the order', async({browser}) =>{
    const context = await browser.newContext();
    const page = await context.newPage();

    // addInitScript runs BEFORE any page script loads
    // We inject the API token into localStorage so the app thinks we're already logged in
    // This avoids repeating the login flow through the UI for every test
    page.addInitScript(value => {
        window.localStorage.setItem('token', value);
    },token)

    await page.goto('https://rahulshettyacademy.com/client/#/dashboard/dash');

    // page.route() sets up a NETWORK INTERCEPT — it registers a handler that fires
    // whenever a request matches the URL pattern. Must be set up BEFORE the action that triggers the request.
    // The /* wildcard at the end matches any query parameters appended to the URL.
    await page.route('https://rahulshettyacademy.com/api/ecom/order/get-orders-for-customer/*', async route => {

        // STEP 1: Let the real request go through to the server and get the actual response
        // page.request.fetch() forwards the intercepted request to the network
        // This is different from blocking/mocking — we're doing RESPONSE MODIFICATION
        const response = await page.request.fetch(route.request());

        // STEP 2: Fulfill the route with the real response's headers/status,
        // but REPLACE the body with our fake data
        // - `response` preserves original status code, headers, etc.
        // - `body` overrides the response body with our fake empty orders
        // - JSON.stringify() is needed because `body` expects a string, not an object
        route.fulfill(
            {
                response,
                body: JSON.stringify(fakePayloadOrders),
            }
        )
    })

    // Now when we click "My Orders", the app makes the API call,
    // but our route handler intercepts it and returns fakePayloadOrders instead
    await page.locator('button[routerlink*="myorders"]').click();

    // waitForResponse() pauses execution until a response matching this URL pattern is received
    // This ensures the network call has completed before we try to read the page content
    // Without this, the .textContent() below might run before the API response arrives and the DOM updates
    await page.waitForResponse('https://rahulshettyacademy.com/api/ecom/order/get-orders-for-customer/*');

    // Since our route handler replaced the real response with fakePayloadOrders ({data:[], message:'No Orders'}),
    // the page should now display "No Orders" — this logs that text to verify the intercept worked
    console.log(await page.locator('.mt-4').textContent());
})