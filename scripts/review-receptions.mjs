import {chromium,webkit} from 'playwright';
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';

const folder='design/receptions';
const sizes=[[320,568],[360,640],[375,667],[390,664],[390,740],[390,844],[393,852],[412,915],[430,932],[1366,768],[1440,960]];
const report=[];
for(const [engine,type]of Object.entries({chromium,webkit})){
 const browser=await type.launch();
 const page=await browser.newPage({reducedMotion:'reduce'});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 for(const [width,height]of sizes){
  await page.setViewportSize({width,height});await page.goto('http://127.0.0.1:5173/');
  await page.locator('#receptions[data-ready=true]').waitFor();
  await page.locator('#receptions').evaluate(el=>el.scrollIntoView({behavior:'instant'}));
  await page.waitForFunction(()=>Math.abs(document.querySelector('#receptions').getBoundingClientRect().top)<1);
  await page.screenshot({path:`${folder}/${engine}-${width}x${height}.png`});
  const layout=await page.locator('#receptions').evaluate(el=>{
   const main=document.querySelector('main');
   const box=n=>{const r=n.getBoundingClientRect();return{left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height}};
   const stage=box(el.querySelector('.reception-stage')),door=box(el.querySelector('.reception-doorway'));
   const columns=[...el.querySelectorAll('.reception-column')].map(box);
   const nodes=[...el.querySelectorAll('h2,h3,h4,.reception-fact,.reception-top-lotus,.reception-doorway')].map(box);
   const dateOverflow=[...el.querySelectorAll('time>span')].some(n=>{const r=document.createRange();r.selectNodeContents(n);return r.getBoundingClientRect().right>n.closest('.reception-column').getBoundingClientRect().right+1});
   // Check the painted bird rather than its mostly transparent image box.
   const canvas=document.createElement('canvas');canvas.width=innerWidth;canvas.height=innerHeight;
   const ctx=canvas.getContext('2d',{willReadFrequently:true});
   const image=el.querySelector('.parrot-lower img'),r=image.getBoundingClientRect();ctx.drawImage(image,r.x,r.y,r.width,r.height);
   const pixels=ctx.getImageData(0,0,innerWidth,innerHeight).data;
   let birdOverlaps=0;for(const fact of el.querySelectorAll('.reception-fact')){const f=fact.getBoundingClientRect();for(let y=Math.max(0,Math.ceil(f.top));y<Math.min(innerHeight,Math.floor(f.bottom));y++)for(let x=Math.ceil(f.left);x<Math.floor(f.right);x++)if(pixels[(y*innerWidth+x)*4+3]>180)birdOverlaps++}
   return{height:el.offsetHeight,stage,door,columns,allContentVisible:nodes.every(r=>r.top>=-1&&r.bottom<=innerHeight+1&&r.left>=-1&&r.right<=innerWidth+1),dateOverflow,birdOverlaps,balanced:Math.abs(columns[0].width-columns[1].width)<1&&Math.abs(columns[0].top-columns[1].top)<1,centered:Math.abs(stage.left+stage.width/2-innerWidth/2)<1,allArtLoaded:[...el.querySelectorAll('img')].every(i=>i.complete&&i.naturalWidth),overflow:main.scrollWidth>main.clientWidth,scale:getComputedStyle(el.querySelector('.section-content')).scale,snap:getComputedStyle(main).scrollSnapType,overflowingOtherSections:[...main.children].filter(n=>n!==el&&n.offsetHeight>main.clientHeight+2).map(n=>n.id)};
  });
  report.push({engine,viewport:{width,height},...layout});
 }
 await page.setViewportSize({width:390,height:844});await page.emulateMedia({reducedMotion:'no-preference'});await page.goto('http://127.0.0.1:5173/');
 await page.locator('#receptions[data-ready=true]').waitFor();await page.locator('#receptions').evaluate(el=>el.scrollIntoView({behavior:'instant'}));
 await page.waitForTimeout(2300);await page.screenshot({path:`${folder}/${engine}-animated-complete.png`});
 if(await page.locator('#receptions').evaluate(el=>el.getAnimations({subtree:true}).filter(a=>a.effect.getTiming().iterations!==Infinity&&a.playState!=='finished').length))errors.push('Reception entrance unfinished after 2.3 seconds.');
 await browser.close();if(errors.length)throw new Error(JSON.stringify(errors));
}
const failures=report.filter(r=>r.height!==r.viewport.height||!r.allContentVisible||!r.balanced||!r.centered||!r.allArtLoaded||r.overflow||r.dateOverflow||r.birdOverlaps||r.scale!=='none'||r.snap!==(r.overflowingOtherSections.length?'none':'y mandatory'));
await writeFile(`${folder}/verification.json`,JSON.stringify({report,failures},null,2));
const hashes=JSON.parse(await readFile(`${folder}/before-hashes.json`));const changed=[];
for(const[p,old]of Object.entries(hashes)){const now=createHash('sha256').update(await readFile(p)).digest('hex');if(now!==old)changed.push(p)}
await writeFile(`${folder}/scope-check.json`,JSON.stringify({changedExistingFiles:changed,unchangedExistingFiles:Object.keys(hashes).length-changed.length},null,2));
if(changed.some(p=>p!=='src\\App.jsx'))throw new Error('Unexpected modification outside Page 4: '+changed.join(', '));
await writeFile(`${folder}/review.html`,`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Reception reference comparison</title><style>body{margin:24px;background:#fff0cd;color:#800b12;font:18px Georgia}h1,h2{font-weight:400}section{display:flex;gap:24px;align-items:flex-start;overflow:auto}figure{margin:0;flex:none}img{display:block;width:300px;height:auto}figcaption{padding:10px 0}a{color:inherit}</style><h1>Page 4: Reception Celebrations</h1><p>Original extracted artwork, real HTML typography, side-by-side receptions, and a complete doorway composition. Other pages and native navigation are preserved.</p><section>${[['reference.png','Approved reference'],['before.png','Previous Page 4'],['chromium-animated-complete.png','Chromium, entrance complete'],['webkit-animated-complete.png','WebKit, entrance complete']].map(([src,caption])=>`<figure><a href="${src}"><img src="${src}" alt="${caption}"></a><figcaption>${caption}</figcaption></figure>`).join('')}</section><h2>Mobile and desktop layouts</h2><section>${sizes.map(([w,h])=>`<figure><a href="chromium-${w}x${h}.png"><img src="chromium-${w}x${h}.png" alt="Reception at ${w} by ${h}"></a><figcaption>${w} × ${h}</figcaption></figure>`).join('')}</section><p><a href="extracted-assets.jpg">Extracted artwork</a> · <a href="verification.json">Measurements</a> · <a href="scope-check.json">Scope verification</a></p></html>`);
if(failures.length)throw new Error(JSON.stringify(failures));
console.log(JSON.stringify({captures:report.length+2,layoutChecks:report.length,failures:failures.length,changedExistingFiles:changed}));
