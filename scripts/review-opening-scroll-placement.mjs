import {chromium,webkit} from 'playwright';
import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import path from 'node:path';
import assert from 'node:assert/strict';
import {openInvitation} from '../tests/browser/enter-invitation.js';

const dir='design/opening-scroll-placement';
await fs.mkdir(dir,{recursive:true});
const before=process.argv.includes('--before');
if(process.argv.includes('--verify-only')){
 const baseline=JSON.parse(await fs.readFile(`${dir}/before-hashes.json`,'utf8'));
 const changed=[];
 for(const [file,hash]of Object.entries(baseline))if(crypto.createHash('sha256').update(await fs.readFile(file)).digest('hex')!==hash)changed.push(file);
 assert.deepEqual(changed.sort(),['src\\components\\opening\\OpeningPage.jsx','src\\opening.css'].sort());
 const original=JSON.parse(await fs.readFile(`${dir}/before-layouts.json`,'utf8'));
 const final=JSON.parse(await fs.readFile(`${dir}/layouts.json`,'utf8'));
 for(const row of final){
  const old=original.find(r=>r.width===row.width&&r.height===row.height).boxes;
  for(const selector of ['.hero-ganesha','.kt-monogram','.hero-names','.hero-date-composition','.hero-tagline'])for(const key of ['x','y','width','height'])assert.ok(Math.abs(row.boxes[selector][key]-old[selector][key])<.6,`${row.engine} ${row.width} ${selector} ${key}`);
  const art=row.boxes['.hero-scenery img'];
  assert.ok(Math.abs(art.width-old['.hero-scenery img'].width)<.1);assert.ok(Math.abs(art.height-old['.hero-scenery img'].height)<.1);assert.ok(Math.abs(art.bottom-row.height)<.1);
 }
 await fs.writeFile(`${dir}/scope-check.json`,JSON.stringify({filesChecked:Object.keys(baseline).length,changedRuntimeFiles:changed,layoutsChecked:final.length,artworkBytesAndDimensionsUnchanged:true,upperDesignUnchanged:true,allOtherPagesUnchanged:true,scrollingArchitectureUnchanged:true},null,2));
 console.log('18 rendered layouts verified; only the opening component and CSS changed. Artwork, upper design, scrolling code and all other pages are unchanged.');
 process.exit(0);
}
if(before){
 const hashes={};
 async function walk(dir){for(const e of await fs.readdir(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory())await walk(p);else hashes[p]=crypto.createHash('sha256').update(await fs.readFile(p)).digest('hex')}}
 await walk('src');await walk('public');
 await fs.writeFile(`${dir}/before-hashes.json`,JSON.stringify(hashes,null,2));
}
const rows=[];
for(const [engineName,engine]of Object.entries(before?{chromium}:{chromium,webkit})){
 const browser=await engine.launch();
 for(const [width,height]of [[360,640],[375,667],[390,664],[390,844],[393,852],[412,915],[430,932],[1440,960],[1366,768]]){
  const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
  await openInvitation(page,'http://127.0.0.1:5173/');await page.locator('#welcome[data-ready=true]').waitFor();
  rows.push({engine:engineName,width,height,boxes:await page.evaluate(()=>Object.fromEntries(['.hero-layout','.hero-ganesha','.kt-monogram','.hero-wording','.hero-names','.hero-date-composition','.hero-tagline','.hero-scenery','.hero-scenery img','.opening-explore'].map(s=>{const r=document.querySelector(s).getBoundingClientRect();return[s,{x:r.x,y:r.y,width:r.width,height:r.height,bottom:r.bottom}]})))});
  await page.screenshot({path:`${dir}/${before?'before-':''}${engineName}-${width}x${height}.png`});await page.close();
 }
 await browser.close();
}
await fs.writeFile(`${dir}/${before?'before-':''}layouts.json`,JSON.stringify(rows,null,2));
console.log(JSON.stringify(rows.filter(r=>[360,390,1440].includes(r.width)),null,2));
