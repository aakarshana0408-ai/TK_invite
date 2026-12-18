import {test,expect} from '@playwright/test';
import {openInvitation} from './enter-invitation.js';

for(const[width,height]of [[360,640],[375,667],[390,844],[430,932],[1440,960]])test(`TK and human wedding couple fit the existing opening at ${width} by ${height}`,async({page})=>{
 await page.setViewportSize({width,height});await openInvitation(page,'/');await page.locator('#welcome[data-ready=true]').waitFor();
 await expect(page.getByRole('img',{name:'TK',exact:true})).toHaveCount(1);
 await expect(page.locator('#welcome-title')).toHaveText('திரு & கீர்த்தி');
 await expect(page.locator('.hero-date-composition')).toHaveAttribute('datetime','2027-02-11');
 await expect(page.locator('.hero-tagline')).toHaveText('Together, a beautiful forever begins.');
 await expect(page.locator('[data-opening-art]')).toHaveCount(7);
 await expect(page.locator('#welcome [data-art="opening/scene"]')).toHaveCount(0);
 const layout=await page.locator('#welcome').evaluate(n=>{
  const box=s=>n.querySelector(s).getBoundingClientRect(),couple=box('.opening-couple'),scene=box('.opening-scene>img'),indicator=box('.opening-explore');
  const people=n.querySelector('.opening-couple>img');
  return{height:n.offsetHeight,overflow:n.closest('main').scrollWidth>innerWidth,sceneLeft:scene.left,sceneRight:scene.right,sceneBottom:scene.bottom,coupleTop:couple.top,coupleBottom:couple.bottom,coupleCenter:couple.left+couple.width/2,coupleRatio:couple.width/couple.height,naturalRatio:people.naturalWidth/people.naturalHeight,indicatorBottom:indicator.bottom,ready:[...n.querySelectorAll('img')].every(i=>i.complete&&i.naturalWidth),layers:[...n.querySelectorAll('.opening-tk-monogram>span')].map(i=>{const r=i.getBoundingClientRect();return{width:r.width,height:r.height,x:r.x,y:r.y}})};
 });
 expect(layout.height).toBe(height);expect(layout.overflow).toBe(false);expect(layout.ready).toBe(true);
 expect(layout.coupleCenter).toBeCloseTo(width/2,0);expect(layout.coupleRatio).toBeCloseTo(layout.naturalRatio,3);
 expect(layout.coupleTop-layout.indicatorBottom).toBeGreaterThan(8);expect(layout.coupleBottom).toBeLessThanOrEqual(height);
 expect(layout.sceneBottom).toBeCloseTo(height,1);if(width<760){expect(layout.sceneLeft).toBe(0);expect(layout.sceneRight).toBe(width)}
 expect(layout.layers).toEqual(Array(4).fill(layout.layers[0]));
 const floor=await page.locator('.opening-ground>img').boundingBox();
 expect(floor.x).toBeCloseTo(layout.sceneLeft,1);expect(floor.x+floor.width).toBeCloseTo(layout.sceneRight,1);expect(floor.y+floor.height).toBeCloseTo(layout.sceneBottom,1);
 await page.locator('.opening-explore').click();await expect.poll(()=>page.locator('#invitation').evaluate(n=>Math.abs(n.getBoundingClientRect().top))).toBeLessThan(1);
 if(width<760){await page.locator('main').evaluate(n=>n.scrollTop=innerHeight/2);await page.waitForTimeout(700);expect(Math.abs(await page.locator('main').evaluate(n=>n.scrollTop)-height/2)).toBeLessThan(1)}
});

test('the human couple has its own reveal in the existing coordinated timeline',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'});await openInvitation(page,'/');
 const couple=page.locator('.opening-couple');await expect(couple).toHaveCSS('animation-name','opening-soft-reveal');
 await expect(couple).toHaveCSS('animation-delay','2.15s');await expect(couple).toHaveCSS('animation-duration','0.8s');
 await expect(page.locator('.opening-scene')).toHaveCSS('animation-name','opening-scene-rise');
 await expect(page.locator('.opening-ground')).toHaveCSS('animation-delay','2.15s');
 await expect(page.locator('.opening-ground')).toHaveCSS('animation-duration','0.8s');
 await expect(page.locator('.monogram-letter-t')).toHaveCSS('animation-delay','0s');
 await expect(page.locator('.monogram-letter-k')).toHaveCSS('animation-delay','0.04s');
 await expect(couple).toHaveCSS('opacity','1',{timeout:8000});
});
