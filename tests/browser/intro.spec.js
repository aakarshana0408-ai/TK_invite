import {test,expect} from '@playwright/test';

async function open(page){await page.emulateMedia({reducedMotion:'no-preference'});await page.goto('/',{waitUntil:'domcontentloaded'});await expect(page.locator('.welcome-play')).toBeVisible()}
async function begin(page){await page.getByRole('button',{name:'Begin invitation',exact:true}).click()}
async function playing(page){await expect.poll(()=>page.locator('video').evaluate(v=>v.currentTime),{timeout:12000}).toBeGreaterThan(.15)}
async function entered(page){await expect(page.locator('.cinematic-intro')).toHaveCount(0,{timeout:20000});await expect(page.locator('#welcome')).toHaveAttribute('data-entered','true');await expect(page.locator('main')).not.toHaveAttribute('inert');await expect(page.locator('main')).toHaveCSS('overflow-y','auto');await expect(page.locator('main')).toBeFocused();expect(await page.locator('main').evaluate(n=>n.scrollTop)).toBe(0)}
async function go(page,id){await page.evaluate(id=>document.querySelector('main').scrollTo({top:document.getElementById(id).offsetTop,behavior:'instant'}),id);await expect.poll(()=>page.locator('#'+id).evaluate(n=>Math.abs(n.getBoundingClientRect().top))).toBeLessThan(1)}
async function track(page){
 // Generated quiet sine tone: test-only, never included in the deployed website.
 // Serve through Vite: Windows WebKit's media stack bypasses mocked routes.
 await page.route('**/src/config.js*',async route=>{const response=await route.fetch();const body=(await response.text()).replace(/music:\s*\{[^}]+\}/,"music: { enabled: true, src: '/tests/fixtures/test-tone.mp3', label: 'MP3 test fixture' }");await route.fulfill({response,body})});
 await page.addInitScript(()=>{
  window.playRequests=[];window.audioEvents=[];
  const play=HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play=function(){if(!window.playRequests.length){window.playTurnOpen=true;queueMicrotask(()=>window.playTurnOpen=false)}window.playRequests.push({type:this.tagName,time:this.currentTime,active:navigator.userActivation?.isActive,sameTurn:window.playTurnOpen,at:performance.now()});return play.call(this)};
  for(const type of ['playing','pause','seeking','ended'])document.addEventListener(type,e=>{if(e.target.tagName==='AUDIO')window.audioEvents.push({type,time:e.target.currentTime})},true);
 });
}

for(const[width,height]of [[360,640],[390,844],[430,932],[1440,960]])test(`welcome is centred and full original video fits ${width} by ${height}`,async({page})=>{
 await page.setViewportSize({width,height});await open(page);
 await expect(page.locator('.cinematic-shell')).toHaveAttribute('data-intro-phase','welcome');
 const welcome=await page.locator('.welcome-composition').evaluate(n=>{const r=n.getBoundingClientRect();return{cx:r.x+r.width/2,cy:r.y+r.height/2,top:r.top,bottom:r.bottom,text:n.innerText}});
 expect(Math.abs(welcome.cx-width/2)).toBeLessThan(1);expect(Math.abs(welcome.cy-height/2)).toBeLessThan(1);expect(welcome.top).toBeGreaterThan(0);expect(welcome.bottom).toBeLessThan(height);expect(welcome.text).toBe('Play');
 await expect(page.locator('.welcome-gold-monogram')).toBeVisible();await expect(page.locator('.intro-skip')).toHaveCount(0);expect(await page.locator('video').evaluate(v=>v.paused&&v.currentTime===0)).toBe(true);expect(await page.locator('audio').evaluate(v=>v.paused)).toBe(true);
 expect(await page.locator('video').evaluate(v=>({fit:getComputedStyle(v).objectFit,inline:v.playsInline,muted:v.muted,controls:v.controls,loop:v.loop,auto:v.autoplay,preload:v.preload,src:new URL(v.src).pathname}))).toEqual({fit:'contain',inline:true,muted:true,controls:false,loop:false,auto:false,preload:'auto',src:'/videos/wedding-intro.mp4'});
 await expect(page.locator('#welcome')).toHaveAttribute('data-entered','false');expect(await page.locator('#welcome .monogram-peacock-feather img').evaluate(n=>getComputedStyle(n).animationPlayState)).toBe('paused');
 await begin(page);await playing(page);await expect(page.locator('.cinematic-welcome')).toHaveCount(0);await expect(page.locator('.intro-skip')).toBeInViewport();await expect(page.locator('.music-control button')).toBeInViewport();await page.locator('.intro-skip').click();await entered(page);
});

test('one gesture starts music and video; natural end crossfades with uninterrupted looping music',async({page})=>{
 test.setTimeout(45000);await track(page);
 await page.addInitScript(()=>{
  window.introEvents=[];
  document.addEventListener('ended',e=>{if(e.target.tagName==='VIDEO')window.introEvents.push({type:'ended',at:performance.now(),time:e.target.currentTime,duration:e.target.duration})},true);
  new MutationObserver(items=>{for(const item of items)if(item.target.matches?.('.cinematic-shell'))window.introEvents.push({type:item.target.dataset.introPhase,at:performance.now(),entered:document.querySelector('#welcome')?.dataset.entered})}).observe(document,{subtree:true,attributes:true,attributeFilter:['data-intro-phase']});
 });
 await open(page);await page.evaluate(()=>{window.originalAudio=document.querySelector('audio')});await begin(page);await playing(page);await expect(page.locator('.music-control button')).toHaveAttribute('aria-pressed','true');await expect(page.locator('audio')).toHaveAttribute('loop','');
 const requests=await page.evaluate(()=>window.playRequests);expect(requests.map(r=>r.type)).toEqual(['AUDIO','VIDEO']);expect(requests.every(r=>r.active&&r.sameTurn)).toBe(true);expect(requests[0].time).toBeCloseTo(.5,3);expect(requests[1].time).toBe(0);
 expect(await page.locator('video').evaluate(v=>v.muted)).toBe(true);await entered(page);
 const events=await page.evaluate(()=>window.introEvents),end=events.find(e=>e.type==='ended'),done=events.find(e=>e.type==='done');
 expect(events.filter(e=>e.type==='ended')).toHaveLength(1);expect(end.time).toBeCloseTo(end.duration,2);expect(done.at).toBeGreaterThanOrEqual(end.at);expect(done.entered).toBe('true');expect(done.at-end.at).toBeGreaterThanOrEqual(800);expect(done.at-end.at).toBeLessThan(1500);
 expect(await page.evaluate(()=>document.querySelector('audio')===window.originalAudio&&!window.originalAudio.paused)).toBe(true);
 // Native loop backends may emit pause at the seek to zero; it must resume.
 expect(await page.evaluate(()=>window.audioEvents.filter(e=>e.type==='pause'&&e.time>.1))).toEqual([]);
 await expect(page.locator('main > section')).toHaveCount(7);await expect(page.locator('.hero-date-day')).toHaveText('11');await expect(page.locator('.hero-date-weekday')).toHaveText('THURSDAY');
 for(const id of ['invitation','wedding','receptions','save-the-date','venue','with-love'])await go(page,id);
 await expect(page.locator('.music-control button')).toHaveAttribute('aria-pressed','true');await page.locator('.closing-share').click();await go(page,'welcome');await expect(page.locator('video,.cinematic-intro')).toHaveCount(0);
 expect(await page.evaluate(()=>window.playRequests.filter(r=>r.type==='AUDIO').slice(1).every(r=>r.time<.1))).toBe(true);expect(await page.evaluate(()=>window.audioEvents.filter(e=>e.type==='pause'&&e.time>.1))).toEqual([]);expect(await page.locator('audio').count()).toBe(1);expect(await page.locator('audio').evaluate(a=>a.paused)).toBe(false);
});

test('skip preserves music and the floating control pauses and resumes at the previous position',async({page})=>{
 await track(page);await open(page);await begin(page);await playing(page);await expect(page.locator('.music-control button')).toHaveAttribute('aria-pressed','true');
 await page.evaluate(()=>{window.originalIntroVideo=document.querySelector('video');window.originalAudio=document.querySelector('audio')});
 if(test.info().project.name!=='mobile-webkit')await page.mouse.wheel(0,700);await page.keyboard.press('PageDown');expect(await page.locator('main').evaluate(n=>n.scrollTop)).toBe(0);
 await page.locator('.intro-skip').click();await expect(page.locator('#welcome')).toHaveAttribute('data-entered','true');expect(await page.locator('#welcome .monogram-letter-k').evaluate(n=>n.getAnimations().some(a=>a.playState==='running'))).toBe(true);await entered(page);
 expect(await page.evaluate(()=>window.originalIntroVideo.paused&&window.originalIntroVideo.muted&&!window.originalIntroVideo.isConnected)).toBe(true);expect(await page.evaluate(()=>window.audioEvents.filter(e=>e.type==='pause'))).toEqual([]);
 await page.locator('.music-control button').click();const position=await page.locator('audio').evaluate(a=>a.currentTime);expect(position).toBeGreaterThan(.1);await go(page,'with-love');await expect(page.locator('.music-control button')).toHaveAttribute('aria-pressed','false');expect(await page.locator('audio').evaluate(a=>a.currentTime)).toBe(position);
 await page.locator('.music-control button').click();await expect(page.locator('.music-control button')).toHaveAttribute('aria-pressed','true');await expect.poll(()=>page.locator('audio').evaluate(a=>a.currentTime)).toBeGreaterThan(position);
 await page.locator('.music-control button').click();await expect(page.locator('.music-control button')).toHaveAttribute('aria-pressed','false');expect(await page.evaluate(()=>document.querySelector('audio')===window.originalAudio)).toBe(true);
 await page.locator('.music-control button').click();await expect(page.locator('.music-control button')).toHaveAttribute('aria-pressed','true');await go(page,'venue');await go(page,'with-love');expect(await page.locator('audio').count()).toBe(1);
 expect(await page.evaluate(()=>[...document.querySelectorAll('*')].filter(n=>['auto','scroll'].includes(getComputedStyle(n).overflowY)&&n.scrollHeight>n.clientHeight+1).map(n=>n.tagName))).toEqual(['MAIN']);
});

test('video playback rejection falls through to Page 1 while music keeps playing',async({page})=>{
 await track(page);await page.addInitScript(()=>{const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){return this.tagName==='VIDEO'?Promise.reject(new DOMException('Blocked playback','NotAllowedError')):play.call(this)}});
 await open(page);await begin(page);await entered(page);await expect(page.locator('.music-control button')).toHaveAttribute('aria-pressed','true');
});

test('failed video loading preserves welcome until the guest begins then enters Page 1',async({page})=>{
 await page.route('**/videos/*.mp4*',route=>route.abort('failed'));await open(page);await expect(page.locator('.cinematic-shell')).toHaveAttribute('data-intro-phase','welcome');await begin(page);await entered(page);
});

test('slow loading retains welcome, offers skip and automatically releases a stalled intro',async({page})=>{
 await page.addInitScript(()=>{const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){return this.tagName==='VIDEO'?new Promise(()=>{}):play.call(this)}});
 await page.route('**/videos/*.mp4*',()=>new Promise(()=>{}));await open(page);await begin(page);await expect(page.locator('.welcome-play')).toHaveAttribute('aria-busy','true');await expect(page.locator('.cinematic-welcome')).toBeVisible();await expect(page.locator('.intro-skip')).toBeInViewport();await entered(page);
});

test('blocked audio can retry from the floating control without restarting the video',async({page})=>{
 await track(page);await page.addInitScript(()=>{const play=HTMLMediaElement.prototype.play;let blocked=true;HTMLMediaElement.prototype.play=function(){if(this.tagName==='AUDIO'&&blocked){blocked=false;return Promise.reject(new DOMException('Blocked audio','NotAllowedError'))}return play.call(this)}});
 await open(page);await begin(page);await playing(page);await expect(page.locator('.music-control button')).toHaveAttribute('aria-pressed','false');await expect(page.locator('.music-control>span')).toHaveText('Tap to retry music.');const before=await page.locator('video').evaluate(v=>v.currentTime);
 await page.locator('.music-control button').click();await expect(page.locator('.music-control button')).toHaveAttribute('aria-pressed','true');expect(await page.locator('video').evaluate(v=>v.currentTime)).toBeGreaterThanOrEqual(before);await page.locator('.intro-skip').click();await entered(page);
});

test('missing authorised soundtrack makes no broken audio request and leaves the invitation usable',async({page})=>{
 await page.route('**/src/config.js*',async route=>{const response=await route.fetch();await route.fulfill({response,body:(await response.text()).replace(/music:\s*\{[^}]+\}/,"music: { enabled: false, src: '', label: 'Unavailable track' }")})});
 const audioRequests=[];page.on('request',r=>{if(r.resourceType()==='media'&&r.url().includes('/audio/'))audioRequests.push(r.url())});await open(page);expect(await page.locator('audio').getAttribute('src')).toBeNull();await begin(page);await playing(page);await expect(page.locator('.music-control button')).toBeDisabled();await page.locator('.intro-skip').click();await entered(page);expect(audioRequests).toEqual([]);await go(page,'with-love');await expect(page.locator('.music-control button')).toBeDisabled();await expect(page.locator('.closing-music,.closing-sound-label')).toHaveCount(0);
});
