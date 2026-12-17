import { expect, request, test, Page, APIRequestContext } from '@playwright/test';


const BASE_URL = 'https://eventhub.rahulshettyacademy.com';
let token = '';
let eventId = 0;
let yahooBookingId = 0;
let apiContext: APIRequestContext;

async function loginAs(page:Page){
    await page.goto(`${BASE_URL}/login`);
    await page.getByPlaceholder('you@email.com').fill('doom@gmail.com');
    await page.getByPlaceholder('••••••').fill('Gmail99#');
    await page.getByRole('button', {name:'Sign In'}).click();
    await expect(page).not.toHaveURL(/\/login/);
}

test.beforeAll(async()=>{
    apiContext = await request.newContext({ baseURL: `https://api.eventhub.rahulshettyacademy.com/` });

})

test('Yahoo user login', async ({ page }) => {
    const loginRes = await apiContext.post('/api/auth/login', {
        data: {
            email: 'doom@yahoo.com',
            password: 'Yahoo99#',
        }
    })
    expect(loginRes.ok()).toBeTruthy();
    const responseBody = await loginRes.json();
    token = responseBody.token;
})

test('Get Event ID', async ({ page }) => {
    const eventRes = await apiContext.get('/api/events', {
        headers: {
            Authorization: `Bearer ${token}`
        }
    })
    
    expect(eventRes.ok()).toBeTruthy();
    const responseBody = await eventRes.json();
    const availableEvent = responseBody.data.find((event: { availableSeats: number }) => event.availableSeats >= 2);
    expect(availableEvent).toBeTruthy();
    eventId = availableEvent.id;
})

test('Create Booking', async ({ page }) => {
    const bookingRes = await apiContext.post('/api/bookings', {
        headers: {
            Authorization: `Bearer ${token}`
        },
        data: {
            "eventId": eventId,
            "customerName": "Yahoo",
            "customerEmail": "doom@yahoo.com",
            "customerPhone": "+91-9876543210",
            "quantity": 2
        }
    })
    expect(bookingRes.ok()).toBeTruthy();
    const response = await bookingRes.json();
    yahooBookingId = response.data.id;
})

test('Check', async({page})=> {
    await loginAs(page);
    await page.goto(`${BASE_URL}/bookings/${yahooBookingId}`,{ waitUntil: 'networkidle' });
    await expect(page.getByText('Access Denied')).toBeVisible();
    await expect(page.getByText('You are not authorized to view this booking')).toBeVisible();
})