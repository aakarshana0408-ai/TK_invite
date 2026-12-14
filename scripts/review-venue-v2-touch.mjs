import {chromium} from 'playwright';import assert from 'node:assert/strict';import fs from 'node:fs/promises';
const browser=await chromium.launch();const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,reducedMotion:'no-preference',recordVideo:{dir:'design/venue-v2/videos',size:{width:390,height:844}}});const page=await context.newPage();await page.goto('http://127.0.0.1:5173/');await page.locator('#venue[data-ready=true]').waitFor();await page.evaluate(()=>document.querySelector('main').scrollTo({top:document.querySelector('#save-the-date').offsetTop,behavior:'instant'}));await page.waitForTimeout(1500);const cdp=await context.newCDPSession(page);const rows=[];
for(const [delta,id] of [[-500,'venue'],[-500,'with-love'],[500,'venue'],[500,'save-the-date']]){
 const start=delta<0?690:160;
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:195,y:start}]});
 for(let i=1;i<=16;i++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:195,y:start+delta*i/16}]});await page.waitForTimeout(18)}
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.waitForTimeout(2100);
 const top=await page.locator('#'+id).evaluate(n=>n.getBoundingClientRect().top);assert.ok(Math.abs(top)<1,`${id} top ${top}`);rows.push({id,top,trustedTouch:true});
}
await fs.writeFile('design/venue-v2/touch-navigation.json',JSON.stringify(rows,null,2));const video=page.video();await context.close();await video.saveAs('design/venue-v2/chromium-touch-scroll.webm');await browser.close();console.log('Trusted touch navigation Page 5 → 6 → 7 → 6 → 5 passed.');
