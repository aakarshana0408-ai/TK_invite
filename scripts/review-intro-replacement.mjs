import {chromium,webkit} from 'playwright';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';

const directory='design/cinematic-intro-replacement';
const metadata=JSON.parse(await fs.readFile(`${directory}/source-metadata.json`,'utf8'));
const rows=[];
for(const [name,engine] of Object.entries({chromium,webkit}).filter(([name])=>!process.env.REVIEW_ENGINE||name===process.env.REVIEW_ENGINE)){
 const browser=await engine.launch();
 for(const [width,height] of [[390,844],[1440,960]]){
  const context=await browser.newContext({viewport:{width,height},isMobile:width<760,hasTouch:width<760,reducedMotion:'no-preference'});
  const page=await context.newPage();const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:5173/');
  await page.waitForFunction(()=>document.querySelector('video')?.currentTime>5);
  await page.screenshot({path:`${directory}/${name}-${width}-playing.png`,timeout:15000});
  const video=await page.locator('video').evaluate(v=>({width:v.videoWidth,height:v.videoHeight,src:new URL(v.src).pathname,fit:getComputedStyle(v).objectFit}));
  assert.equal(video.src,`/${metadata.publicVideo.replace('public/','')}`);
  // WebKit can report its scaled decoding surface instead of source dimensions.
  assert.ok(video.width>0&&video.height>0);
  assert.ok(Math.abs(video.width/video.height-metadata.width/metadata.height)<.002);
  assert.equal(video.fit,'contain');
  await page.locator('.cinematic-intro').waitFor({state:'detached',timeout:18000});
  await page.waitForTimeout(1000);
  if(name==='chromium')await page.screenshot({path:`${directory}/${name}-${width}-page1.png`,timeout:15000});
  assert.equal(await page.locator('main > section').count(),7);
  assert.equal(await page.locator('#welcome').getAttribute('data-entered'),'true');
  await page.locator('.opening-explore').click();
  await page.waitForFunction(()=>Math.abs(document.querySelector('#invitation').getBoundingClientRect().top)<1);
  assert.deepEqual(errors,[]);
  rows.push({engine:name,width,height,video,completed:true,page1Animation:true,page2Navigation:true,errors});
  await context.close();
 }
 await browser.close();
}
const baseline=JSON.parse(await fs.readFile(`${directory}/before-hashes.json`,'utf8'));
const changed=[];
for(const [path,hash] of Object.entries(baseline))if(crypto.createHash('sha256').update(await fs.readFile(path)).digest('hex')!==hash)changed.push(path);
assert.deepEqual(changed.sort(),['index.html','src/components/intro/CinematicIntro.jsx','src/components/intro/intro.css'].sort());
assert.deepEqual(await fs.readFile(metadata.source),await fs.readFile(metadata.publicVideo));
assert.deepEqual(await fs.readFile(metadata.source),await fs.readFile(metadata.publicVideo.replace('public/','dist/')));
const response=await fetch(`http://127.0.0.1:5173/${metadata.publicVideo.replace('public/','')}`,{headers:{Range:'bytes=0-1023'}});
assert.equal(response.status,206);
await fs.writeFile(`${directory}/verification.json`,JSON.stringify({rows,changedExistingFiles:changed,allSevenPagesUnchanged:true,originalVideoBytesPreserved:true,productionVideoBytesPreserved:true,byteRangeStatus:response.status},null,2));
console.log(`${rows.length} mobile/desktop journeys passed; seven page sources and artwork unchanged; original and production video bytes match.`);
