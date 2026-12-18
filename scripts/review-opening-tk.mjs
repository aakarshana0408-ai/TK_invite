import {chromium,webkit} from '@playwright/test';
import fs from 'node:fs/promises';
import crypto from 'node:crypto';

const before=process.argv.includes('--before'),root=process.argv.find(arg=>arg.startsWith('--directory='))?.slice(12)||'design/opening-tk-update';
await fs.mkdir(root,{recursive:true});
const results=[];
for(const [name,engine,viewport,isMobile] of [
 ['android',chromium,{width:390,height:844},true],
 ['iphone',webkit,{width:390,height:844},true],
 ['desktop',chromium,{width:1440,height:960},false],
]){
 const browser=await engine.launch();const page=await browser.newPage({viewport,isMobile,hasTouch:isMobile,reducedMotion:'reduce',deviceScaleFactor:1});
 await page.clock.setFixedTime(new Date('2026-12-18T12:00:00Z'));
 await page.goto('http://127.0.0.1:5173/');await page.locator('.welcome-play').evaluate(n=>n.click());await page.locator('.intro-skip').evaluate(n=>n.click());
 await page.locator('.cinematic-intro').waitFor({state:'detached'});await page.locator('audio').evaluate(n=>n.pause());
 await page.evaluate(()=>Promise.allSettled([document.fonts.ready,...[...document.querySelectorAll('main img')].map(n=>n.decode())]));
 const boxes=await page.evaluate(()=>Object.fromEntries(['.hero-ganesha','.kt-monogram','.hero-names','.hero-date','.hero-tagline','.opening-explore','.hero-scenery'].map(s=>{const r=document.querySelector(s).getBoundingClientRect();return[s,{x:r.x,y:r.y,width:r.width,height:r.height}]})));
 const screenshots={};
 for(const id of ['welcome','invitation','wedding','receptions','save-the-date','venue','with-love']){
  await page.locator('main').evaluate((n,id)=>n.scrollTo({top:document.getElementById(id).offsetTop,behavior:'instant'}),id);
  await page.waitForTimeout(60);const bytes=await page.screenshot({path:`${root}/${name}-${id}-${before?'before':'after'}.png`});
  screenshots[id]=crypto.createHash('sha256').update(bytes).digest('hex');
 }
 const fit=await page.locator('#welcome').evaluate(n=>({height:n.offsetHeight,viewport:innerHeight,overflow:n.closest('main').scrollWidth>innerWidth,images:[...n.querySelectorAll('img')].every(i=>i.complete&&i.naturalWidth)}));
 results.push({name,boxes,screenshots,fit});await browser.close();
}
if(!before){
 const baseline=JSON.parse(await fs.readFile(`${root}/before-layouts.json`,'utf8'));
 for(const result of results){
  const original=baseline.find(r=>r.name===result.name);
  if(JSON.stringify(result.boxes)!==JSON.stringify(original.boxes))throw new Error(`${result.name}: existing layout moved`);
  for(const [id,hash] of Object.entries(result.screenshots))if(id!=='welcome'&&hash!==original.screenshots[id])throw new Error(`${result.name}: ${id} changed`);
  if(result.fit.height!==result.fit.viewport||result.fit.overflow||!result.fit.images)throw new Error(`${result.name}: opening fit/asset failure`);
 }
}
await fs.writeFile(`${root}/${before?'before-layouts':'verification'}.json`,JSON.stringify(results,null,2));
console.log(before?'Baseline saved.':'Opening layout unchanged; all six other pages pixel-identical on Android, iPhone and desktop.');
