import {openInvitation} from './enter-invitation.js';
import {test,expect} from '@playwright/test';
import {wedding} from '../../src/config.js';

const sizes=[[320,568],[360,640],[375,667],[390,664],[390,740],[390,844],[393,852],[412,915],[430,932],[1366,768],[1440,960]];
test('reception reference stays complete, balanced and readable across mobile and desktop',async({page})=>{
 test.setTimeout(60000);
 for(const[width,height]of sizes){
  await page.setViewportSize({width,height});await openInvitation(page,'/');await page.locator('#receptions[data-ready=true]').waitFor();
  const section=page.locator('#receptions');await section.evaluate(el=>el.scrollIntoView({behavior:'instant'}));
  await expect(section.getByRole('heading',{name:'Reception Celebrations',exact:true})).toBeVisible();
  await expect(section.getByRole('heading',{name:'House Reception',exact:true})).toHaveCount(0);
  await expect(section.locator('.reception-house,[data-reception-art=divider-wide],[data-reception-art=divider-house]')).toHaveCount(0);
  await expect(section.locator('.reception-title img')).toHaveCount(0);
  await expect(section.locator('.reception-host')).toHaveText(['At Groom’s House','At Bride’s House']);
  await expect(section.locator('time')).toHaveText(['Friday,12 February 2027','Saturday,13 February 2027']);
  for(const[i,event]of wedding.receptions.entries()){
   const column=section.locator('.reception-column').nth(i);
   await expect(column.locator('.reception-fact').nth(1).locator('dd')).toHaveText(event.time);
   await expect(column.locator('.reception-fact').nth(2).locator('dd .sr-only')).toHaveText(event.address);
  }
  const layout=await section.evaluate(el=>{
   const columns=[...el.querySelectorAll('.reception-column')].map(n=>n.getBoundingClientRect());
   const stage=el.querySelector('.reception-stage').getBoundingClientRect(),door=el.querySelector('.reception-doorway').getBoundingClientRect();
   const text=[...el.querySelectorAll('h2,h3,h4,.reception-fact')].map(n=>n.getBoundingClientRect());
   const main=document.querySelector('main');
   const datesFit=[...el.querySelectorAll('time>span')].every(n=>{const r=document.createRange();r.selectNodeContents(n);return r.getBoundingClientRect().right<=n.closest('.reception-column').getBoundingClientRect().right+1});
   return{height:el.offsetHeight,center:stage.left+stage.width/2,stageWidth:stage.width,doorWidth:door.width,doorBottom:door.bottom,doorRatio:door.width/door.height,balanced:Math.abs(columns[0].width-columns[1].width)<1&&columns[0].top===columns[1].top&&columns[0].right<columns[1].left,allTextFits:text.every(r=>r.top>=-1&&r.bottom<=innerHeight+1&&r.left>=0&&r.right<=innerWidth),datesFit,artLoaded:[...el.querySelectorAll('img')].every(i=>i.complete&&i.naturalWidth),snap:getComputedStyle(main).scrollSnapType,otherSectionOverflows:[...main.children].some(n=>n!==el&&n.offsetHeight>main.clientHeight+2),overflow:main.scrollWidth>innerWidth,scale:getComputedStyle(el.querySelector('.section-content')).scale};
  });
  expect(layout.height,`${width} × ${height}`).toBe(height);expect(layout.center).toBeCloseTo(width/2,0);
  expect(layout.doorWidth).toBe(layout.stageWidth);expect(layout.doorBottom).toBeCloseTo(height,0);expect(layout.doorRatio).toBeCloseTo(1024/528,3);
  expect(layout.balanced).toBe(true);expect(layout.allTextFits).toBe(true);expect(layout.datesFit).toBe(true);expect(layout.artLoaded).toBe(true);
  const headingsFit=await section.locator('.reception-host').evaluateAll(nodes=>nodes.every(n=>{
   const column=n.closest('article').getBoundingClientRect(),ctx=document.createElement('canvas').getContext('2d');
   return [...n.children].every(line=>{
    const style=getComputedStyle(line),r=line.getBoundingClientRect();ctx.font=`${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const ink=ctx.measureText(line.textContent),start=r.left+(r.width-ink.width)/2;
    return start-ink.actualBoundingBoxLeft>=column.left-1&&start+ink.actualBoundingBoxRight<=column.right+1;
   })&&n.getBoundingClientRect().bottom<=n.nextElementSibling.getBoundingClientRect().top;
  }));
  expect(headingsFit).toBe(true);
  expect(await section.locator('.reception-fact dd>span[aria-hidden=true]').allTextContents()).toEqual(['Chulipuram','Chulipuram']);
  expect(layout.snap).toBe(width<760||test.info().project.use.isMobile||layout.otherSectionOverflows?'none':'y mandatory');expect(layout.overflow).toBe(false);expect(layout.scale).toBe('none');
  if(width<760)expect(layout.doorWidth).toBe(width);
 }
});

test('reception entrances finish once and native navigation remains stable',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.emulateMedia({reducedMotion:'no-preference'});
 await openInvitation(page,'/');await page.locator('#receptions[data-ready=true]').waitFor();
 await page.locator('.opening-explore').click();
 await expect.poll(()=>page.locator('#invitation').evaluate(el=>Math.abs(el.getBoundingClientRect().top))).toBeLessThan(1);
 await page.locator('main').evaluate(n=>n.scrollTo({top:document.getElementById('wedding').offsetTop,behavior:'instant'}));
 await expect.poll(()=>page.locator('#wedding').evaluate(el=>Math.abs(el.getBoundingClientRect().top))).toBeLessThan(1);
 await page.locator('main').evaluate(n=>n.scrollTo({top:document.getElementById('receptions').offsetTop,behavior:'instant'}));
 const section=page.locator('#receptions');await expect.poll(()=>section.evaluate(el=>Math.abs(el.getBoundingClientRect().top))).toBeLessThan(1);
 const before=await page.locator('main').evaluate(el=>el.scrollTop);await page.waitForTimeout(2200);
 expect(await page.locator('main').evaluate(el=>el.scrollTop)).toBe(before);
 await expect(section.locator('.reception-title')).toHaveCSS('opacity','1');
 expect(await section.evaluate(el=>el.getAnimations({subtree:true}).filter(a=>a.effect.getTiming().iterations!==Infinity&&a.playState!=='finished').length)).toBe(0);
 await page.locator('main').evaluate(n=>n.scrollTo({top:document.getElementById('save-the-date').offsetTop,behavior:'instant'}));await expect.poll(()=>page.locator('#save-the-date').evaluate(el=>Math.abs(el.getBoundingClientRect().top))).toBeLessThan(1);
 await page.locator('main').evaluate(n=>n.scrollTo({top:document.getElementById('receptions').offsetTop,behavior:'instant'}));await expect.poll(()=>section.evaluate(el=>Math.abs(el.getBoundingClientRect().top))).toBeLessThan(1);
 expect(await section.evaluate(el=>el.getAnimations({subtree:true}).filter(a=>a.effect.getTiming().iterations!==Infinity&&a.playState!=='finished').length)).toBe(0);
 await page.emulateMedia({reducedMotion:'reduce'});expect(await section.evaluate(el=>el.getAnimations({subtree:true}).length)).toBe(0);
});
