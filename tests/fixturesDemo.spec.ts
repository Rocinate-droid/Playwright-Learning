import {customizedtest} from './utils/fixtures';
import { expect, request, test } from '@playwright/test';


customizedtest('fixtures demo', async({authPage})=> {
    authPage.goto('');
})