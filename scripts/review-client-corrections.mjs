import {chromium,webkit} from '@playwright/test';
import fs from 'node:fs/promises';
import crypto from 'node:crypto';

const before=process.argv.includes('--before'),directory='design/client-corrections';
await fs.mkdir(directory,{recursive:true});const results=[];
for(const[name,engine,viewport,isMobile]of [
 ['compact',chromium,{width:360,height:640},true],
 ['iphone',webkit,{width:390,height:844},true],
 ['desktop',chromium,{width:1440,height:960},false],
]){
 const browser=await engine.launch(),page=await browser.newPage({viewport,isMobile,hasTouch:isMobile,reducedMotion:'reduce'});
 await page.clock.setFixedTime(new Date('2026-12-18T12:00:00Z'));
 await page.goto('http://127.0.0.1:5173/');await page.locator('.welcome-play').evaluate(n=>n.click());await page.locator('.intro-skip').evaluate(n=>n.click());await page.locator('.cinematic-intro').waitFor({state:'detached'});await page.locator('audio').evaluate(n=>n.pause());
 await page.evaluate(()=>Promise.allSettled([document.fonts.ready,...[...document.querySelectorAll('main img')].map(n=>n.decode())]));
 const screenshots={},art={};
 for(const id of ['welcome','invitation','wedding','receptions','save-the-date','venue','with-love']){
  await page.locator('main').evaluate((n,id)=>n.scrollTo({top:document.getElementById(id).offsetTop,behavior:'instant'}),id);await page.waitForTimeout(70);
  screenshots[id]=crypto.createHash('sha256').update(await page.screenshot({path:`${directory}/${name}-${id}-${before?'before':'after'}.png`})).digest('hex');
  if(['invitation','receptions','save-the-date'].includes(id))art[id]=await page.locator('#'+id).evaluate(n=>{
   const selector=n.id==='receptions'?'.reception-surrounds img,.reception-doorway img,.reception-heading img':n.id==='invitation'?'.original-art img':'.save-art img';
   return [...n.querySelectorAll(selector)].map(i=>{const r=i.getBoundingClientRect();return{src:i.getAttribute('src'),x:r.x,y:r.y,width:r.width,height:r.height}});
  });
 }
 results.push({name,screenshots,art});await browser.close();
}
if(!before){
 const baseline=JSON.parse(await fs.readFile(`${directory}/before-layouts.json`,'utf8'));
 for(const current of results){
  const old=baseline.find(r=>r.name===current.name);
  for(const id of ['welcome','wedding','venue','with-love'])if(current.screenshots[id]!==old.screenshots[id])throw new Error(`${current.name}: unrelated ${id} page changed`);
  if(JSON.stringify(current.art)!==JSON.stringify(old.art))throw new Error(`${current.name}: preserved artwork moved`);
 }
}
await fs.writeFile(`${directory}/${before?'before-layouts':'verification'}.json`,JSON.stringify(results,null,2));
console.log(before?'Baseline saved.':'Page 1, 3, 6 and 7 pixel-identical; preserved artwork on Pages 2, 4 and 5 has identical positions.');
