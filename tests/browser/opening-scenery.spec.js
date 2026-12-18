import {openInvitation} from './enter-invitation.js';
import {test,expect} from '@playwright/test';
import fs from 'node:fs';

const before=JSON.parse(fs.readFileSync('design/opening-scroll-placement/before-layouts.json','utf8'));

const sizes=[[360,640],[375,667],[390,664],[390,844],[393,852],[412,915],[430,932]];
for(const [width,height]of sizes)test(`opening illustration reaches both mobile edges at ${width} by ${height}`,async({page})=>{
 await page.setViewportSize({width,height});await openInvitation(page,'/');await page.locator('#welcome[data-ready=true]').waitFor();
 const layout=await page.locator('#welcome').evaluate(el=>{
  const box=n=>{const r=n.getBoundingClientRect();return{left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height}};
  const image=el.querySelector('.hero-scenery>.cohesive-scene>img'),art=box(image),wrapper=box(el.querySelector('.hero-scenery'));
  const text=[...el.querySelectorAll('.hero-ganesha,.kt-monogram,.hero-names,.hero-date,.hero-tagline,.opening-explore')].map(box);
  // The source's transparent upper centre may share a bounding box with the
  // indicator. Check the actual illustration pixels beneath its text and icon.
  const canvas=document.createElement('canvas');canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;
  const context=canvas.getContext('2d');context.drawImage(image,0,0);
  const pixels=context.getImageData(0,0,canvas.width,canvas.height).data;
  const indicatorClear=[...el.querySelectorAll('.opening-explore>span,.opening-explore>svg')].every(n=>{
   const range=document.createRange();range.selectNodeContents(n);
   const r=n.tagName==='SPAN'?range.getBoundingClientRect():n.getBoundingClientRect(),scale=canvas.width/art.width;
   for(let y=Math.max(0,Math.floor((r.top-art.top-6)*scale));y<Math.min(canvas.height,(r.bottom-art.top+6)*scale);y++)for(let x=Math.max(0,Math.floor((r.left-art.left-6)*scale));x<Math.min(canvas.width,(r.right-art.left+6)*scale);x++)if(pixels[(y*canvas.width+x)*4+3]>32)return false;
   return true;
  });
  return{sectionHeight:el.offsetHeight,art,wrapper,indicatorClear,naturalRatio:image.naturalWidth/image.naturalHeight,taglineBottom:box(el.querySelector('.hero-tagline')).bottom,exploreTop:box(el.querySelector('.opening-explore')).top,allContentFits:text.every(r=>r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth),horizontalOverflow:document.querySelector('main').scrollWidth>innerWidth,snap:getComputedStyle(document.querySelector('main')).scrollSnapType};
 });
 expect(layout.sectionHeight).toBe(height);expect(layout.allContentFits).toBe(true);
 expect(layout.horizontalOverflow).toBe(false);expect(layout.snap).toBe('none');
 expect(layout.wrapper.left).toBe(0);expect(layout.wrapper.width).toBe(width);
 expect(layout.art.left).toBe(0);expect(layout.art.right).toBe(width);
 expect(layout.art.width/layout.art.height).toBeCloseTo(layout.naturalRatio,3);
 expect(layout.art.bottom).toBeCloseTo(height,1);
 const original=before.find(r=>r.width===width&&r.height===height).boxes['.hero-scenery img'];
 expect(layout.art.width).toBeCloseTo(original.width,1);expect(layout.art.height).toBeCloseTo(original.height,1);expect(layout.art.top).toBeGreaterThan(original.y);
 expect(layout.exploreTop-layout.taglineBottom).toBeGreaterThanOrEqual(7.9);
 expect(layout.exploreTop-layout.taglineBottom).toBeLessThanOrEqual(12.1);
 expect(layout.indicatorClear).toBe(true);
 await page.screenshot({path:`design/opening-scroll-placement/${test.info().project.name}-${width}x${height}.png`});
 await page.locator('.opening-explore').click();await expect.poll(()=>page.locator('#invitation').evaluate(el=>Math.abs(el.getBoundingClientRect().top))).toBeLessThan(1);
});

test('desktop opening stays full-screen with proportionate centred artwork and working Explore',async({page})=>{
 await page.setViewportSize({width:1440,height:960});await openInvitation(page,'/');await page.locator('#welcome[data-ready=true]').waitFor();
 const image=page.locator('.hero-scenery>.cohesive-scene>img');
 const layout=await image.evaluate(el=>{const r=el.getBoundingClientRect();return{ratio:r.width/r.height,natural:el.naturalWidth/el.naturalHeight,center:r.left+r.width/2,height:document.querySelector('#welcome').offsetHeight,artHeight:r.height,bottom:r.bottom}});
 expect(layout.ratio).toBeCloseTo(layout.natural,3);expect(layout.center).toBeCloseTo(720,0);expect(layout.height).toBe(960);
 expect(layout.bottom).toBeCloseTo(960,1);expect(layout.artHeight).toBeCloseTo(before.find(r=>r.width===1440).boxes['.hero-scenery img'].height,1);
 await expect(page.locator('.opening-explore')).toBeInViewport();await page.screenshot({path:`design/opening-scroll-placement/${test.info().project.name}-desktop.png`});
 await page.locator('.opening-explore').click();await expect.poll(()=>page.locator('#invitation').evaluate(el=>Math.abs(el.getBoundingClientRect().top))).toBeLessThan(1);
 await page.locator('main').evaluate(n=>n.scrollTo({top:0,behavior:'smooth'}));await expect.poll(()=>page.locator('#welcome').evaluate(el=>Math.abs(el.getBoundingClientRect().top))).toBeLessThan(1);
});

test('Explore stays centred while revealing, gently bounces and smoothly opens Page 2',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'});await page.setViewportSize({width:390,height:844});await openInvitation(page,'/');
 const explore=page.locator('.opening-explore');await expect(explore).toHaveCSS('font-weight','600');
 await expect(explore.locator('svg')).toHaveCSS('animation-name','explore-nudge');
 expect(await explore.evaluate(el=>Math.abs(el.getBoundingClientRect().left+el.getBoundingClientRect().width/2-innerWidth/2))).toBeLessThan(1);
 await page.evaluate(()=>{window.explorePositions=[];const main=document.querySelector('main');main.addEventListener('scroll',()=>window.explorePositions.push(main.scrollTop))});
 await explore.click();await expect.poll(()=>page.locator('#invitation').evaluate(el=>Math.abs(el.getBoundingClientRect().top))).toBeLessThan(1);
 expect(await page.evaluate(()=>window.explorePositions.some(y=>y>2&&y<innerHeight-2))).toBe(true);
});
