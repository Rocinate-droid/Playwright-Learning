import { expect, test } from '@playwright/test';


test("Popup Validation", async ({page}) => {
    await page.goto('https://rahulshettyacademy.com/AutomationPractice/');
    await expect(page.locator('#displayed-text')).toBeVisible();
    await page.locator('#hide-textbox').click();
    await expect(page.locator('#displayed-text')).toBeHidden();
    //await page.goBack() //;
    //await page.goForward();
    //await page.reload()
    page.on('dialog',dialog => dialog.accept());
    await page.locator('#alertbtn').click();
    await page.locator('#mousehover').hover();
    const framesPage = page.frameLocator('#courses-iframe') //frames
    await framesPage.locator('li a[href*="lifetime-access"]:visible').click(); // uses only visible element
    const textCheck = await framesPage.locator('.text h2 span').textContent();
    console.log(textCheck);
})