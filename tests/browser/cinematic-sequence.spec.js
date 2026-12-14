import {test,expect} from '@playwright/test';
import fs from 'node:fs/promises';

const decorations=['.opening-frame .frame-art','.hero-ganesha'];
const layers=['.monogram-letter-k','.monogram-letter-t','.monogram-botanical-wreath','.monogram-peacock-feather','.hero-names','.hero-date','.hero-tagline','.hero-scenery .cohesive-scene','.opening-explore'];
for(const skip of [false,true])test(`${skip?'skipped':'complete'} intro immediately crossfades and starts the coordinated opening timeline`,async({page},info)=>{
 test.setTimeout(45000);await page.emulateMedia({reducedMotion:'no-preference'});
 await page.goto('/',{waitUntil:'domcontentloaded'});await page.locator('#welcome[data-ready=true]').waitFor();
 await page.evaluate(selectors=>{
  window.sequenceEvents=[];window.sequenceSamples=[];window.musicEvents=[];
  const audio=document.querySelector('audio');window.originalSequenceAudio=audio;
  for(const type of ['pause','volumechange','seeking'])audio.addEventListener(type,()=>window.musicEvents.push({type,time:audio.currentTime}));
  document.addEventListener('animationstart',event=>{if(event.target.closest('#welcome'))window.sequenceEvents.push({type:'start',name:event.animationName,target:event.target.getAttribute('class')||'',at:performance.now()})});
  document.addEventListener('animationend',event=>{if(event.target.closest('#welcome'))window.sequenceEvents.push({type:'end',name:event.animationName,target:event.target.getAttribute('class')||'',at:performance.now()})});
  document.querySelector('video').addEventListener('ended',()=>{window.sequenceEnded=performance.now();window.sequenceEndedOpacity=+getComputedStyle(document.querySelector('.cinematic-intro')).opacity});
  new MutationObserver(()=>{if(document.querySelector('#welcome').dataset.entered==='true'&&!window.sequenceReveal)window.sequenceReveal=performance.now()}).observe(document.querySelector('#welcome'),{attributes:true,attributeFilter:['data-entered']});
  window.sequenceInterval=setInterval(()=>{
   const video=document.querySelector('video'),overlay=document.querySelector('.cinematic-intro');
   window.sequenceSamples.push({at:performance.now(),videoTime:video?.currentTime,duration:video?.duration,videoPaused:video?.paused,overlayOpacity:overlay?+getComputedStyle(overlay).opacity:0,entered:document.querySelector('#welcome').dataset.entered,decorations:[...document.querySelectorAll('.opening-frame .frame-art,.hero-ganesha')].map(n=>({opacity:+getComputedStyle(n).opacity,loaded:[...n.querySelectorAll('img')].every(i=>i.complete&&i.naturalWidth>0)})),audioTime:audio.currentTime,volume:audio.volume,paused:audio.paused,layers:selectors.map(s=>+getComputedStyle(document.querySelector(s)).opacity)});
  },80);
 },layers);
 await page.locator('.welcome-play').click();await expect.poll(()=>page.locator('video').evaluate(v=>v.currentTime)).toBeGreaterThan(.15);
 await expect(page.locator('#welcome')).toHaveAttribute('data-entered','false');
 for(const selector of decorations)await expect(page.locator(selector)).toHaveCSS('opacity','1');
 for(const selector of layers)await expect(page.locator(selector)).toHaveCSS('opacity','0');
 if(skip)await page.locator('.intro-skip').click();
 await expect(page.locator('.cinematic-intro')).toHaveAttribute('data-dissolving','true',{timeout:14000});
 await expect(page.locator('#welcome')).toHaveAttribute('data-entered','true');
 const schedule=await page.evaluate(selectors=>selectors.map(s=>{const n=document.querySelector(s),animation=n.getAnimations().find(a=>a.effect.target===n);return{selector:s,start:animation.startTime,...animation.effect.getComputedTiming()}}),layers);
 expect(await page.locator('video').evaluate(v=>v.paused)).toBe(true);
 expect(await page.locator('.cinematic-intro').evaluate(n=>n.getAnimations().find(a=>a.effect.target===n).effect.getComputedTiming().duration)).toBe(900);
 await expect(page.locator('.cinematic-intro')).toHaveCSS('background-color','rgba(0, 0, 0, 0)');
 await expect.poll(()=>page.locator('.cinematic-intro').evaluate(n=>{const opacity=+getComputedStyle(n).opacity;return opacity>.1&&opacity<.8})).toBe(true);
 await fs.mkdir('design/intro-timing',{recursive:true});
 await page.screenshot({path:`design/intro-timing/${info.project.name}-${skip?'skip':'natural'}-crossfade.png`,scale:'css'});
 await expect(page.locator('.cinematic-intro')).toHaveCount(0);
 // Sample a partially drawn circular mask in the actual browser renderer.
 await expect(page.locator('.monogram-botanical-wreath')).toHaveCSS('animation-name','opening-wreath-draw');
 await expect.poll(()=>page.locator('.monogram-botanical-wreath').evaluate(n=>parseFloat(getComputedStyle(n).getPropertyValue('--opening-wreath-angle')))).toBeGreaterThan(10);
 const angle=await page.locator('.monogram-botanical-wreath').evaluate(n=>parseFloat(getComputedStyle(n).getPropertyValue('--opening-wreath-angle')));
 expect(angle).toBeLessThan(360);
 await page.screenshot({path:`design/intro-timing/${info.project.name}-${skip?'skip':'natural'}-wreath.png`,scale:'css'});
 await expect(page.locator('.opening-explore')).toHaveCSS('opacity','1',{timeout:10000});
 await expect(page.locator('.hero-scenery .cohesive-scene')).toHaveCSS('opacity','1');
 await expect(page.locator('.opening-explore')).toHaveCSS('pointer-events','auto');
 const result=await page.evaluate(()=>{clearInterval(window.sequenceInterval);return{events:window.sequenceEvents,samples:window.sequenceSamples,reveal:window.sequenceReveal,ended:window.sequenceEnded,endedOpacity:window.sequenceEndedOpacity,music:window.musicEvents,sameAudio:document.querySelector('audio')===window.originalSequenceAudio,playing:!window.originalSequenceAudio.paused}});
 result.schedule=schedule;
 await fs.writeFile(`design/intro-timing/${info.project.name}-${skip?'skip':'natural'}-timeline.json`,JSON.stringify(result,null,2));
 const starts=layers.map(selector=>result.events.find(e=>e.type==='start'&&e.target.split(' ').includes(selector.split(' ').at(-1).slice(1))));
 expect(starts.every(Boolean)).toBe(true);
 const stageDelays=[0,.05,1.1,2.3,2.85,2.85,2.85,2.85,2.85];
 // Native media decoding and screenshots can defer event delivery on Windows.
 // Assert the browser's actual animation clock, then independently check order.
 schedule.forEach((stage,index)=>{expect(stage.delay).toBeCloseTo(stageDelays[index]*1000,3);expect(Math.abs(stage.start-schedule[0].start)).toBeLessThan(100)});
 expect(3350-schedule[3].endTime).toBeCloseTo(500,3);
 expect(Math.max(...schedule.slice(4).map(stage=>stage.endTime))-schedule[4].delay).toBeCloseTo(800,3);
 for(let index=1;index<4;index++)expect(starts[index].at).toBeGreaterThanOrEqual(starts[index-1].at);
 expect(Math.max(...starts.slice(4).map(e=>e.at))-Math.min(...starts.slice(4).map(e=>e.at))).toBeLessThan(100);
 const final=result.events.find(e=>e.type==='end'&&e.name==='opening-explore-reveal');
 expect(schedule.at(-1).endTime).toBeCloseTo(3650,3);expect(final.at-result.reveal).toBeGreaterThanOrEqual(3500);expect(final.at-result.reveal).toBeLessThan(5500);
 expect(result.samples.every(s=>s.decorations.every(d=>d.opacity===1&&d.loaded))).toBe(true);
 if(!skip){
  expect(result.reveal).toBeGreaterThanOrEqual(result.ended);
  expect(result.reveal-result.ended).toBeLessThan(150);
  const beforeEnd=result.samples.filter(s=>s.videoTime<s.duration-.05&&s.videoTime>0);
  expect(beforeEnd.every(s=>s.overlayOpacity===1&&s.entered==='false')).toBe(true);
  const dissolve=result.samples.filter(s=>s.overlayOpacity>0&&s.overlayOpacity<.99);
  expect(dissolve.length).toBeGreaterThan(1);
  for(let index=1;index<dissolve.length;index++)expect(dissolve[index].overlayOpacity).toBeLessThanOrEqual(dissolve[index-1].overlayOpacity);
  expect(dissolve.every(s=>s.entered==='true'&&s.videoPaused)).toBe(true);
  expect(dissolve.some(s=>s.layers[0]>0)).toBe(true);
  expect(result.endedOpacity).toBe(1);
 }
 expect(result.sameAudio&&result.playing).toBe(true);
 expect(result.music.filter(e=>e.type==='pause'||e.type==='volumechange')).toEqual([]);
 expect(result.samples.every(s=>s.volume===1)).toBe(true);
 await page.screenshot({path:`design/intro-timing/${info.project.name}-${skip?'skip':'natural'}-complete.png`,scale:'css'});
 await fs.writeFile(`design/intro-timing/${info.project.name}-${skip?'skip':'natural'}-timeline.json`,JSON.stringify(result,null,2));
 await page.locator('.opening-explore').click();await expect.poll(()=>page.locator('#invitation').evaluate(n=>Math.abs(n.getBoundingClientRect().top))).toBeLessThan(1);
 await page.evaluate(()=>document.querySelector('main').scrollTo({top:0,behavior:'instant'}));
 await expect.poll(()=>page.locator('#welcome').evaluate(n=>Math.abs(n.getBoundingClientRect().top))).toBeLessThan(1);
 await expect(page.locator('.opening-explore')).toHaveCSS('opacity','1');
 expect(await page.evaluate(()=>window.sequenceEvents.filter(e=>e.type==='start'&&e.name==='opening-wreath-draw').length)).toBe(1);
});
