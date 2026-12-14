import {openInvitation} from './enter-invitation.js';
import {test,expect} from '@playwright/test';

const waitAt=async(page,id)=>expect.poll(()=>page.locator(`#${id}`).evaluate(el=>Math.abs(el.getBoundingClientRect().top))).toBeLessThan(1);

test('family text starts on entry, reveals in order, stays visible after partial and complete exits',async({page,browserName})=>{
 test.setTimeout(30000);await page.setViewportSize({width:390,height:844});await page.emulateMedia({reducedMotion:'no-preference'});
 await openInvitation(page,'/');const family=page.locator('#invitation');await expect(family).toHaveAttribute('data-ready','true');
 await expect(family).toHaveAttribute('data-family-observed','true');await expect(family).toHaveAttribute('data-family-entered','false');
 expect(await family.evaluate(el=>el.getAnimations({subtree:true}).filter(a=>a.animationName.startsWith('family-')).length)).toBe(0);
 await page.locator('.opening-explore').click();await expect(family).toHaveAttribute('data-family-entered','true');
 const entrance=await family.evaluate(el=>{
  // Early lines can finish while the explicit smooth scroll is still moving.
  const timings=[...el.querySelectorAll('.family-reveal')].map(n=>getComputedStyle(n)).filter(s=>s.animationName==='family-text-entry').map(s=>({delay:parseFloat(s.animationDelay)*1000,duration:parseFloat(s.animationDuration)*1000}));
  return{height:el.offsetHeight,delays:timings.map(t=>t.delay),lastOpacity:getComputedStyle(el.querySelector('.family-blessing')).opacity,completion:Math.max(...timings.map(t=>t.delay+t.duration))};
 });
 expect(entrance.delays).toHaveLength(13);expect(entrance.delays).toEqual([...entrance.delays].sort((a,b)=>a-b));expect(entrance.lastOpacity).toBe('0');
 expect(entrance.completion).toBeGreaterThanOrEqual(1500);expect(entrance.completion).toBeLessThanOrEqual(2050);
 await waitAt(page,'invitation');const main=page.locator('main'),position=await main.evaluate(el=>el.scrollTop);
 await page.waitForTimeout(2100);await expect(family.locator('.family-blessing')).toHaveCSS('opacity','1');
 expect(await family.evaluate(el=>el.offsetHeight)).toBe(entrance.height);expect(await main.evaluate(el=>el.scrollTop)).toBe(position);
 if(browserName==='chromium'){
  const session=await page.context().newCDPSession(page);
  await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:195,y:800}]});
  for(let i=1;i<=12;i++){await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:195,y:800-750*i/12}]});await page.waitForTimeout(20)}
  const partial=await family.evaluate(el=>{const r=el.getBoundingClientRect();return{visible:Math.max(0,Math.min(r.bottom,innerHeight)-Math.max(r.top,0)),entered:el.dataset.familyEntered,opacity:getComputedStyle(el.querySelector('.family-blessing')).opacity}});
  expect(partial.visible).toBeGreaterThan(0);expect(partial.visible).toBeLessThan(844*.18);expect(partial.entered).toBe('true');expect(partial.opacity).toBe('1');
  for(let i=1;i<=12;i++){await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:195,y:50+750*i/12}]});await page.waitForTimeout(20)}
  await page.waitForTimeout(100);await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await main.evaluate(n=>n.scrollTop=document.getElementById('invitation').offsetTop);await waitAt(page,'invitation');await session.detach();
 }
 await main.evaluate(n=>n.scrollTop=document.getElementById('wedding').offsetTop);await waitAt(page,'wedding');await expect(family).toHaveAttribute('data-family-entered','true');
 await main.evaluate(n=>n.scrollTop=document.getElementById('invitation').offsetTop);await expect(family).toHaveAttribute('data-family-entered','true');
 expect(await family.evaluate(el=>el.getAnimations({subtree:true}).some(a=>a.animationName==='family-text-entry'&&a.playState!=='finished'))).toBe(false);
 await waitAt(page,'invitation');await page.waitForTimeout(2100);await expect(family.locator('.family-blessing')).toHaveCSS('opacity','1');
 await page.emulateMedia({reducedMotion:'reduce'});expect(await family.evaluate(el=>el.getAnimations({subtree:true}).length)).toBe(0);
});

test('of lettering is visually centred and clears the groom calligraphy',async({page})=>{
 for(const[width,height]of[[360,640],[390,664],[390,844],[430,932],[1440,960]]){
  await page.setViewportSize({width,height});await openInvitation(page,'/');const section=page.locator('#wedding');await expect(section).toHaveAttribute('data-ready','true');await section.evaluate(el=>el.scrollIntoView({behavior:'instant'}));
  const layout=await section.evaluate(el=>{
   const box=s=>el.querySelector(s).getBoundingClientRect(),title=box('.wedding-title'),of=box('.wedding-of'),style=getComputedStyle(el.querySelector('.wedding-of')),ctx=document.createElement('canvas').getContext('2d');
   const ink=s=>{const n=el.querySelector(s),r=n.getBoundingClientRect(),c=getComputedStyle(n);ctx.font=`${c.fontStyle} ${c.fontWeight} ${c.fontSize} ${c.fontFamily}`;const m=ctx.measureText(n.textContent),baseline=r.top+(parseFloat(c.lineHeight)-m.fontBoundingBoxAscent-m.fontBoundingBoxDescent)/2+m.fontBoundingBoxAscent;return{top:baseline-m.actualBoundingBoxAscent,bottom:baseline+m.actualBoundingBoxDescent,center:r.left+(r.width-m.width)/2+(m.actualBoundingBoxRight-m.actualBoundingBoxLeft)/2}};
   const word=ink('.wedding-of'),groom=ink('.wedding-groom');return{center:word.center,topGap:word.top-title.bottom,bottomGap:groom.top-word.bottom,ofSize:parseFloat(style.fontSize),position:style.position,fontStyle:style.fontStyle,height:el.offsetHeight,titleHeight:title.height,ofHeight:of.height};
  });
  expect(Math.abs(layout.center-width/2)).toBeLessThan(.6);expect(layout.topGap).toBeGreaterThan(0);expect(layout.bottomGap).toBeGreaterThan(0);expect(Math.abs(layout.topGap-layout.bottomGap)).toBeLessThan(2);
  expect(layout.ofSize).toBeGreaterThanOrEqual(19);expect(layout.position).toBe('static');expect(layout.fontStyle).toBe('italic');expect(layout.height).toBe(height);expect(layout.titleHeight).toBeGreaterThan(layout.ofHeight);
 }
});

test('reception calligraphy stays unmasked throughout its real scroll entrance',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.emulateMedia({reducedMotion:'no-preference'});await openInvitation(page,'/');
 const section=page.locator('#receptions');await expect(section).toHaveAttribute('data-ready','true');
 await page.locator('.opening-explore').click();await waitAt(page,'invitation');await page.locator('main').evaluate(n=>n.scrollTo({top:document.getElementById('wedding').offsetTop,behavior:'instant'}));await waitAt(page,'wedding');await page.locator('main').evaluate(n=>n.scrollTo({top:document.getElementById('receptions').offsetTop,behavior:'smooth'}));
 await expect(section).toHaveAttribute('data-entered','true');
 for(let frame=0;frame<6;frame++){
  const state=await section.locator('.reception-title').evaluate(el=>{
   const root=getComputedStyle(el),parent=getComputedStyle(el.parentElement);
   const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
   return{rootClip:root.clipPath,parentClip:parent.clipPath,rootOverflow:root.overflow,lines:[...el.children].map(line=>{const c=getComputedStyle(line),r=line.getBoundingClientRect();ctx.font=`${c.fontStyle} ${c.fontWeight} ${c.fontSize} ${c.fontFamily}`;const m=ctx.measureText(line.textContent),start=r.left+(r.width-m.width)/2;return{clip:c.clipPath,mask:c.maskImage,overflow:c.overflow,opacity:+c.opacity,left:start-m.actualBoundingBoxLeft,right:start+m.actualBoundingBoxRight,animation:c.animationName}})};
  });
  expect(state.rootClip).toBe('none');expect(state.parentClip).toBe('none');expect(state.rootOverflow).toBe('visible');
  for(const line of state.lines){expect(line.clip).toBe('none');expect(line.mask).toBe('none');expect(line.overflow).toBe('visible');expect(line.left).toBeGreaterThan(0);expect(line.right).toBeLessThan(390);expect(line.animation).toBe('reception-heading-entry')}
  await page.screenshot({path:`design/final-refinements/${test.info().project.name}-reception-frame-${frame}.png`});await page.waitForTimeout(150);
 }
 await waitAt(page,'receptions');await expect(section.locator('.reception-title-line').first()).toHaveCSS('opacity','1');await expect(section.locator('.reception-title-line').last()).toHaveCSS('opacity','1');
});
