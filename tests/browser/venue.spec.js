import {openInvitation} from './enter-invitation.js';
import {test,expect} from '@playwright/test';
import sharp from 'sharp';
import jsQR from 'jsqr';
import {wedding} from '../../src/config.js';
async function ready(page){await openInvitation(page,'/');await expect(page.locator('#venue')).toHaveAttribute('data-ready','true');await expect(page.locator('.venue-location-qr>img')).toBeAttached();await page.evaluate(()=>document.fonts.ready)}
async function go(page,id){await page.evaluate(id=>{const n=document.getElementById(id);document.querySelector('main').scrollTo({top:n.offsetTop,behavior:'instant'})},id);await at(page,id)}
async function at(page,id){await expect.poll(()=>page.locator('#'+id).evaluate(n=>Math.abs(n.getBoundingClientRect().top))).toBeLessThan(1)}
async function step(page,delta){if(test.info().project.name==='mobile-webkit'){await page.locator('main').focus();await page.keyboard.press(delta>0?'PageDown':'PageUp')}else await page.mouse.wheel(0,delta)}

for(const [width,height]of [[360,640],[375,667],[390,664],[390,844],[393,852],[412,915],[430,932],[1440,960]])test(`venue fits ${width} by ${height} with a readable real Maps QR`,async({page})=>{
 await page.setViewportSize({width,height});await ready(page);await go(page,'venue');
 await expect(page.locator('#venue-title')).toHaveText('Venue');await expect(page.locator('.venue-reference-name')).toHaveText('Seerani Mahal');await expect(page.locator('.venue-reference-address')).toHaveText('Sandilipay, Jaffna, Sri Lanka');await expect(page.locator('.venue-instruction-text')).toHaveText('Press or Scan the QRfor Location');
 const layout=await page.locator('#venue').evaluate(el=>({height:el.offsetHeight,snap:getComputedStyle(el.closest('main')).scrollSnapType,nested:[...el.querySelectorAll('*')].some(n=>['scroll','auto'].includes(getComputedStyle(n).overflowY)&&n.scrollHeight>n.clientHeight+1),fit:[...el.querySelectorAll('h2,h3,p,.venue-location-qr,.venue-instruction,.venue-bottom-lotus')].every(n=>{const r=n.getBoundingClientRect();return r.top>=-1&&r.bottom<=innerHeight+1&&r.left>=-1&&r.right<=innerWidth+1}),centred:[...el.querySelectorAll('h2,h3,p,.venue-building,.venue-location-qr,.venue-instruction')].every(n=>{const r=n.getBoundingClientRect();return Math.abs(r.left+r.width/2-innerWidth/2)<1}),ratios:[...el.querySelectorAll('img')].every(n=>{const r=n.getBoundingClientRect();return Math.abs(r.width-r.height*n.naturalWidth/n.naturalHeight)<.5}),qrSize:el.querySelector('.venue-location-qr').offsetWidth}));
 expect(layout.height).toBe(height);expect(layout.snap).toBe('y mandatory');expect(layout.fit).toBe(true);expect(layout.centred).toBe(true);expect(layout.ratios).toBe(true);expect(layout.nested).toBe(false);expect(layout.qrSize).toBeGreaterThanOrEqual(158);
 const {data,info}=await sharp(await page.locator('.venue-location-qr>img').screenshot()).ensureAlpha().raw().toBuffer({resolveWithObject:true});expect(jsQR(new Uint8ClampedArray(data),info.width,info.height)?.data).toBe(wedding.venue.mapsUrl);
 await expect(page.locator('.venue-location-qr')).toHaveAttribute('href',wedding.venue.mapsUrl);await expect(page.locator('.venue-location-qr')).toHaveAttribute('target','_blank');await expect(page.locator('.venue-instruction')).toHaveAttribute('href',wedding.venue.mapsUrl);await expect(page.locator('#venue button,#venue .primary-button')).toHaveCount(0);expect(await page.locator('#venue img').evaluateAll(items=>items.every(i=>i.src.includes('/assets/venue-v2/')||i.src.startsWith('data:')))).toBe(true);await expect(page.locator('[data-venue-art=ceremony],[data-venue-art=lamp-flames]')).toHaveCount(0);
});

test('venue native scrolling triggers a short entrance and leaves the QR stationary',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.emulateMedia({reducedMotion:'no-preference'});await ready(page);await expect(page.locator('#venue')).toHaveAttribute('data-entered','false');expect(await page.locator('#venue').evaluate(n=>n.getAnimations({subtree:true}).length)).toBe(0);
 await go(page,'save-the-date');await step(page,650);await at(page,'venue');await expect(page.locator('#venue')).toHaveAttribute('data-entered','true');await page.waitForTimeout(2100);
 await expect.poll(()=>page.locator('#venue').evaluate(n=>n.getAnimations({subtree:true}).filter(a=>a.effect.getTiming().iterations!==Infinity&&a.playState!=='finished').length)).toBe(0);
 expect(await page.locator('.venue-heading-ink').evaluate(n=>getComputedStyle(n).clipPath)).toBe('none');const rect=await page.locator('.venue-location-qr').boundingBox();await page.waitForTimeout(1100);expect(await page.locator('.venue-location-qr').boundingBox()).toEqual(rect);
 await step(page,650);await at(page,'with-love');await step(page,-650);await at(page,'venue');await step(page,-650);await at(page,'save-the-date');await page.emulateMedia({reducedMotion:'reduce'});expect(await page.locator('#venue').evaluate(n=>n.getAnimations({subtree:true}).length)).toBe(0);
});

for(const selector of ['.venue-location-qr','.venue-instruction'])test(`the location control ${selector} opens the same confirmed Maps destination`,async({page})=>{
 await ready(page);await go(page,'venue');const link=page.locator(selector);await link.focus();await expect(link).toBeFocused();
 await page.context().route('https://google.com/**',route=>route.fulfill({status:200,body:'Confirmed venue location'}));
 const popupPromise=page.waitForEvent('popup');await page.keyboard.press('Enter');const popup=await popupPromise;await popup.waitForLoadState();expect(popup.url()).toBe(wedding.venue.mapsUrl);await popup.close();
});
