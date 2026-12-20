import {test,expect} from '@playwright/test';

async function begin(page){
 await page.goto('/',{waitUntil:'domcontentloaded'});
 await expect(page.locator('.welcome-play')).toBeVisible();
 await expect(page.locator('audio')).toHaveAttribute('src','/audio/wedding-music.mp3?v=30fc78e4a992');
 expect(await page.locator('audio').evaluate(a=>a.paused)).toBe(true);
 await page.evaluate(()=>{window.suppliedMusic=document.querySelector('audio');window.musicPauses=[];window.suppliedMusic.addEventListener('pause',()=>window.musicPauses.push(window.suppliedMusic.currentTime));const original=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){if(this.tagName==='AUDIO'&&window.initialMusicTime===undefined)window.initialMusicTime=this.currentTime;return original.call(this)}});
 await page.locator('.welcome-play').click();
 await expect(page.locator('.music-control button')).toHaveAttribute('aria-pressed','true');
 await expect.poll(()=>page.locator('audio').evaluate(a=>a.currentTime)).toBeGreaterThan(.15);
 expect(await page.locator('video').evaluate(v=>v.muted)).toBe(true);
 expect(await page.evaluate(()=>window.initialMusicTime)).toBe(0);
 await expect.poll(()=>page.locator('audio').evaluate(a=>a.duration)).toBeGreaterThan(64);
 expect(await page.locator('audio').evaluate(a=>a.duration)).toBeLessThan(65);
}
async function entered(page){await expect(page.locator('.cinematic-intro')).toHaveCount(0,{timeout:20000});await expect(page.locator('main')).toBeFocused()}

test('supplied violin cover from source 00:10 plays through the full intro and every invitation page',async({page})=>{
 test.setTimeout(45000);await begin(page);await entered(page);
 expect(await page.locator('audio').evaluate(a=>!a.paused&&a.currentTime>9&&a.error===null)).toBe(true);
 for(const id of ['invitation','wedding','receptions','save-the-date','venue','with-love']){
  await page.evaluate(id=>document.querySelector('main').scrollTo({top:document.getElementById(id).offsetTop,behavior:'instant'}),id);
  await expect.poll(()=>page.locator('#'+id).evaluate(n=>Math.abs(n.getBoundingClientRect().top))).toBeLessThan(1);
 }
 await expect(page.locator('.music-control button')).toHaveAttribute('aria-pressed','true');await expect(page.locator('.closing-music,.closing-sound-label')).toHaveCount(0);
 expect(await page.evaluate(()=>document.querySelector('audio')===window.suppliedMusic&&!window.suppliedMusic.paused)).toBe(true);
 expect(await page.evaluate(()=>window.musicPauses)).toEqual([]);await expect(page.locator('audio')).toHaveCount(1);
});

test('skip keeps supplied music playing and the floating control pauses and resumes the same track on the closing page',async({page})=>{
 await begin(page);await page.locator('.intro-skip').click();await entered(page);
 expect(await page.locator('audio').evaluate(a=>!a.paused)).toBe(true);
 expect(await page.evaluate(()=>window.musicPauses)).toEqual([]);
 await page.locator('.music-control button').click();const position=await page.locator('audio').evaluate(a=>a.currentTime);
 await page.evaluate(()=>document.querySelector('main').scrollTo({top:document.getElementById('with-love').offsetTop,behavior:'instant'}));
 await expect(page.locator('.music-control button')).toHaveAttribute('aria-pressed','false');
 expect(await page.locator('audio').evaluate(a=>a.currentTime)).toBe(position);
 await page.locator('.music-control button').click();await expect(page.locator('.music-control button')).toHaveAttribute('aria-pressed','true');
 await expect.poll(()=>page.locator('audio').evaluate(a=>a.currentTime)).toBeGreaterThan(position);
 expect(await page.evaluate(()=>document.querySelector('audio')===window.suppliedMusic)).toBe(true);
});

test('supplied track loops automatically and remains controllable after the loop',async({page})=>{
 await begin(page);await page.locator('.intro-skip').click();await entered(page);
 const duration=await page.locator('audio').evaluate(a=>a.duration);expect(duration).toBeGreaterThan(10);
 await page.locator('audio').evaluate(a=>{a.currentTime=a.duration-.7});
 await expect.poll(()=>page.locator('audio').evaluate(a=>a.currentTime),{timeout:8000}).toBeLessThan(2);
 await expect(page.locator('.music-control button')).toHaveAttribute('aria-pressed','true');
 await page.locator('.music-control button').click();expect(await page.locator('audio').evaluate(a=>a.paused)).toBe(true);
});
