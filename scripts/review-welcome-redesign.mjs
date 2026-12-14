import {chromium} from 'playwright';
import fs from 'node:fs/promises';

const directory='design/welcome-minimal';
const browser=await chromium.launch();const rows=[];
try{
 for(const [width,height] of [[390,844],[360,640],[430,932],[1440,960],[844,390]]){
  const page=await browser.newPage({viewport:{width,height},reducedMotion:'no-preference'});
  await page.goto('http://127.0.0.1:5173/',{waitUntil:'domcontentloaded'});
  await page.locator('.welcome-gold-monogram').waitFor();
  await page.evaluate(()=>Promise.all([...document.querySelectorAll('.cinematic-welcome img')].map(i=>i.decode())));
  await page.waitForTimeout(2400);
  await page.screenshot({path:`${directory}/welcome-${width}x${height}.png`});
  const layout=await page.evaluate(()=>{
   const rect=selector=>document.querySelector(selector).getBoundingClientRect().toJSON();
   return {width:innerWidth,height:innerHeight,content:rect('.welcome-composition'),monogram:rect('.welcome-gold-monogram'),play:rect('.welcome-play'),loaded:[...document.querySelectorAll('.cinematic-welcome img')].every(i=>i.complete&&i.naturalWidth),scroll:document.querySelector('.cinematic-welcome').scrollHeight>innerHeight};
  });
  rows.push(layout);await page.close();
 }
}finally{await browser.close()}
await fs.writeFile(`${directory}/layouts.json`,JSON.stringify(rows,null,2));
console.log(JSON.stringify(rows.map(r=>({width:r.width,height:r.height,contentTop:r.content.top,contentBottom:r.content.bottom,monogramWidth:r.monogram.width,playBottom:r.play.bottom,loaded:r.loaded,scroll:r.scroll}))));
