import {test,expect} from '@playwright/test';

for(const [width,height] of [[360,640],[390,664],[390,844],[430,932],[1440,960],[844,390]])test(`minimal ivory welcome is exactly centred at ${width} by ${height}`,async({page})=>{
 await page.setViewportSize({width,height});await page.goto('/',{waitUntil:'domcontentloaded'});
 await expect(page.locator('.welcome-gold-monogram')).toBeVisible();
 await page.locator('.welcome-gold-monogram img').evaluate(i=>i.decode());
 const layout=await page.locator('.cinematic-welcome').evaluate(el=>{
  const composition=el.querySelector('.welcome-composition'),monogram=el.querySelector('.welcome-gold-monogram'),button=el.querySelector('.welcome-play');
  const c=composition.getBoundingClientRect(),m=monogram.getBoundingClientRect(),b=button.getBoundingClientRect(),style=getComputedStyle(button);
  const fits=r=>r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight;
  return {background:getComputedStyle(el).backgroundColor,backgroundImage:getComputedStyle(el).backgroundImage,text:el.innerText,images:el.querySelectorAll('img').length,children:[...composition.children].map(n=>n.tagName),fit:[c,m,b].every(fits),cx:c.left+c.width/2,cy:c.top+c.height/2,monogramCentre:m.left+m.width/2,buttonCentre:b.left+b.width/2,gap:b.top-m.bottom,buttonWidth:b.width,buttonHeight:b.height,radius:style.borderTopLeftRadius,border:style.borderTopWidth,borderColor:style.borderTopColor,horizontalOverflow:el.scrollWidth>innerWidth,verticalOverflow:el.scrollHeight>innerHeight,src:monogram.querySelector('img').getAttribute('src'),extra:el.querySelectorAll('.welcome-canopy,.welcome-lotus,.welcome-temple-arch,.welcome-kolam,.welcome-silk,.welcome-divider,.welcome-prompt,circle').length};
 });
 expect(layout.background).toBe('rgb(255, 242, 223)');expect(layout.backgroundImage).toBe('none');expect(layout.text).toBe('Play');expect(layout.images).toBe(1);expect(layout.children).toEqual(['FIGURE','BUTTON']);expect(layout.extra).toBe(0);expect(layout.fit).toBe(true);
 for(const x of [layout.cx,layout.monogramCentre,layout.buttonCentre])expect(Math.abs(x-width/2)).toBeLessThan(1);expect(Math.abs(layout.cy-height/2)).toBeLessThan(1);
 expect(layout.gap).toBeGreaterThanOrEqual(22);expect(layout.gap).toBeLessThanOrEqual(34);expect(layout.buttonWidth).toBe(96);expect(layout.buttonHeight).toBe(46);expect(layout.radius).toBe('6px');expect(layout.border).toBe('1px');expect(layout.borderColor).toBe('rgb(177, 139, 50)');expect(layout.horizontalOverflow||layout.verticalOverflow).toBe(false);expect(layout.src).toBe('/assets/welcome/golden-tk-monogram.png');
 await expect(page.getByRole('button',{name:'Begin invitation',exact:true})).toBeEnabled();expect(await page.locator('video').evaluate(v=>v.paused)).toBe(true);expect(await page.locator('audio').evaluate(a=>a.paused)).toBe(true);
});

test('only the monogram shimmer and button fade animate, with reduced motion supported',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'});await page.goto('/',{waitUntil:'domcontentloaded'});await expect(page.locator('.welcome-gold-monogram')).toBeVisible();
 const styles=await page.locator('.cinematic-welcome').evaluate(el=>({light:getComputedStyle(el.querySelector('.welcome-metallic-light')).animationName,button:getComputedStyle(el.querySelector('.welcome-play')).animationName,monogram:getComputedStyle(el.querySelector('.welcome-gold-monogram')).animationName,rotate:getComputedStyle(el.querySelector('.welcome-gold-monogram')).rotate}));
 expect(styles).toEqual({light:'welcome-metallic-sweep',button:'welcome-play-fade',monogram:'none',rotate:'none'});
 await page.emulateMedia({reducedMotion:'reduce'});expect(await page.locator('.cinematic-welcome').evaluate(el=>el.getAnimations({subtree:true}).length)).toBe(0);await expect(page.locator('.welcome-play')).toHaveCSS('opacity','1');
 await page.locator('.welcome-play').click();await expect(page.locator('.music-control button')).toHaveAttribute('aria-pressed','true');await page.locator('.intro-skip').click();await expect(page.locator('.cinematic-intro')).toHaveCount(0);
});
