import {expect} from '@playwright/test';

// Existing page checks exercise the invitation after its new optional intro.
export async function skipIntro(page){
 await page.locator('.cinematic-shell').waitFor();
 // Intro gesture/animation checks live in intro.spec.js. Avoid media-compositor
 // actionability delays in the setup for unrelated page and feature tests.
 await page.evaluate(()=>document.querySelector('.welcome-play')?.click());
 await page.evaluate(()=>document.querySelector('.intro-skip')?.click());
 await expect(page.locator('.cinematic-intro')).toHaveCount(0);
 await expect(page.locator('main')).toBeFocused();
 // Unrelated page tests begin paused; intro.spec.js verifies continuous audio.
 await page.locator('audio').evaluate(audio=>audio.pause());
}
export async function openInvitation(page,url='/',options){const response=await page.goto(url,options);await skipIntro(page);return response}
export async function reloadInvitation(page){const response=await page.reload();await skipIntro(page);return response}
