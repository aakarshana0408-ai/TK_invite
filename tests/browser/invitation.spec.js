import {openInvitation,reloadInvitation} from './enter-invitation.js';
import {test,expect} from '@playwright/test';
import sharp from 'sharp';
import jsQR from 'jsqr';
import {wedding,sections} from '../../src/config.js';

const sizes=[{width:360,height:640},{width:375,height:667},{width:390,height:844},{width:393,height:852},{width:412,height:915},{width:430,height:932}];
async function ready(page){await openInvitation(page,'/');await expect(page.locator('#welcome')).toHaveAttribute('data-ready','true',{timeout:20000});await expect(page.locator('#invitation')).toHaveAttribute('data-ready','true',{timeout:20000});await page.evaluate(()=>document.fonts.ready)}
async function at(page,index){await expect.poll(()=>page.locator('#'+sections[index].id).evaluate(el=>Math.abs(el.getBoundingClientRect().top)),{timeout:10000}).toBeLessThan(1)}
async function inspectSection(page,index){await page.evaluate(i=>{const main=document.querySelector('main');main.scrollTo({top:main.children[i].offsetTop,behavior:'instant'})},index);await at(page,index)}
async function settled(page){await page.evaluate(()=>new Promise(resolve=>{let previous=-1,stable=0,start=performance.now();const check=()=>{const current=document.querySelector('main').scrollTop;stable=Math.abs(current-previous)<.5?stable+1:0;previous=current;if(stable>=12&&performance.now()-start>400||performance.now()-start>7000)resolve();else requestAnimationFrame(check)};requestAnimationFrame(check)}))}
async function selected(page){return page.locator('main').evaluate(el=>{const y=el.scrollTop+el.clientHeight/2;return [...el.children].findIndex(p=>p.offsetTop<=y&&p.offsetTop+p.offsetHeight>y)})}
async function decodeScreenshot(locator){const {data,info}=await sharp(await locator.screenshot()).ensureAlpha().raw().toBuffer({resolveWithObject:true});return jsQR(new Uint8ClampedArray(data),info.width,info.height)?.data}
async function nativeStep(page,delta,reading=false){
 if(test.info().project.name==='mobile-webkit'){
  await page.locator('main').focus();
  if(reading){for(let i=0;i<Math.round(Math.abs(delta)/40);i++)await page.keyboard.press(delta>0?'ArrowDown':'ArrowUp')}
  else await page.keyboard.press(delta>0?'PageDown':'PageUp');
 }else await page.mouse.wheel(0,delta);
}

for(const viewport of sizes)test(`complete responsive layouts at ${viewport.width} by ${viewport.height}`,async({page},info)=>{
 test.setTimeout(60000);await page.setViewportSize(viewport);const errors=[];page.on('pageerror',e=>errors.push(e.message));await ready(page);
 await expect(page.locator('main > section')).toHaveCount(7);await expect(page.locator('h1')).toHaveText('திரு & கீர்த்தி');
 for(let i=0;i<7;i++){
  await inspectSection(page,i);
  const layout=await page.locator('#'+sections[i].id).evaluate(el=>{
   const main=document.querySelector('main'),content=el.querySelector('.section-content');
   const nodes=[...el.querySelectorAll('h1,h2,h3,p,.opening-explore,.calendar,.primary-button,.text-button,.qr-link')];
   const central=[...el.querySelectorAll('.section-content,.hero-ganesha,.kt-monogram,.hero-names,.hero-date,.hero-tagline,.gold-divider,.opening-explore,h2,.family-header,.family-introduction,.family-blessing,.family-parents,.family-location')].filter(n=>getComputedStyle(n).display!=='none');
   const wording=el.querySelector('.hero-wording')?.getBoundingClientRect(),scene=el.querySelector('.hero-scenery')?.getBoundingClientRect(),explore=el.querySelector('.opening-explore')?.getBoundingClientRect();
   return {height:el.offsetHeight,snap:getComputedStyle(main).scrollSnapType,centered:central.every(n=>{const r=n.getBoundingClientRect();return Math.abs(r.left+r.width/2-main.clientWidth/2)<1}),sceneFits:!scene||(scene.top>=wording.bottom&&scene.bottom<=explore.top),overflow:main.scrollWidth>main.clientWidth,documentY:scrollY,allTextVisible:nodes.every(n=>{const r=n.getBoundingClientRect();return r.top>=-1&&r.bottom<=innerHeight+1&&r.left>=-1&&r.right<=innerWidth+1}),scale:getComputedStyle(content).scale,nested:[...el.querySelectorAll('*')].filter(n=>['auto','scroll'].includes(getComputedStyle(n).overflowY)&&n.scrollHeight>n.clientHeight+1).length,broken:[...el.querySelectorAll('img')].filter(img=>!img.complete||!img.naturalWidth).length};
  });
  expect(layout.height,sections[i].id).toBe(viewport.height);expect(layout.snap).toBe('y mandatory');expect(layout.centered,sections[i].id).toBe(true);expect(layout.sceneFits,sections[i].id).toBe(true);expect(layout.overflow).toBe(false);expect(layout.documentY).toBe(0);expect(layout.allTextVisible,sections[i].id).toBe(true);expect(layout.scale).toBe('none');expect(layout.nested).toBe(0);expect(layout.broken).toBe(0);
  await page.screenshot({path:`test-results/${info.project.name}-${viewport.width}x${viewport.height}-${sections[i].id}.png`});
  if(i===5)expect(await decodeScreenshot(page.locator('.venue-location-qr>img'))).toBe(wedding.venue.mapsUrl);
 }
 expect(errors).toEqual([]);
});

for(const viewport of sizes)test(`native scrolling repeatedly advances and returns at ${viewport.width} by ${viewport.height} without interception or countdown jumps`,async({page})=>{
 test.setTimeout(60000);await page.setViewportSize(viewport);
 await page.addInitScript(()=>{window.preventedInputs=[];for(const type of ['wheel','touchmove'])document.addEventListener(type,e=>queueMicrotask(()=>{if(e.defaultPrevented)window.preventedInputs.push(type)}),{passive:true})});
 await ready(page);await page.getByRole('link',{name:'Scroll to explore the family invitation'}).click();await at(page,1);
 const step=Math.round(viewport.height*.77);
 for(let i=2;i<7;i++){await nativeStep(page,step);await at(page,i)}
 for(let i=5;i>=0;i--){await nativeStep(page,-step);await at(page,i)}
 await page.getByRole('link',{name:'Scroll to explore the family invitation'}).click();await at(page,1);
 await nativeStep(page,step);await at(page,2);await nativeStep(page,-step);await at(page,1);
 expect(await page.evaluate(()=>window.preventedInputs)).toEqual([]);
 await inspectSection(page,4);const before=await page.locator('main').evaluate(el=>el.scrollTop);await page.waitForTimeout(2200);expect(await page.locator('main').evaluate(el=>el.scrollTop)).toBe(before);
 await page.setViewportSize({width:390,height:740});await at(page,4);expect(await selected(page)).toBe(4);
});

for(const viewport of sizes.filter(v=>v.width!==412))test(`fast and slow trusted touch gestures settle at complete sections at ${viewport.width} by ${viewport.height}`,async({page,browserName})=>{
 test.skip(browserName!=='chromium','Mobile WebKit cannot inject continuous trusted swipes; keyboard/anchor and separate WebKit wheel checks still run.');
 test.setTimeout(60000);await page.setViewportSize(viewport);await page.emulateMedia({reducedMotion:'no-preference'});await ready(page);
 const session=await page.context().newCDPSession(page);
 async function swipe(up,duration){const start=viewport.height*(up?.85:.17),end=viewport.height*(up?.17:.85),x=viewport.width/2;await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y:start}]});for(let i=1;i<=12;i++){await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:start+(end-start)*i/12}]});await page.waitForTimeout(duration/12)}await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await settled(page)}
 await swipe(true,650);expect(await selected(page)).toBe(1);await at(page,1);
 await swipe(true,130);expect(await selected(page)).toBe(2);await at(page,2);
 await swipe(false,650);expect(await selected(page)).toBe(1);await at(page,1);
 await swipe(true,100);expect(await selected(page)).toBe(2);await swipe(false,110);expect(await selected(page)).toBe(1);await at(page,1);
 expect(await page.evaluate(()=>scrollY)).toBe(0);
});

test('live countdown, reference date and directions preserve the approved details',async({page})=>{
 await page.clock.setFixedTime(new Date('2027-02-11T02:59:57Z'));await ready(page);await expect(page.locator('.countdown-number').last()).toHaveText('03');
 await page.clock.setFixedTime(new Date('2027-02-11T02:59:58Z'));await reloadInvitation(page);await expect(page.locator('.countdown-number').last()).toHaveText('02');
 await expect(page.locator('.save-name')).toHaveText(['THIRUMARAN','KEERTHANA']);
 await expect(page.locator('.save-date-row')).toHaveText('FEBRUARY112027');
 await expect(page.locator('.save-date-row')).toHaveAttribute('datetime','2027-02-11');
 await expect(page.locator('#save-the-date .calendar')).toHaveCount(0);
 await expect(page.locator('#save-the-date button')).toHaveCount(0);
 await expect(page.getByRole('link',{name:'Open Seerani Mahal location in Google Maps'})).toHaveAttribute('href',wedding.venue.mapsUrl);
 await inspectSection(page,4);
 await page.clock.setFixedTime(new Date('2027-02-11T03:00:00Z'));await expect(page.locator('#save-the-date .celebration-message')).toHaveText('The Wedding Day Is Here');
});

test('short entrances finish promptly and respect reduced motion',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'});await ready(page);await page.waitForTimeout(1500);
 expect(await page.locator('main').evaluate(el=>[...el.children].every(section=>section.offsetHeight===el.clientHeight))).toBe(true);
 await expect(page.locator('main')).toHaveCSS('scroll-snap-type','y mandatory');
 await expect(page.locator('.hero-names')).toHaveCSS('opacity','1');await expect(page.locator('.opening-explore')).toHaveCSS('opacity','1');
 await page.getByRole('link',{name:'Scroll to explore the family invitation'}).click();await at(page,1);await page.waitForTimeout(2100);
 await expect(page.locator('.family-parents p').last()).toHaveCSS('opacity','1');await expect(page.locator('.family-blessing')).toHaveCSS('opacity','1');
 expect(await page.locator('#invitation').evaluate(el=>el.getAnimations({subtree:true}).filter(a=>a.effect.getTiming().iterations!==Infinity&&a.playState!=='finished').length)).toBe(0);
 await nativeStep(page,650);await at(page,2);await nativeStep(page,-650);await at(page,1);
 await expect(page.locator('#invitation')).toHaveAttribute('data-family-entered','true');
 await page.waitForTimeout(2100);
 await expect.poll(()=>page.locator('#invitation').evaluate(el=>el.getAnimations({subtree:true}).filter(a=>a.effect.getTiming().iterations!==Infinity&&a.playState!=='finished').length),{timeout:1000}).toBe(0);
 await expect(page.locator('.family-parents')).toHaveText(['A. Gnanakrishnasamy& G. Radhadevi','V. Thamilmaran& T. Sathiyaruby']);
 expect(await page.locator('.family-calligraphy').evaluate(el=>getComputedStyle(el).fontFamily)).toContain('Great Vibes');
 await page.emulateMedia({reducedMotion:'reduce'});expect(await page.locator('.page').evaluateAll(items=>items.reduce((sum,el)=>sum+el.getAnimations({subtree:true}).length,0))).toBe(0);
});

test('content and native anchors work when animation observers never run',async({page})=>{
 await page.addInitScript(()=>{window.IntersectionObserver=class{observe(){}disconnect(){}};HTMLImageElement.prototype.decode=()=>new Promise(()=>{})});
 await openInvitation(page,'/');await expect(page.locator('.hero-names')).toBeVisible();await expect(page.locator('.opening-explore')).toBeVisible();
 await page.getByRole('link',{name:'Scroll to explore the family invitation'}).click();await at(page,1);
 await expect(page.locator('.family-blessing')).toBeVisible();await expect(page.locator('.family-parents p').last()).toHaveCSS('opacity','1');
});

test('desktop reflows and enlarged text remains accessible with native scrolling',async({page})=>{
 await page.setViewportSize({width:1440,height:960});await ready(page);await inspectSection(page,1);
 expect(await page.locator('.family-list').evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length)).toBe(2);
 await page.setViewportSize({width:390,height:844});await page.addStyleTag({content:':root{font-size:34px!important}'});
 await inspectSection(page,1);
 expect(await page.locator('#invitation').evaluate(el=>el.offsetHeight)).toBeGreaterThan(844);
 for(let i=0;i<6&&!await page.locator('.family-blessing').evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight);i++){await nativeStep(page,320,true);await settled(page)}
 await expect(page.locator('.family-blessing')).toBeInViewport();
 const horizontal=await page.locator('main').evaluate(el=>el.scrollWidth>el.clientWidth);expect(horizontal).toBe(false);
 await page.setViewportSize({width:320,height:480});await page.addStyleTag({content:':root{font-size:18px!important}'});await inspectSection(page,0);
 await page.locator('.opening-explore').scrollIntoViewIfNeeded();await expect(page.locator('.opening-explore')).toBeInViewport();
});
