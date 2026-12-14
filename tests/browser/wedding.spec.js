import {openInvitation} from './enter-invitation.js';
import {test,expect} from '@playwright/test';
import {wedding} from '../../src/config.js';

test('reference wedding content and artwork finish their entrance without layout or navigation shifts',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.emulateMedia({reducedMotion:'no-preference'});
 await openInvitation(page,'/');await page.locator('#wedding[data-ready=true]').waitFor();
 await page.locator('.opening-explore').click();
 await expect.poll(()=>page.locator('#invitation').evaluate(el=>Math.abs(el.getBoundingClientRect().top))).toBeLessThan(1);
 const main=page.locator('main');await main.evaluate(n=>n.scrollTo({top:document.getElementById('wedding').offsetTop,behavior:'instant'}));
 await expect.poll(()=>page.locator('#wedding').evaluate(el=>Math.abs(el.getBoundingClientRect().top))).toBeLessThan(1);
 const before=await main.evaluate(el=>el.scrollTop);
 await page.waitForTimeout(2100);
 const section=page.locator('#wedding');
 await expect(section.getByRole('heading',{name:'Our Wedding',exact:true})).toBeVisible();
 await expect(section.locator('.wedding-person')).toHaveText([wedding.groom.name,wedding.bride.name]);
 await expect(section.locator('.wedding-date-row time')).toHaveText('THURSDAY, 11 FEBRUARY 2027');
 await expect(section.locator('.wedding-time')).toHaveText(wedding.timeLabel);
 await expect(section.locator('.wedding-venue-name')).toHaveText(wedding.venue.name);
 await expect(section.locator('.wedding-address')).toHaveText(wedding.venue.address);
 await expect(section.locator('.wedding-title')).toHaveCSS('opacity','1');
 expect(await section.evaluate(el=>el.getAnimations({subtree:true}).filter(a=>a.effect.getTiming().iterations!==Infinity&&a.playState!=='finished').length)).toBe(0);
 expect(await main.evaluate(el=>el.scrollTop)).toBe(before);
 const layout=await section.evaluate(el=>{
  const title=el.querySelector('.wedding-title').getBoundingClientRect();
  const names=[...el.querySelectorAll('.wedding-person')].map(n=>n.getBoundingClientRect());
  const date=el.querySelector('.wedding-date-row time').getBoundingClientRect();
  // Transparent image boxes overlap; actual painted portrait pixels must not
  // collide with the original heading strokes.
  const canvas=document.createElement('canvas');canvas.width=innerWidth;canvas.height=innerHeight;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  for(const img of el.querySelectorAll('.wedding-portraits img')){const r=img.getBoundingClientRect();ctx.drawImage(img,r.left,r.top,r.width,r.height)}
  const portraits=ctx.getImageData(0,0,canvas.width,canvas.height).data;
  ctx.clearRect(0,0,canvas.width,canvas.height);
  const image=el.querySelector('.wedding-title img'),r=image.getBoundingClientRect();ctx.drawImage(image,r.left,r.top,r.width,r.height);
  const ink=ctx.getImageData(0,0,canvas.width,canvas.height).data;let overlaps=0;
  for(let i=0;i<ink.length;i+=4)if(ink[i+3]>128&&portraits[i+3]>128&&portraits[i]<230&&portraits[i+1]<220&&portraits[i+2]<220)overlaps++;
  return {height:el.offsetHeight,paintedOverlaps:overlaps,namesSmaller:names.every(n=>n.height<title.height),dateSingleRow:date.height<40,artLoaded:[...el.querySelectorAll('img')].every(n=>n.complete&&n.naturalWidth>0)};
 });
 expect(layout).toEqual({height:844,paintedOverlaps:0,namesSmaller:true,dateSingleRow:true,artLoaded:true});
 await expect(section.locator('a,button')).toHaveCount(0);
 await page.screenshot({path:`design/wedding/${test.info().project.name}-animated-finished.png`});
 await main.evaluate(n=>n.scrollTo({top:document.getElementById('receptions').offsetTop,behavior:'instant'}));
 await expect.poll(()=>page.locator('#receptions').evaluate(el=>Math.abs(el.getBoundingClientRect().top))).toBeLessThan(1);
 await main.evaluate(n=>n.scrollTo({top:document.getElementById('wedding').offsetTop,behavior:'instant'}));
 await expect.poll(()=>page.locator('#wedding').evaluate(el=>Math.abs(el.getBoundingClientRect().top))).toBeLessThan(1);
 expect(await section.evaluate(el=>el.getAnimations({subtree:true}).filter(a=>a.effect.getTiming().iterations!==Infinity&&a.playState!=='finished').length)).toBe(0);
});
