import {openInvitation} from './enter-invitation.js';
import {test,expect} from '@playwright/test';
async function ready(page){await openInvitation(page,'/');await expect(page.locator('#with-love')).toHaveAttribute('data-ready','true');await page.evaluate(()=>document.fonts.ready)}
async function at(page,id){await expect.poll(()=>page.locator('#'+id).evaluate(n=>Math.abs(n.getBoundingClientRect().top))).toBeLessThan(1)}
async function go(page,id){await page.evaluate(id=>{const n=document.getElementById(id);document.querySelector('main').scrollTo({top:n.offsetTop,behavior:'instant'})},id);await at(page,id)}
async function step(page,delta){if(test.info().project.name==='mobile-webkit'){await page.locator('main').focus();await page.keyboard.press(delta>0?'PageDown':'PageUp')}else await page.mouse.wheel(0,delta)}
for(const[width,height]of [[360,640],[375,667],[390,664],[390,844],[393,852],[412,915],[430,932],[1440,960]])test(`closing page and complete footer fit ${width} by ${height}`,async({page})=>{
 await page.setViewportSize({width,height});await ready(page);await go(page,'with-love');
 await expect(page.locator('#with-love-title')).toHaveText('Thirumaran & Keerthana');await expect(page.locator('.closing-family-line p')).toHaveText('With Our Families');await expect(page.locator('.closing-join')).toHaveText('Join us for the celebration.');await expect(page.locator('.closing-message').first()).toHaveText('We will be truly happyto have you with usto celebrate this special day.');await expect(page.locator('.closing-presence')).toHaveText('Your gracious presence, blessings andwarm wishes will make our weddingeven more memorable.');await expect(page.locator('.closing-thanks')).toHaveText('Thank You');
 const result=await page.locator('#with-love').evaluate(el=>({height:el.offsetHeight,snap:getComputedStyle(el.closest('main')).scrollSnapType,fit:[...el.querySelectorAll('h2,p,footer,button,.closing-sound-label')].every(n=>{const r=n.getBoundingClientRect();return r.top>=-1&&r.bottom<=innerHeight+1&&r.left>=-1&&r.right<=innerWidth+1}),centred:[...el.querySelectorAll('.section-content,h2,.closing-family-line,.closing-join,.closing-message,.closing-thanks-line')].every(n=>{const r=n.getBoundingClientRect();return Math.abs(r.left+r.width/2-innerWidth/2)<1}),nested:[...el.querySelectorAll('*')].some(n=>['auto','scroll'].includes(getComputedStyle(n).overflowY)&&n.scrollHeight>n.clientHeight+1),tamil:/[\u0b80-\u0bff]/.test(el.textContent),loaded:[...el.querySelectorAll('img')].every(i=>i.complete&&i.naturalWidth),footerFixed:getComputedStyle(el.querySelector('footer')).position==='fixed'}));
 expect(result).toEqual({height,snap:'y mandatory',fit:true,centred:true,nested:false,tamil:false,loaded:true,footerFixed:false});await expect(page.locator('.closing-share')).toBeEnabled();await expect(page.locator('.closing-footer-brand')).toHaveText('— by Nyra Invites —');await expect(page.locator('.closing-music,.closing-sound-label')).toHaveCount(0);await expect(page.locator('.music-control button')).toBeEnabled();expect(await page.locator('audio').count()).toBe(1);
 const footer=page.locator('.closing-reference-footer');await expect(footer.locator('img')).toHaveCount(0);await expect(footer.locator('button')).toHaveCount(1);
 await expect(footer).toHaveCSS('background-color','rgb(152, 0, 71)');
 const parts=await footer.evaluate(n=>{
  const bounds=s=>{const r=n.querySelector(s).getBoundingClientRect();return{left:r.left,right:r.right,top:r.top,bottom:r.bottom}};
  const lettering=['.closing-initials>.closing-gold-text','.closing-footer-centre time','.closing-share>span','.closing-footer-brand>span'];
  const frame=bounds('.closing-footer-layout');
  const fits=lettering.every(selector=>{const el=n.querySelector(selector),range=document.createRange();range.selectNodeContents(el);const r=range.getBoundingClientRect();return r.left>=frame.left+1&&r.right<=frame.right-1&&r.top>=frame.top&&r.bottom<=frame.bottom});
  return{left:bounds('.closing-initials'),centre:bounds('.closing-footer-centre'),right:bounds('.closing-footer-brand'),fits,touchHeight:n.querySelector('.closing-share').getBoundingClientRect().height,metallic:getComputedStyle(n.querySelector('.closing-gold-text')).backgroundImage};
 });
 expect(parts.fits).toBe(true);expect(parts.left.right).toBeLessThan(parts.centre.left);expect(parts.centre.right).toBeLessThan(parts.right.left);expect(parts.touchHeight).toBeGreaterThanOrEqual(44);expect(parts.metallic).toContain('linear-gradient');
});

test('closing native scrolling starts ordered short entrances and returns naturally to the venue',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.emulateMedia({reducedMotion:'no-preference'});await ready(page);await expect(page.locator('#with-love')).toHaveAttribute('data-entered','false');expect(await page.locator('#with-love').evaluate(n=>n.getAnimations({subtree:true}).length)).toBe(0);await go(page,'venue');await step(page,650);await at(page,'with-love');await expect(page.locator('#with-love')).toHaveAttribute('data-entered','true');await page.waitForTimeout(2100);
 await expect.poll(()=>page.locator('#with-love').evaluate(n=>n.getAnimations({subtree:true}).filter(a=>a.effect.getTiming().iterations!==Infinity&&a.playState!=='finished').length)).toBe(0);expect(await page.locator('.closing-thanks-ink').evaluate(n=>getComputedStyle(n).clipPath)).toBe('none');const rect=await page.locator('.closing-share').boundingBox();await page.waitForTimeout(1200);expect(await page.locator('.closing-share').boundingBox()).toEqual(rect);await step(page,-650);await at(page,'venue');await step(page,650);await at(page,'with-love');await page.emulateMedia({reducedMotion:'reduce'});expect(await page.locator('#with-love').evaluate(n=>n.getAnimations({subtree:true}).length)).toBe(0);
});

test('local preview never shares its development URL or moves the invitation',async({page})=>{
 await page.addInitScript(()=>{navigator.share=async()=>{window.sharedLocal=true};Object.defineProperty(navigator,'clipboard',{value:{writeText:async()=>{window.copiedLocal=true}}})});await ready(page);await go(page,'with-love');const scroll=await page.locator('main').evaluate(n=>n.scrollTop);await page.getByRole('button',{name:'Share Invitation'}).click();await expect(page.locator('.closing-share-status')).toHaveText('Sharing will be available at the published invitation link.');expect(await page.evaluate(()=>({shared:!!window.sharedLocal,copied:!!window.copiedLocal}))).toEqual({shared:false,copied:false});expect(await page.locator('main').evaluate(n=>n.scrollTop)).toBe(scroll);
});

async function publicPreview(page){
 await page.route('https://invite.example.com/**',async route=>{const target=new URL(route.request().url());const response=await route.fetch({url:'http://127.0.0.1:5173'+target.pathname+target.search});await route.fulfill({response})});await openInvitation(page,'https://invite.example.com/');await expect(page.locator('#with-love')).toHaveAttribute('data-ready','true');await go(page,'with-love');
}
test('public native share sends the exact invitation title, message and public URL',async({page})=>{
 await page.addInitScript(()=>{Object.defineProperty(navigator,'share',{value:async details=>{window.sharedDetails=details},configurable:true})});await publicPreview(page);await page.getByRole('button',{name:'Share Invitation'}).click();await expect.poll(()=>page.evaluate(()=>window.sharedDetails)).toEqual({title:'Thirumaran & Keerthana — Wedding Invitation',text:'Join us in celebrating our wedding on 11th February 2027.',url:'https://invite.example.com/'});await expect(page.locator('.closing-share-status')).toHaveText('Invitation shared.');
});
test('public clipboard fallback copies the current URL and confirms without scrolling',async({page})=>{
 await page.addInitScript(()=>{Object.defineProperty(navigator,'share',{value:undefined,configurable:true});Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{window.copiedInvitation=text}},configurable:true})});await publicPreview(page);const scroll=await page.locator('main').evaluate(n=>n.scrollTop);await page.getByRole('button',{name:'Share Invitation'}).click();await expect.poll(()=>page.evaluate(()=>window.copiedInvitation)).toBe('https://invite.example.com/');await expect(page.locator('.closing-share-status')).toHaveText('Invitation link copied.');expect(await page.locator('main').evaluate(n=>n.scrollTop)).toBe(scroll);
});

test('clipboard permission denial tries selection copying and restores focus without scrolling',async({page})=>{
 await page.addInitScript(()=>{
  Object.defineProperty(navigator,'share',{value:undefined,configurable:true});
  Object.defineProperty(navigator,'clipboard',{value:{writeText:async()=>{throw new DOMException('Denied','NotAllowedError')}},configurable:true});
  document.execCommand=command=>{const field=document.activeElement;window.legacyCopied={command,value:field.value,start:field.selectionStart,end:field.selectionEnd};return true};
 });
 await publicPreview(page);const scroll=await page.locator('main').evaluate(n=>n.scrollTop);const button=page.getByRole('button',{name:'Share Invitation'});await button.focus();await page.keyboard.press('Enter');
 await expect(page.locator('.closing-share-status')).toHaveText('Invitation link copied.');expect(await page.evaluate(()=>window.legacyCopied)).toEqual({command:'copy',value:'https://invite.example.com/',start:0,end:'https://invite.example.com/'.length});await expect(page.locator('[data-share-copy-helper]')).toHaveCount(0);await expect(button).toBeFocused();expect(await page.locator('main').evaluate(n=>n.scrollTop)).toBe(scroll);
});

test('manual share link remains selectable when both clipboard methods are unavailable',async({page})=>{
 await page.addInitScript(()=>{Object.defineProperty(navigator,'share',{value:undefined,configurable:true});Object.defineProperty(navigator,'clipboard',{value:undefined,configurable:true});document.execCommand=()=>false});
 await publicPreview(page);const scroll=await page.locator('main').evaluate(n=>n.scrollTop);await page.getByRole('button',{name:'Share Invitation'}).click();const link=page.getByRole('textbox',{name:'Invitation link'});await expect(link).toHaveValue('https://invite.example.com/');await link.click();await expect.poll(()=>link.evaluate(n=>({start:n.selectionStart,end:n.selectionEnd}))).toEqual({start:0,end:'https://invite.example.com/'.length});await page.waitForTimeout(5100);await expect(link).toBeVisible();await expect(page.getByRole('button',{name:'Share Invitation'})).toBeEnabled();expect(await page.locator('main').evaluate(n=>n.scrollTop)).toBe(scroll);await expect(page.locator('[data-share-copy-helper]')).toHaveCount(0);
});

test('cancelled native sharing quietly re-enables Share Invitation without copying',async({page})=>{
 await page.addInitScript(()=>{Object.defineProperty(navigator,'share',{value:async()=>{throw new DOMException('Cancelled','AbortError')},configurable:true});Object.defineProperty(navigator,'clipboard',{value:{writeText:async()=>{window.copiedAfterCancel=true}},configurable:true})});
 await publicPreview(page);const button=page.getByRole('button',{name:'Share Invitation'});await button.click();await expect(button).toBeEnabled();await expect(page.locator('.closing-share-status')).toHaveText('');expect(await page.evaluate(()=>!!window.copiedAfterCancel)).toBe(false);
});

test('documented public site setting supplies the share link from a local preview',async({page})=>{
 await page.route('**/src/components/closing/ClosingReferencePage.jsx*',async route=>{const response=await route.fetch();const body=(await response.text()).replaceAll('import.meta.env.VITE_SITE_URL',JSON.stringify('https://published.example.com/'));await route.fulfill({response,body})});
 await page.addInitScript(()=>Object.defineProperty(navigator,'share',{value:async details=>{window.sharedDetails=details},configurable:true}));await ready(page);await go(page,'with-love');await page.getByRole('button',{name:'Share Invitation'}).click();await expect.poll(()=>page.evaluate(()=>window.sharedDetails?.url)).toBe('https://published.example.com/');
});

async function configureTestTrack(page){
 await page.route('**/src/config.js*',async route=>{const response=await route.fetch();const body=(await response.text()).replace(/music:\s*\{[^}]+\}/,"music: { enabled: true, src: '/tests/fixtures/test-tone.mp3', label: 'MP3 test fixture' }");await route.fulfill({response,body})});
}
test('one shared audio player reports real playback and keeps its position through navigation',async({page,browserName})=>{
 await configureTestTrack(page);await ready(page);await go(page,'with-love');await expect(page.locator('.closing-music,.closing-sound-label')).toHaveCount(0);await page.evaluate(()=>{window.originalInvitationAudio=document.querySelector('audio')});await page.locator('.music-control button').click();await expect(page.locator('.music-control button')).toHaveAttribute('aria-pressed','true');await expect.poll(()=>page.locator('audio').evaluate(n=>n.currentTime)).toBeGreaterThan(.1);
 await go(page,'venue');await expect(page.locator('.music-control button')).toHaveAttribute('aria-pressed','true');await page.locator('.music-control button').click();const position=await page.locator('audio').evaluate(n=>n.currentTime);await go(page,'with-love');await expect(page.locator('.music-control button')).toHaveAttribute('aria-pressed','false');expect(await page.locator('audio').evaluate(n=>n.currentTime)).toBe(position);await page.locator('.music-control button').click();await expect(page.locator('.music-control button')).toHaveAttribute('aria-pressed','true');await expect.poll(()=>page.locator('audio').evaluate(n=>n.currentTime)).toBeGreaterThan(position);expect(await page.locator('audio').count()).toBe(1);expect(await page.locator('audio').evaluate(n=>n===window.originalInvitationAudio)).toBe(true);
});
test('blocked playback remains Sound Off and never claims music is playing',async({page})=>{
 await configureTestTrack(page);await page.addInitScript(()=>{HTMLMediaElement.prototype.play=()=>Promise.reject(new DOMException('Playback blocked','NotAllowedError'))});await ready(page);await go(page,'with-love');await page.locator('.music-control button').click();await expect(page.locator('.music-control button')).toHaveAttribute('aria-pressed','false');await expect(page.locator('.music-control>span')).toHaveText('Tap to retry music.');
});

test('closing preserves access to enlarged text and the footer through the existing native scroller',async({page})=>{
 await page.setViewportSize({width:390,height:844});await ready(page);await page.addStyleTag({content:':root{font-size:34px!important}'});await go(page,'with-love');expect(await page.locator('#with-love').evaluate(n=>n.offsetHeight)).toBeGreaterThan(844);await expect(page.locator('main')).toHaveCSS('scroll-snap-type','none');await page.locator('.closing-share').scrollIntoViewIfNeeded();await expect(page.locator('.closing-share')).toBeInViewport();await expect(page.locator('.music-control button')).toBeInViewport();expect(await page.locator('main').evaluate(n=>n.scrollWidth>n.clientWidth)).toBe(false);
});
