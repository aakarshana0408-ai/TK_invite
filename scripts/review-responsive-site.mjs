import {chromium} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
const folder='design/responsive-website';await mkdir(folder,{recursive:true});
const browser=await chromium.launch();const page=await browser.newPage({reducedMotion:'reduce',viewport:{width:390,height:844}});
const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('http://127.0.0.1:5173/');
await page.locator('#welcome[data-ready=true]').waitFor();await page.evaluate(()=>document.fonts.ready);
const report=[];
for(const viewport of [{width:360,height:640},{width:375,height:667},{width:390,height:844},{width:393,height:852},{width:412,height:915},{width:430,height:932},{width:1440,height:960}]){
 await page.setViewportSize(viewport);
 for(const id of ['welcome','invitation','wedding','receptions','save-the-date','venue','with-love']){
  await page.locator('#'+id).scrollIntoViewIfNeeded();
  await page.locator('#'+id).screenshot({path:`${folder}/${viewport.width}-${id}.png`});
  report.push({id,viewport,...await page.locator('#'+id).evaluate(el=>{
   const content=el.querySelector('.section-content'),r=el.getBoundingClientRect(),c=content.getBoundingClientRect();
   return {height:r.height,contentHeight:c.height,contentOverflow:content.scrollHeight-content.clientHeight,contentWidth:c.width,mainOverflow:document.querySelector('main').scrollWidth-innerWidth,font:getComputedStyle(el.querySelector('h1,h2')).fontSize,scale:getComputedStyle(content).scale};
  })});
 }
}
await writeFile(`${folder}/initial-review.json`,JSON.stringify({report,errors},null,2));console.log(JSON.stringify({errors,report},null,2));await browser.close();
