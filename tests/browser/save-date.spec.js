import {openInvitation} from './enter-invitation.js';
import {test,expect} from '@playwright/test';

async function ready(page){await openInvitation(page,'/');await expect(page.locator('#save-the-date')).toHaveAttribute('data-ready','true');await page.evaluate(()=>document.fonts.ready)}
async function go(page,id){await page.evaluate(id=>{const target=document.getElementById(id);document.querySelector('main').scrollTo({top:target.offsetTop,behavior:'instant'})},id);await expect.poll(()=>page.locator('#'+id).evaluate(n=>Math.abs(n.getBoundingClientRect().top))).toBeLessThan(1)}

test('Page 5 entrance starts on native arrival and continues through live updates and navigation',async({page,browserName})=>{
 await page.setViewportSize({width:390,height:844});await page.emulateMedia({reducedMotion:'no-preference'});await ready(page);
 await expect(page.locator('#save-the-date')).toHaveAttribute('data-entered','false');
 expect(await page.locator('#save-the-date').evaluate(el=>el.getAnimations({subtree:true}).length)).toBe(0);
 await go(page,'receptions');
 await page.evaluate(()=>{window.saveAnimationStarts=[];document.querySelector('#save-the-date').addEventListener('animationstart',e=>window.saveAnimationStarts.push(e.animationName))});
 await go(page,'save-the-date');
 await expect(page.locator('#save-the-date')).toHaveAttribute('data-entered','true');await page.waitForTimeout(2100);
 await expect(page.locator('.save-heading')).toBeInViewport();await expect(page.locator('.save-countdown-frame')).toBeInViewport();
 await expect.poll(()=>page.locator('#save-the-date').evaluate(el=>el.getAnimations({subtree:true}).filter(a=>a.effect.getTiming().iterations!==Infinity&&a.playState!=='finished').length)).toBe(0);
 expect(await page.locator('.save-handwriting').evaluate(el=>getComputedStyle(el).clipPath)).toBe('none');
 const before=await page.evaluate(()=>({scroll:document.querySelector('main').scrollTop,starts:window.saveAnimationStarts.length}));
 await page.waitForTimeout(2200);
 expect(await page.evaluate(()=>({scroll:document.querySelector('main').scrollTop,starts:window.saveAnimationStarts.length}))).toEqual(before);
 await go(page,'venue');
 await go(page,'save-the-date');
 await go(page,'receptions');
 await page.emulateMedia({reducedMotion:'reduce'});expect(await page.locator('#save-the-date').evaluate(el=>el.getAnimations({subtree:true}).length)).toBe(0);
});

test('countdown ticks without moving columns, restarting art or mutating other pages, then celebrates at Colombo Muhurtham',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.clock.setFixedTime(new Date('2027-02-11T02:59:50Z'));await ready(page);await go(page,'save-the-date');
 await expect(page.locator('.countdown-number')).toHaveText(['00','00','00','10']);
 const geometry=()=>page.locator('.save-countdown-column').evaluateAll(nodes=>nodes.map(n=>{const r=n.getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height}}));
 const before=await geometry();
 await page.evaluate(()=>{window.otherMutations=0;window.artMutations=0;const unrelated=new MutationObserver(records=>window.otherMutations+=records.length);for(const n of document.querySelectorAll('main>section:not(#save-the-date)'))unrelated.observe(n,{subtree:true,childList:true,attributes:true,characterData:true});new MutationObserver(records=>window.artMutations+=records.length).observe(document.querySelector('.save-top-scene'),{subtree:true,childList:true,attributes:true,characterData:true})});
 const scroll=await page.locator('main').evaluate(n=>n.scrollTop);
 await page.clock.setFixedTime(new Date('2027-02-11T02:59:51Z'));await expect(page.locator('.countdown-number').last()).toHaveText('09');
 expect(await geometry()).toEqual(before);expect(await page.evaluate(()=>({other:window.otherMutations,art:window.artMutations}))).toEqual({other:0,art:0});expect(await page.locator('main').evaluate(n=>n.scrollTop)).toBe(scroll);
 const last=await page.locator('.countdown-number').last().textContent();await page.clock.setSystemTime(new Date('2027-02-11T02:59:52Z'));await expect(page.locator('.countdown-number').last()).not.toHaveText(last);
 await page.clock.setFixedTime(new Date('2027-02-11T03:00:00Z'));await expect(page.locator('#save-the-date').getByRole('status')).toHaveText('The Wedding Day Is Here');await expect(page.locator('.countdown-number')).toHaveCount(0);await expect(page.locator('.save-countdown-frame')).toBeInViewport();
});

test('source lettering, equal names and complete countdown fit compact mobile and portrait desktop',async({page})=>{
 for(const viewport of [{width:390,height:664},{width:1440,height:960}]){
  await page.setViewportSize(viewport);await ready(page);await go(page,'save-the-date');
  await expect(page.locator('.save-name')).toHaveText(['THIRU','KHEERTHY']);
  const layout=await page.locator('#save-the-date').evaluate(el=>{
   const main=el.closest('main'),stage=el.querySelector('.save-stage').getBoundingClientRect();
   return{height:el.offsetHeight,snap:getComputedStyle(main).scrollSnapType,center:stage.left+stage.width/2,scrollWidth:main.scrollWidth,clientWidth:main.clientWidth,
    visible:[...el.querySelectorAll('.save-heading,.save-name,.save-and,.save-date-row,.save-lotus-divider,.save-countdown-frame,.save-bottom-lotus')].every(n=>{const r=n.getBoundingClientRect();return r.top>=-.5&&r.bottom<=innerHeight+.5&&r.left>=-.5&&r.right<=innerWidth+.5}),
    proportions:[...el.querySelectorAll('img')].every(n=>{const r=n.getBoundingClientRect();return Math.abs(r.width/r.height-n.naturalWidth/n.naturalHeight)<.01}),
    names:[...el.querySelectorAll('.save-name')].map(n=>({font:getComputedStyle(n).fontSize,weight:getComputedStyle(n).fontWeight,center:n.getBoundingClientRect().left+n.getBoundingClientRect().width/2}))};
  });
  expect(layout.height).toBe(viewport.height);expect(layout.snap).toBe(viewport.width<760||test.info().project.use.isMobile?'none':'y mandatory');expect(layout.visible).toBe(true);expect(layout.proportions).toBe(true);expect(layout.center).toBeCloseTo(viewport.width/2,0);expect(layout.scrollWidth).toBe(layout.clientWidth);expect(layout.names[0].font).toBe(layout.names[1].font);expect(layout.names[0].weight).toBe(layout.names[1].weight);expect(Math.abs(layout.names[0].center-layout.names[1].center)).toBeLessThan(.1);
 }
});
