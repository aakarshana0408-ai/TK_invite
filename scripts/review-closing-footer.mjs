import {chromium,webkit} from 'playwright';
import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import path from 'node:path';
import assert from 'node:assert/strict';
import {openInvitation} from '../tests/browser/enter-invitation.js';

const dir='design/closing-footer';await fs.mkdir(dir,{recursive:true});
const before=process.argv.includes('--before'),rows=[];
if(before){
 const hashes={};async function walk(dir){for(const e of await fs.readdir(dir,{withFileTypes:true})){const file=path.join(dir,e.name);if(e.isDirectory())await walk(file);else hashes[file]=crypto.createHash('sha256').update(await fs.readFile(file)).digest('hex')}}
 await walk('src');await walk('public');await fs.writeFile(`${dir}/before-hashes.json`,JSON.stringify(hashes,null,2));
}
for(const [name,engine]of Object.entries(before?{chromium}:{chromium,webkit})){
 const browser=await engine.launch();
 for(const [width,height]of [[360,640],[375,667],[390,664],[390,844],[393,852],[412,915],[430,932],[1440,960]]){
  const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
  await openInvitation(page,'http://127.0.0.1:5173/');await page.locator('#with-love[data-ready=true]').waitFor();
  await page.evaluate(()=>document.querySelector('main').scrollTo({top:document.querySelector('#with-love').offsetTop,behavior:'instant'}));
  const boxes=await page.locator('#with-love').evaluate(s=>Object.fromEntries(['.closing-stage','.closing-reference-content','.closing-reference-footer','.closing-initials','.closing-footer-centre','.closing-share','.closing-reference-names','.closing-thanks-line','.closing-decorations'].map(selector=>{const r=s.querySelector(selector).getBoundingClientRect();return[selector,{x:r.x,y:r.y,width:r.width,height:r.height,bottom:r.bottom}]})));
  rows.push({engine:name,width,height,boxes});
  if(!before){const original=JSON.parse(await fs.readFile(`${dir}/before-layouts.json`,'utf8')).find(r=>r.width===width&&r.height===height);for(const selector of ['.closing-reference-content','.closing-reference-names','.closing-thanks-line','.closing-decorations','.closing-reference-footer'])for(const key of ['x','y','width','height'])assert.ok(Math.abs(original.boxes[selector][key]-boxes[selector][key])<.6,`${name} ${width} ${selector} ${key}: ${original.boxes[selector][key]} -> ${boxes[selector][key]}`)}
  await page.screenshot({path:`${dir}/${before?'before-':''}${name}-${width}x${height}.png`,scale:'css'});
  await page.locator('.closing-reference-footer').screenshot({path:`${dir}/${before?'before-':''}${name}-footer-${width}x${height}.png`,scale:'css'});await page.close();
 }
 await browser.close();
}
await fs.writeFile(`${dir}/${before?'before-':''}layouts.json`,JSON.stringify(rows,null,2));
console.log(JSON.stringify(rows.filter(r=>[360,390,1440].includes(r.width)).map(r=>({engine:r.engine,width:r.width,height:r.height,footer:r.boxes['.closing-reference-footer']})),null,2));
