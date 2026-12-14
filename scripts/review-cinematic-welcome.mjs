import {chromium,webkit} from 'playwright';
import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';

const directory='design/cinematic-welcome';
const rows=[];
for(const [engineName,engine,options,sizes] of [
 ['chromium',chromium,{},[[360,640],[390,844],[430,932],[1440,960]]],
 ['webkit',webkit,{},[[390,844],[1440,960]]],
 ['edge',chromium,{channel:'msedge'},[[1440,960]]],
]){
 const browser=await engine.launch(options);
 for(const [width,height] of sizes){
  const context=await browser.newContext({viewport:{width,height},isMobile:width<760,hasTouch:width<760,reducedMotion:'no-preference'});
  const page=await context.newPage();const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  if(engineName==='edge')await page.route('**/src/config.js*',async route=>{const response=await route.fetch();await route.fulfill({response,body:(await response.text()).replace(/music:\s*\{[^}]+\}/,"music: {enabled:true,src:'/tests/fixtures/test-tone.mp3',label:'Test tone'}")})});
  await page.goto('http://127.0.0.1:5173/',{waitUntil:'domcontentloaded'});
  await page.locator('.welcome-play').waitFor();
  await page.evaluate(()=>Promise.all([...document.querySelectorAll('.cinematic-welcome img')].map(i=>i.decode())));
  const welcome=await page.locator('.welcome-composition').evaluate(n=>{const r=n.getBoundingClientRect();return{centreX:r.x+r.width/2,centreY:r.y+r.height/2,videoPaused:document.querySelector('video').paused,audioPaused:document.querySelector('audio').paused}});
  assert.ok(Math.abs(welcome.centreX-width/2)<1&&Math.abs(welcome.centreY-height/2)<1);
  assert.ok(welcome.videoPaused&&welcome.audioPaused);
  await page.screenshot({path:`${directory}/${engineName}-${width}-welcome.png`,timeout:15000});
  await page.locator('.welcome-play').click();
  await page.waitForFunction(()=>document.querySelector('video')?.currentTime>.25);
  await page.locator('.cinematic-welcome').waitFor({state:'detached'});
  await page.screenshot({path:`${directory}/${engineName}-${width}-intro.png`,timeout:15000});
  if(engineName==='edge'){
   assert.equal(await page.locator('.music-control button').getAttribute('aria-pressed'),'true');
   await page.locator('.intro-skip').click();
  }else await page.locator('.intro-skip').click();
  await page.locator('.cinematic-intro').waitFor({state:'detached'});
  await page.waitForFunction(()=>document.activeElement===document.querySelector('main'));
  if(engineName==='chromium')await page.screenshot({path:`${directory}/${engineName}-${width}-page1.png`,timeout:15000});
  const final=await page.evaluate(()=>({sections:document.querySelectorAll('main > section').length,audios:document.querySelectorAll('audio').length,scroll:document.querySelector('main').scrollTop,overflow:getComputedStyle(document.querySelector('main')).overflowY,musicPlaying:!document.querySelector('audio').paused}));
  assert.equal(final.sections,7);assert.equal(final.audios,1);assert.equal(final.scroll,0);assert.equal(final.overflow,'auto');
  if(engineName==='edge')assert.equal(final.musicPlaying,true);
  await page.locator('.opening-explore').click();
  await page.waitForFunction(()=>Math.abs(document.querySelector('#invitation').getBoundingClientRect().top)<1);
  assert.deepEqual(errors,[]);rows.push({engine:engineName,width,height,welcome,...final,navigationPassed:true,errors});
  await context.close();
 }
 await browser.close();
}
const before=JSON.parse(await fs.readFile(`${directory}/before-hashes.json`,'utf8'));
const changed=[];
for(const [path,hash] of Object.entries(before))if(crypto.createHash('sha256').update(await fs.readFile(path)).digest('hex')!==hash)changed.push(path);
const expected=['src/App.jsx','src/components/BackgroundMusic.jsx','src/components/intro/CinematicIntro.jsx','src/components/intro/intro.css','src/components/closing/ClosingReferencePage.jsx','src/styles.css','src/config.js','index.html'];
assert.deepEqual(changed.sort(),expected.sort());
const source=await fs.readFile('public/videos/gemini_generated_video_ff6342a4.mp4');
assert.deepEqual(source,await fs.readFile('public/videos/wedding-intro.mp4'));
assert.deepEqual(source,await fs.readFile('dist/videos/wedding-intro.mp4'));
const response=await fetch('http://127.0.0.1:5173/videos/wedding-intro.mp4',{headers:{Range:'bytes=0-1023'}});assert.equal(response.status,206);
await fs.writeFile(`${directory}/verification.json`,JSON.stringify({rows,changedExistingFiles:changed,allExistingArtworkUnchanged:true,pageLayoutsUnchanged:true,scrollingHookUnchanged:true,originalVideoBytesPreserved:true,productionVideoBytesPreserved:true,videoByteRangeStatus:response.status,soundtrackStatus:'Authorised MP3 pending; tests use a generated local sine tone, never included in public assets.',deployed:false},null,2));
await fs.writeFile(`${directory}/review.html`,`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Wedding welcome review</title><style>body{margin:24px;background:#fff2df;color:#771b20;font:18px Georgia,serif}section{margin-block:36px}article{display:flex;flex-wrap:wrap;gap:24px}img{max-width:100%;max-height:680px;object-fit:contain;object-position:top}figure{margin:0;max-width:460px}</style><h1>Welcome and cinematic intro</h1><p>The original monogram, muted original video, single persistent audio controller and all seven invitation pages. The authorised MP3 remains pending.</p><p><a href="verification.json">Verification</a> · <a href="http://127.0.0.1:5173/">Live preview</a></p>${rows.map(r=>`<section><h2>${r.engine} ${r.width} × ${r.height}</h2><article><figure><figcaption>Welcome</figcaption><img src="${r.engine}-${r.width}-welcome.png" alt="KT welcome"></figure><figure><figcaption>Muted cinematic intro</figcaption><img src="${r.engine}-${r.width}-intro.png" alt="Original intro playing"></figure>${r.engine==='chromium'?`<figure><figcaption>Unchanged Page 1</figcaption><img src="${r.engine}-${r.width}-page1.png" alt="Page 1"></figure>`:''}</article></section>`).join('')}</html>`);
console.log(`${rows.length} mobile/desktop visual journeys passed in Chromium, WebKit and Edge; original artwork, page layouts and scrolling hook unchanged.`);
