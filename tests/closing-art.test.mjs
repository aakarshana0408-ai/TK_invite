import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';import sharp from 'sharp';
test('closing extracts preserve original lotus petals, stems, Ganesha, garlands, brass and footer pixels',async()=>{
 const catalog=JSON.parse(await readFile('src/components/closing/assets.json','utf8'));const source=await sharp('design/closing/reference.png').removeAlpha().raw().toBuffer({resolveWithObject:true});
 for(const[name,points]of Object.entries({'ganesha':[[481,188]],'lotus-left':[[130,130],[170,180],[13,370],[156,270]],'lotus-right':[[705,1370],[900,1200],[710,1440]],'lamp-high':[[757,152],[757,281]],'lamp-low':[[866,127],[867,445]],'footer-top':[[410,1478]],'footer-bottom':[[35,1632]]})){
  const a=catalog[name],[sx,sy]=a.sourceBox;const im=await sharp('public/assets/closing/'+a.file).ensureAlpha().raw().toBuffer({resolveWithObject:true});for(const[x,y]of points){const i=((y-sy)*im.info.width+x-sx)*4,o=(y*source.info.width+x)*3;assert.ok(im.data[i+3]>=248,`${name}: original subject at ${x},${y}`);for(let c=0;c<3;c++)assert.equal(im.data[i+c],source.data[o+c],`${name}: original colour`)}
 }
});
