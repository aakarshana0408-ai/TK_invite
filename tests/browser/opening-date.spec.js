import {openInvitation} from './enter-invitation.js';
import {test,expect} from '@playwright/test';
import fs from 'node:fs';

const before=JSON.parse(fs.readFileSync('design/opening-date/before-layouts.json','utf8'));
for(const {width,height,boxes} of before)test(`ornamental opening date fits ${width} by ${height} without moving upper artwork`,async({page})=>{
 await page.setViewportSize({width,height});await openInvitation(page,'/');await page.locator('#welcome[data-ready=true]').waitFor();
 await expect(page.locator('.hero-date-weekday')).toHaveText('THURSDAY');await expect(page.locator('.hero-date-month')).toHaveText('FEBRUARY');await expect(page.locator('.hero-date-day')).toHaveText('11');await expect(page.locator('.hero-date-year')).toHaveText('2027');
 await expect(page.locator('.hero-date-composition')).toHaveAttribute('datetime','2027-02-11');await expect(page.locator('.hero-date img')).toHaveCount(0);
 const layout=await page.locator('#welcome').evaluate(el=>{
  const box=s=>{const r=el.querySelector(s).getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height,bottom:r.bottom}};
  const selectors=['.hero-ganesha','.kt-monogram','.hero-names','.gold-divider'];
  const date=box('.hero-date-composition'),tagline=box('.hero-tagline'),names=box('.hero-names');
  const sides=[...el.querySelectorAll('.hero-date-side')].map(n=>n.getBoundingClientRect().width);
  return{height:el.offsetHeight,boxes:Object.fromEntries(selectors.map(s=>[s,box(s)])),date,tagline,names,sides,centred:['.hero-date-composition','.hero-date-weekday','.hero-date-day','.hero-tagline'].every(s=>{const r=box(s);return Math.abs(r.x+r.width/2-innerWidth/2)<.6}),separators:el.querySelectorAll('.hero-date-separator').length,daySize:parseFloat(getComputedStyle(el.querySelector('.hero-date-day')).fontSize),sideSize:parseFloat(getComputedStyle(el.querySelector('.hero-date-side')).fontSize),gold:getComputedStyle(el.querySelector('.hero-date-month')).color,maroon:getComputedStyle(el.querySelector('.hero-date-day')).color};
 });
 expect(layout.height).toBe(height);expect(layout.centred).toBe(true);expect(layout.separators).toBe(2);expect(layout.gold).not.toBe(layout.maroon);expect(layout.daySize).toBeGreaterThan(layout.sideSize*3);expect(Math.abs(layout.sides[0]-layout.sides[1])).toBeLessThan(.1);
 expect(layout.date.y).toBeGreaterThan(layout.names.bottom);expect(layout.tagline.y-layout.date.bottom).toBeGreaterThanOrEqual(6);expect(layout.tagline.bottom).toBeLessThan(height);
 for(const [selector,r]of Object.entries(layout.boxes))for(const key of ['x','y','width','height'])expect(Math.abs(r[key]-boxes[selector][key]),`${selector} ${key}`).toBeLessThan(.6);
 await expect(page.locator('.opening-explore')).toBeInViewport();
});

test('opening date reveals together at its coordinated timeline stage and respects reduced motion',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'});await openInvitation(page,'/');await page.locator('#welcome[data-entered=true]').waitFor();
 await expect(page.locator('.hero-date')).toHaveCSS('animation-delay','2.85s');
 await expect(page.locator('.hero-date')).toHaveCSS('opacity','1',{timeout:8000});
 for(const selector of ['.hero-date-weekday','.hero-date-month','.hero-date-day','.hero-date-year'])await expect(page.locator(selector)).toHaveCSS('opacity','1');
 expect(await page.locator('.hero-date').evaluate(n=>n.getAnimations({subtree:true}).filter(a=>a.playState!=='finished').length)).toBe(0);
 await page.emulateMedia({reducedMotion:'reduce'});expect(await page.locator('.hero-date').evaluate(n=>n.getAnimations({subtree:true}).length)).toBe(0);
});
