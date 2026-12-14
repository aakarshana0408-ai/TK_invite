import {chromium,webkit} from 'playwright';
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {existsSync} from 'node:fs';
import assert from 'node:assert/strict';

const folder='design/final-refinements';
const before=JSON.parse(await readFile(`${folder}/before.json`));
const report=[];
const settle=page=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
for(const[engine,type]of Object.entries({chromium,webkit})){
 const browser=await type.launch();
 const page=await browser.newPage({reducedMotion:'reduce'});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 for(const old of before){
  const{width,height}=old;await page.setViewportSize({width,height});await page.goto('http://127.0.0.1:5173/');
  await page.locator('#welcome[data-ready=true]').waitFor();await settle(page);
  const opening=await page.locator('#welcome').evaluate(el=>{
   const box=n=>{const r=n.getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height,bottom:r.bottom}};
   const geometry=Object.fromEntries(['.hero-ganesha','.kt-monogram','.hero-names','.hero-date','.hero-tagline','.hero-wording','.hero-scenery','.hero-scenery img','.opening-explore'].map(s=>[s,box(el.querySelector(s))]));
   const image=el.querySelector('.hero-scenery img'),r=image.getBoundingClientRect(),tag=el.querySelector('.hero-tagline'),t=tag.getBoundingClientRect(),style=getComputedStyle(tag);
   const canvas=document.createElement('canvas');canvas.width=innerWidth;canvas.height=innerHeight;
   const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,r.x,r.y,r.width,r.height);
   const art=ctx.getImageData(0,0,innerWidth,innerHeight).data;ctx.clearRect(0,0,innerWidth,innerHeight);
   ctx.font=`${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
   const m=ctx.measureText(tag.textContent),baseline=t.top+(t.height-m.fontBoundingBoxAscent-m.fontBoundingBoxDescent)/2+m.fontBoundingBoxAscent;
   ctx.fillText(tag.textContent,t.left,baseline);const ink=ctx.getImageData(0,0,innerWidth,innerHeight).data;
   let overlaps=0,firstCentralPaint=innerHeight;
   for(let y=Math.ceil(r.top);y<Math.min(innerHeight,Math.floor(r.bottom));y++)for(let x=Math.max(0,Math.ceil(r.left));x<Math.min(innerWidth,Math.floor(r.right));x++){
    const i=(y*innerWidth+x)*4;if(ink[i+3]>128&&art[i+3]>180)overlaps++;
    if(x>r.left+r.width*.3&&x<r.left+r.width*.7&&art[i+3]>200)firstCentralPaint=Math.min(firstCentralPaint,y);
   }
   return{geometry,overlaps,metricsAvailable:Number.isFinite(baseline),centralGap:firstCentralPaint-t.bottom,allArtLoaded:[...el.querySelectorAll('img')].every(i=>i.complete&&i.naturalWidth),height:el.offsetHeight};
  });
  assert(opening.allArtLoaded);assert.equal(opening.height,height);
  if(engine==='chromium')for(const s of['.hero-ganesha','.kt-monogram','.hero-wording','.hero-scenery','.hero-scenery img','.opening-explore'])assert.deepEqual(opening.geometry[s],old.opening[s],`${width}x${height} moved ${s}`);
  assert.equal(opening.overlaps,0,`${engine} ${width}x${height}: tagline touches artwork`);
  assert(opening.centralGap>15);
  for(const s of['.hero-names','.hero-date','.hero-tagline']){
   const r=opening.geometry[s];assert(Math.abs(r.x+r.width/2-width/2)<1);assert(r.y>old.opening[s].y);assert(Math.abs(r.width-old.opening[s].width)<.1);assert(Math.abs(r.height-old.opening[s].height)<.1);
  }
  const layouts=[];
  for(const id of['welcome','invitation','wedding','receptions']){
   const section=page.locator(`#${id}`);await section.evaluate(el=>el.scrollIntoView({behavior:'instant'}));await settle(page);
   const layout=await section.evaluate(el=>{
    const nodes=[...el.querySelectorAll('h1,h2,h3,h4,p,.reception-fact,.opening-explore')].filter(n=>!n.classList.contains('sr-only'));
    return{id:el.id,height:el.offsetHeight,allTextVisible:nodes.every(n=>{const r=n.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1&&r.top>=-1&&r.bottom<=innerHeight+1}),horizontalOverflow:document.querySelector('main').scrollWidth>innerWidth};
   });
   assert.equal(layout.height,height,`${id} height`);assert(layout.allTextVisible,`${id} text clips`);assert(!layout.horizontalOverflow);layouts.push(layout);
   if(id==='welcome'||id==='wedding'||width===390&&height===844||width===1440)await page.screenshot({path:`${folder}/${engine}-${width}x${height}-${id}.png`});
  }
  report.push({engine,width,height,opening,layouts});
 }
 await page.close();
 if(!process.argv.includes('--reuse-videos')||!existsSync(`${folder}/${engine}-scroll-animation.webm`)){
 const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'no-preference',recordVideo:{dir:`${folder}/videos`,size:{width:390,height:844}}});
 const tour=await context.newPage();const video=tour.video();
 await tour.goto('http://127.0.0.1:5173/');await tour.locator('#welcome[data-ready=true]').waitFor();
 await tour.locator('.opening-explore').click();await tour.locator('#invitation[data-family-entered=true]').waitFor();
 const timeline=[];
 for(const[phase,wait]of[['early',280],['middle',550],['finished',1350]]){
  await tour.waitForTimeout(wait);await tour.screenshot({path:`${folder}/${engine}-family-${phase}.png`});
  timeline.push({phase,...await tour.locator('#invitation').evaluate(el=>({entered:el.dataset.familyEntered,height:el.offsetHeight,kicker:getComputedStyle(el.querySelector('.family-kicker')).opacity,bride:getComputedStyle(el.querySelector('.family-bride .family-label')).opacity,closing:getComputedStyle(el.querySelector('.family-blessing')).opacity}))});
 }
 await tour.locator('main').focus();await tour.keyboard.press('PageDown');await tour.waitForFunction(()=>Math.abs(document.querySelector('#wedding').getBoundingClientRect().top)<1);
 await tour.waitForTimeout(1300);await tour.screenshot({path:`${folder}/${engine}-wedding-animated.png`});
 await tour.keyboard.press('PageDown');await tour.locator('#receptions[data-entered=true]').waitFor();
 for(let i=0;i<5;i++){await tour.waitForTimeout(i?200:150);await tour.screenshot({path:`${folder}/${engine}-reception-animation-${i}.png`})}
 await tour.keyboard.press('PageUp');await tour.waitForFunction(()=>Math.abs(document.querySelector('#wedding').getBoundingClientRect().top)<1);
 await tour.keyboard.press('PageUp');await tour.locator('#invitation[data-family-entered=true]').waitFor();await tour.waitForTimeout(250);await tour.screenshot({path:`${folder}/${engine}-family-replay.png`});
 await tour.waitForTimeout(2100);await context.close();await video.saveAs(`${folder}/${engine}-scroll-animation.webm`);
 await writeFile(`${folder}/${engine}-animation-timeline.json`,JSON.stringify(timeline,null,2));
 }
 await browser.close();assert.deepEqual(errors,[]);
}
const hashes=JSON.parse(await readFile(`${folder}/before-hashes.json`));const changed=[];
for(const[p,hash]of Object.entries(hashes)){const current=createHash('sha256').update(await readFile(p)).digest('hex');if(current!==hash)changed.push(p)}
const allowed=['src\\opening.css','src\\components\\family\\FamilyPage.jsx','src\\components\\family\\family.css','src\\components\\wedding\\wedding.css','src\\components\\receptions\\ReceptionPage.jsx','src\\components\\receptions\\receptions.css'];
assert(changed.every(p=>allowed.includes(p)));assert.equal(changed.length,allowed.length);
await writeFile(`${folder}/verification.json`,JSON.stringify({changed,unchangedExistingFiles:Object.keys(hashes).length-changed.length,report},null,2));
await writeFile(`${folder}/review.html`,`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Targeted refinements review</title><style>body{margin:24px;background:#fff2df;color:#771b20;font:18px Georgia}section{display:flex;gap:24px;overflow:auto;align-items:flex-start}figure{margin:0;flex:none}img,video{width:300px;height:auto;display:block}figcaption{padding:10px 0}a{color:inherit}</style><h1>Pages 1–4: targeted refinements</h1><p>Artwork assets, wedding information, global scrolling and Pages 5–7 are unchanged. Videos show native scrolling, staged family reveals, a complete exit and return, and the unmasked Reception lettering.</p><section>${['chromium','webkit'].map(e=>`<figure><video controls preload="metadata" src="${e}-scroll-animation.webm"></video><figcaption>${e}: actual scroll and animations</figcaption></figure>`).join('')}</section>${[['welcome','Page 1 spacing'],['invitation','Page 2 typography retained'],['wedding','Page 3 centred “of”'],['receptions','Page 4 heading placement retained']].map(([id,label])=>`<h2>${label}</h2><section>${[[`before-390x844-${id}.png`,'Before'],[`chromium-390x844-${id}.png`,'After, Chromium'],[`webkit-390x844-${id}.png`,'After, WebKit']].map(([src,caption])=>`<figure><img src="${src}" alt="${caption}: ${label}"><figcaption>${caption}</figcaption></figure>`).join('')}</section>`).join('')}<h2>Family reveal sequence</h2><section>${['early','middle','finished','replay'].map(phase=>`<figure><img src="chromium-family-${phase}.png" alt="Family reveal: ${phase}"><figcaption>${phase}</figcaption></figure>`).join('')}</section><h2>Reception entrance frames</h2><section>${[0,1,2,3,4].map(i=>`<figure><img src="chromium-reception-animation-${i}.png" alt="Reception animation frame ${i+1}"><figcaption>Frame ${i+1}</figcaption></figure>`).join('')}</section><p><a href="verification.json">Geometry, artwork preservation and source-scope checks</a></p></html>`);
console.log(JSON.stringify({viewports:report.length,sections:report.length*4,changedRuntimeFiles:changed.length,artworkAssetsChanged:0,videos:2}));
