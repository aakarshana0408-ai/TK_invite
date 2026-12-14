import {chromium,webkit} from 'playwright';
import {writeFile} from 'node:fs/promises';

const folder='design/wedding';
const sizes=[[360,640],[375,667],[390,664],[390,844],[393,852],[412,915],[430,932],[1440,960]];
const report=[];
for(const [engine,type] of [['chromium',chromium],['webkit',webkit]]){
 const browser=await type.launch();
 const page=await browser.newPage({reducedMotion:'reduce'});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 for(const [width,height] of sizes){
  await page.setViewportSize({width,height});await page.goto('http://127.0.0.1:5173/');
  await page.locator('#wedding[data-ready=true]').waitFor();
  await page.evaluate(()=>document.querySelector('main').scrollTo({top:document.querySelector('#wedding').offsetTop,behavior:'instant'}));
  await page.waitForFunction(()=>Math.abs(document.querySelector('#wedding').getBoundingClientRect().top)<1);
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  await page.screenshot({path:`${folder}/${engine}-${width}x${height}.png`});
  report.push({engine,viewport:{width,height},...await page.locator('#wedding').evaluate(el=>{
   const main=document.querySelector('main'),r=el.getBoundingClientRect();
   const text=[...el.querySelectorAll('h2,h3,p')];
   return {height:r.height,allTextVisible:text.every(n=>{const b=n.getBoundingClientRect();return b.top>=0&&b.bottom<=innerHeight&&b.left>=0&&b.right<=innerWidth}),centered:Math.abs(el.querySelector('.wedding-composition').getBoundingClientRect().left+el.querySelector('.wedding-composition').getBoundingClientRect().width/2-innerWidth/2)<1,horizontalOverflow:main.scrollWidth>main.clientWidth,scale:getComputedStyle(el.querySelector('.section-content')).scale,snap:getComputedStyle(main).scrollSnapType};
  })});
 }
 await page.setViewportSize({width:390,height:844});await page.emulateMedia({reducedMotion:'no-preference'});
 await page.goto('http://127.0.0.1:5173/');await page.locator('#wedding[data-ready=true]').waitFor();
 await page.evaluate(()=>document.querySelector('main').scrollTo({top:document.querySelector('#wedding').offsetTop,behavior:'instant'}));
 await page.waitForTimeout(2500);
 await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
 await page.screenshot({path:`${folder}/${engine}-animated-complete.png`});
 await browser.close();
 if(errors.length)throw new Error(JSON.stringify(errors));
}
await writeFile(`${folder}/verification.json`,JSON.stringify(report,null,2));
const failures=report.filter(r=>r.height!==r.viewport.height||!r.allTextVisible||!r.centered||r.horizontalOverflow||r.scale!=='none'||r.snap!=='y mandatory');
if(failures.length)throw new Error(JSON.stringify(failures));
await writeFile(`${folder}/review.html`,`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Page 3 reference comparison</title><style>body{margin:24px;background:#fff4dc;color:#800d19;font:18px Georgia}h1,h2{font-weight:400}section{display:flex;align-items:flex-start;gap:24px;overflow:auto}figure{margin:0;flex:none}img{width:300px;height:auto;display:block}figcaption{padding:10px 0}a{color:inherit}</style><h1>Page 3: Our Wedding</h1><p>Original decorative artwork and heading extracted from the supplied reference. Responsive HTML text, one-time entrances and subtle ambient animation. Other sections and native scrolling are unchanged.</p><section><figure><a href="reference.png"><img src="reference.png" alt="Approved Page 3 reference"></a><figcaption>Supplied reference</figcaption></figure><figure><a href="chromium-animated-complete.png"><img src="chromium-animated-complete.png" alt="Chromium after the entrance completes"></a><figcaption>Chromium, animation finished</figcaption></figure><figure><a href="webkit-animated-complete.png"><img src="webkit-animated-complete.png" alt="WebKit after the entrance completes"></a><figcaption>WebKit, animation finished</figcaption></figure></section><h2>Viewport checks</h2><section>${sizes.map(([w,h])=>`<figure><a href="chromium-${w}x${h}.png"><img src="chromium-${w}x${h}.png" alt="Page 3 at ${w} by ${h}"></a><figcaption>${w} × ${h}</figcaption></figure>`).join('')}</section><p><a href="extracted-assets.jpg">Extracted source artwork</a> · <a href="verification.json">Layout measurements</a></p></html>`);
console.log(JSON.stringify({captures:report.length+2,layoutChecks:report.length,failures:failures.length}));
