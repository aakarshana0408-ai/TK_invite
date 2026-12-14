import {chromium,webkit} from 'playwright';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';

const sizes=[[360,640],[375,667],[390,664],[390,844],[393,852],[412,915],[430,932],[1440,960]];
const records=[];
for(const[name,engine]of Object.entries({chromium,webkit})){
 const browser=await engine.launch();
 for(const[width,height]of sizes){
  const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
  await page.goto('http://127.0.0.1:5173/');await page.locator('#save-the-date[data-ready=true]').waitFor();
  await page.evaluate(()=>{const el=document.querySelector('#save-the-date');document.querySelector('main').scrollTo({top:el.offsetTop,behavior:'instant'})});await page.waitForTimeout(200);
  const layout=await page.locator('#save-the-date').evaluate(el=>{
   const main=el.closest('main');return{height:el.offsetHeight,snap:getComputedStyle(main).scrollSnapType,
    textVisible:[...el.querySelectorAll('.save-wording>*,.save-countdown-frame,.save-bottom-lotus')].every(n=>{const r=n.getBoundingClientRect();return r.top>=-.5&&r.bottom<=innerHeight+.5&&r.left>=-.5&&r.right<=innerWidth+.5}),
    imageProportions:[...el.querySelectorAll('img')].every(n=>{const r=n.getBoundingClientRect();return Math.abs(r.width/r.height-n.naturalWidth/n.naturalHeight)<.01}),
    horizontalOverflow:main.scrollWidth>main.clientWidth,nestedScroll:[...el.querySelectorAll('*')].some(n=>['scroll','auto'].includes(getComputedStyle(n).overflowY)&&n.scrollHeight>n.clientHeight+1)};
  });
  assert.equal(layout.height,height);assert.equal(layout.snap,'y mandatory');assert.equal(layout.textVisible,true);assert.equal(layout.imageProportions,true);assert.equal(layout.horizontalOverflow,false);assert.equal(layout.nestedScroll,false);
  await page.screenshot({path:`design/save-date/${name}-${width}x${height}.png`});records.push({engine:name,width,height,...layout});await page.close();
 }
 const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'no-preference',recordVideo:{dir:'design/save-date/videos',size:{width:390,height:844}}});
 const page=await context.newPage();await page.goto('http://127.0.0.1:5173/');await page.locator('#save-the-date[data-ready=true]').waitFor();await page.evaluate(()=>{const el=document.querySelector('#receptions');document.querySelector('main').scrollTo({top:el.offsetTop,behavior:'instant'})});await page.waitForTimeout(2100);
 await page.mouse.wheel(0,650);await page.locator('#save-the-date[data-entered=true]').waitFor();await page.waitForTimeout(2100);await page.screenshot({path:`design/save-date/${name}-animated-final.png`});
 assert.ok(await page.locator('#save-the-date').evaluate(el=>Math.abs(el.getBoundingClientRect().top)<1));
 await page.mouse.wheel(0,650);await page.waitForTimeout(1200);assert.ok(await page.locator('#venue').evaluate(el=>Math.abs(el.getBoundingClientRect().top)<1));
 await page.mouse.wheel(0,-650);await page.waitForTimeout(1200);assert.ok(await page.locator('#save-the-date').evaluate(el=>Math.abs(el.getBoundingClientRect().top)<1));
 const video=page.video();await context.close();await video.saveAs(`design/save-date/${name}-actual-scroll.webm`);await browser.close();
}
await fs.writeFile('design/save-date/layouts.json',JSON.stringify(records,null,2));
await fs.writeFile('design/save-date/review.html',`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Save the Date — Page 5 Review</title><style>body{margin:32px;background:#fff3e2;color:#451b12;font:18px Georgia,serif}a{color:#800c0e}h1{font-weight:400}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:24px}figure{margin:0}img,video{display:block;max-width:100%;max-height:760px;object-fit:contain;object-position:top}figcaption{padding:12px 0}section{margin:32px 0}</style><h1>Page 5 — Save the Date</h1><p>Original reference artwork extracted into responsive layers. HTML names, date and live countdown. Arrival animation finishes within two seconds; garlands sway gently.</p><p><a href="http://127.0.0.1:5173/">Open the invitation and scroll to Page 5</a> · <a href="layouts.json">16 Chromium/WebKit layout checks</a> · <a href="scope-check.json">Runtime scope check</a></p><section><main><figure><figcaption>Approved reference</figcaption><img src="reference.png" alt="Original Save the Date reference"></figure><figure><figcaption>390 × 844 mobile render</figcaption><img src="chromium-390x844.png" alt="Responsive mobile Save the Date"></figure><figure><figcaption>360 × 640 compact mobile</figcaption><img src="chromium-360x640.png" alt="Compact mobile Save the Date"></figure></main></section><section><h2>Actual scroll through Pages 4, 5 and 6</h2><main>${['chromium','webkit'].map(name=>`<figure><figcaption>${name}</figcaption><video controls preload="metadata" src="${name}-actual-scroll.webm"></video></figure>`).join('')}</main></section><section><h2>Responsive renders</h2><main>${records.map(r=>`<figure><figcaption>${r.engine}: ${r.width} × ${r.height}</figcaption><img loading="lazy" src="${r.engine}-${r.width}x${r.height}.png" alt="Save the Date at ${r.width} by ${r.height}"></figure>`).join('')}</main></section></html>`);
console.log(`${records.length} responsive layouts passed, two actual scroll videos saved.`);
