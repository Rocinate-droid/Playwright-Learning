import test from "@playwright/test";

// SECURITY TEST — Tests what happens when a user tries to view someone else's order
// Uses route.continue() to tamper with the request URL, simulating an IDOR attack
// (Insecure Direct Object Reference — accessing resources by changing the ID)
test('Security Test', async ({ page }) => {

    // Standard UI login flow
    await page.goto("https://rahulshettyacademy.com/client/auth/login");
    await page.locator('#userEmail').fill('vondoom22@gmail.com');
    await page.locator('#userPassword').fill('Vondoom99#');
    await page.locator('#login').click();

    // REQUEST INTERCEPTION using route.continue()
    // Unlike route.fulfill() (which fakes the entire response), route.continue()
    // lets the request go to the server but MODIFIES it before sending.
    // Here we swap the order ID in the URL to a different user's order ID.
    // The * wildcard matches any order ID in the original request.
    await page.route('https://rahulshettyacademy.com/api/ecom/order/get-orders-details?id=*',
        async route => route.continue(
            {
                // Replace the real order ID with a different (potentially another user's) order ID
                // A secure API should reject this and return a 403/401 error
                url: 'https://rahulshettyacademy.com/api/ecom/order/get-orders-details?id=6b02d4e9f1e24e33a3c18trf'
            }
        )
    )

    await page.locator('button[routerlink="/dashboard/myorders"]').click();
    // Click "View" on the first order — this triggers the API call which our route handler intercepts
    await page.locator('button:has-text("View")').first().click();
    // pause() opens Playwright Inspector for debugging — NOTE: needs () to actually call it
    await page.pause();

})