import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';import sharp from 'sharp';
test('replacement venue uses only the new source and preserves its building, white flowers, lotus petals and gold frame',async()=>{
 const catalog=JSON.parse(await readFile('src/components/venue/assets.json','utf8'));const source=await sharp('design/venue-v2/reference.png').removeAlpha().raw().toBuffer({resolveWithObject:true});
 for(const[name,points]of Object.entries({'architecture':[[520,470],[500,500],[590,500],[375,510]],'flowers-left':[[45,45],[143,54],[58,275],[58,476],[102,344]],'flowers-right':[[997,50],[985,482],[940,335]],'lotus-left':[[140,1350],[50,1230],[104,1134],[310,1448]],'lotus-right':[[890,1390],[930,1260],[735,1427],[753,1472]],'qr-frame':[[350,910]],'location-button':[[274,1190]]})){
  const a=catalog[name],[sx,sy]=a.sourceBox;const im=await sharp('public/assets/venue-v2/'+a.file).ensureAlpha().raw().toBuffer({resolveWithObject:true});for(const[x,y]of points){const i=((y-sy)*im.info.width+x-sx)*4,o=(y*source.info.width+x)*3;assert.ok(im.data[i+3]>248,`${name}: intact subject at ${x},${y}`);for(let c=0;c<3;c++)assert.equal(im.data[i+c],source.data[o+c],`${name}: original colour`)}
 }
 for(const old of ['ceremony','lamp-flames','garland-left','lotus-upper-left'])assert.equal(catalog[old],undefined,'previous venue art is no longer used');
 const frame=await sharp('public/assets/venue-v2/qr-frame.webp').ensureAlpha().raw().toBuffer({resolveWithObject:true});for(const[x,y]of [[400,900],[550,1000],[640,1070]])assert.equal(frame.data[((y-797)*frame.info.width+x-346)*4+3],0,'source QR pattern is excluded for a real generated code');
});
