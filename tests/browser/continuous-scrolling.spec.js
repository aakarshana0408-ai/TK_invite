import {test,expect} from '@playwright/test';
import {openInvitation} from './enter-invitation.js';

async function ready(page){
 await openInvitation(page,'/');
 await expect(page.locator('main')).not.toHaveAttribute('inert');
 await expect(page.locator('main')).toHaveCSS('overflow-y','auto');
}
async function position(page){return page.locator('main').evaluate(n=>n.scrollTop)}
async function settle(page){
 await page.evaluate(()=>new Promise(resolve=>{
  const main=document.querySelector('main');let previous=main.scrollTop,stable=0,start=performance.now();
  const check=()=>{const next=main.scrollTop;stable=Math.abs(previous-next)<.5?stable+1:0;previous=next;
   if(stable>=15&&performance.now()-start>500||performance.now()-start>4000)resolve();else requestAnimationFrame(check);
  };requestAnimationFrame(check);
 }));
}

test('mobile native scrolling stays halfway across every section boundary in both directions',async({page},info)=>{
 await page.setViewportSize({width:390,height:844});await ready(page);
 const main=page.locator('main');
 await expect(main).toHaveCSS('scroll-snap-type','none');
 await expect(main).toHaveCSS('scroll-behavior','auto');
 expect(await main.evaluate(n=>[...n.children].map(s=>({height:s.offsetHeight,align:getComputedStyle(s).scrollSnapAlign,stop:getComputedStyle(s).scrollSnapStop})))).toEqual(Array(7).fill({height:844,align:'none',stop:'normal'}));
 expect(await page.evaluate(()=>[...document.querySelectorAll('*')].filter(n=>['auto','scroll'].includes(getComputedStyle(n).overflowY)&&n.scrollHeight>n.clientHeight+1).map(n=>n.tagName))).toEqual(['MAIN']);
 await page.evaluate(()=>{
  window.unrequestedScrolls=[];
  for(const name of ['scrollTo','scrollBy','scrollIntoView']){
   const original=Element.prototype[name];Element.prototype[name]=function(...args){window.unrequestedScrolls.push(name);return original.apply(this,args)};
  }
 });
 for(const index of [0,1,2,3,4,5,4,3,2,1,0]){
  const target=await main.evaluate((n,i)=>{const section=n.children[i];n.scrollTop=section.offsetTop+section.offsetHeight/2;return n.scrollTop},index);
  expect(target).toBeCloseTo((index+.5)*844,0);
  await page.waitForTimeout(180);expect(await position(page)).toBe(target);
  expect(await main.evaluate((n,i)=>[n.children[i],n.children[i+1]].every(s=>{const r=s.getBoundingClientRect();return r.top<innerHeight&&r.bottom>0}),index)).toBe(true);
 }
 const paused=await position(page);await page.waitForTimeout(1200);expect(await position(page)).toBe(paused);
 expect(await page.evaluate(()=>window.unrequestedScrolls)).toEqual([]);
 await page.screenshot({path:`test-results/${info.project.name}-continuous-halfway.png`});
 // Native keyboard input exercises WebKit's scrolling implementation as well.
 await main.focus();await page.keyboard.press('ArrowDown');await settle(page);const down=await position(page);
 expect(down).toBeGreaterThan(paused);expect(down).toBeLessThan(844);
 await page.keyboard.press('ArrowUp');await settle(page);expect(await position(page)).toBeLessThan(down);
 expect(await page.evaluate(()=>window.unrequestedScrolls)).toEqual([]);
});

test('mobile native scrolling preserves explicit smooth Explore navigation and stays unlocked',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.emulateMedia({reducedMotion:'no-preference'});await ready(page);
 await expect(page.locator('.opening-explore')).toHaveCSS('opacity','1',{timeout:8000});
 await page.evaluate(()=>{
  window.exploreRequest=null;window.explorePositions=[];const main=document.querySelector('main'),original=main.scrollTo;
  main.scrollTo=function(options){window.exploreRequest=options;return original.call(this,options)};
  main.addEventListener('scroll',()=>window.explorePositions.push(main.scrollTop),{passive:true});
 });
 await page.locator('.opening-explore').click();
 await expect.poll(()=>position(page)).toBe(844);
 expect(await page.evaluate(()=>window.exploreRequest)).toEqual({top:844,behavior:'smooth'});
 expect(await page.evaluate(()=>window.explorePositions.some(y=>y>0&&y<844))).toBe(true);
 await page.locator('main').evaluate(n=>n.scrollTop=1100);await page.waitForTimeout(1100);expect(await position(page)).toBe(1100);
 await expect(page.locator('main')).not.toHaveAttribute('inert');await expect(page.locator('main')).toHaveCSS('overflow-y','auto');
});

test('mobile native scrolling never replays completed entrances or changes position during animation',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.emulateMedia({reducedMotion:'no-preference'});await ready(page);
 await page.evaluate(()=>{window.sectionStarts=[];document.querySelector('main').addEventListener('animationstart',e=>{const section=e.target.closest('main>section');if(section&&section.id!=='welcome')window.sectionStarts.push({id:section.id,name:e.animationName})})});
 const main=page.locator('main');
 // Every section enters naturally while two adjacent sections share the screen.
 for(let index=0;index<6;index++){
  await main.evaluate((n,i)=>n.scrollTop=(i+.5)*n.clientHeight,index);await page.waitForTimeout(100);
 }
 await page.waitForTimeout(2400);
 for(const id of ['invitation','wedding','receptions','save-the-date','venue','with-love'])await expect(page.locator('#'+id)).toHaveAttribute('data-entered','true');
 await expect(page.locator('#invitation')).toHaveAttribute('data-family-entered','true');
 const starts=await page.evaluate(()=>window.sectionStarts);expect(new Set(starts.map(s=>s.id)).size).toBe(6);
 for(const index of [4,3,2,1,0,1,2,3,4,5]){
  const top=await main.evaluate((n,i)=>{n.scrollTop=(i+.5)*n.clientHeight;return n.scrollTop},index);
  await page.waitForTimeout(120);expect(await position(page)).toBe(top);
 }
 await page.waitForTimeout(2200);expect(await page.evaluate(()=>window.sectionStarts)).toEqual(starts);
 await expect(page.locator('#invitation')).toHaveAttribute('data-family-entered','true');
});

test('Android Chrome native scrolling supports slow and fast trusted drags without snapping',async({page,browserName},info)=>{
 test.skip(browserName!=='chromium'||!info.project.use.isMobile,'Trusted touch-move injection is available in mobile Chromium. WebKit is covered by continuous native scrolling tests.');
 await page.setViewportSize({width:390,height:844});await page.emulateMedia({reducedMotion:'no-preference'});await ready(page);
 await page.evaluate(()=>{window.preventedTouches=[];for(const type of ['touchstart','touchmove','touchend'])document.addEventListener(type,e=>queueMicrotask(()=>{if(e.defaultPrevented)window.preventedTouches.push(type)}),{passive:true})});
 const session=await page.context().newCDPSession(page),main=page.locator('main');
 async function drag(from,to,duration,hold){
  await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:195,y:from}]});
  for(let i=1;i<=16;i++){await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:195,y:from+(to-from)*i/16}]});await page.waitForTimeout(duration/16)}
  await page.waitForTimeout(hold);await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 }
 await drag(700,260,800,200);await settle(page);const down=await position(page);
 expect(down).toBeGreaterThan(320);expect(down).toBeLessThan(550);
 await page.waitForTimeout(1000);expect(await position(page)).toBe(down);
 expect(await main.evaluate(n=>[n.children[0],n.children[1]].every(s=>{const r=s.getBoundingClientRect();return r.top<innerHeight&&r.bottom>0}))).toBe(true);
 await drag(260,480,650,200);await settle(page);const up=await position(page);expect(up).toBeGreaterThan(80);expect(up).toBeLessThan(down-100);
 await main.evaluate(n=>n.scrollTop=844*2.3);const fastStart=await position(page);
 await drag(700,350,130,0);await settle(page);const fastEnd=await position(page);
 expect(fastEnd).toBeGreaterThan(fastStart+200);expect(fastEnd%844).toBeGreaterThan(40);expect(fastEnd%844).toBeLessThan(804);
 await page.waitForTimeout(700);expect(await position(page)).toBe(fastEnd);
 expect(await page.evaluate(()=>window.preventedTouches)).toEqual([]);await session.detach();
});

test('native scrolling keeps desktop behavior and allows wide touch devices to scroll freely',async({page},info)=>{
 await page.setViewportSize({width:1440,height:960});await page.emulateMedia({reducedMotion:'no-preference'});await ready(page);
 await expect(page.locator('main')).toHaveCSS('scroll-snap-type',info.project.use.isMobile?'none':'y mandatory');
 await expect(page.locator('main')).toHaveCSS('scroll-behavior',info.project.use.isMobile?'auto':'smooth');
 if(!info.project.use.isMobile){
  await page.mouse.wheel(0,700);await expect.poll(()=>position(page)).toBe(960);
  await page.mouse.wheel(0,-700);await expect.poll(()=>position(page)).toBe(0);
 }else{
  await page.locator('main').evaluate(n=>n.scrollTop=480);await page.waitForTimeout(700);expect(await position(page)).toBe(480);
 }
});
