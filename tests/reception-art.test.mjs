import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import sharp from 'sharp';

test('reception extracts preserve the approved door, flowers, birds and foliage pixels',async()=>{
 const catalog=JSON.parse(await readFile('src/components/receptions/assets.json','utf8'));
 const source=await sharp('design/receptions/reference.png').removeAlpha().raw().toBuffer({resolveWithObject:true});
 for(const[name,points]of Object.entries({
  doorway:[[500,1120],[551,1280],[520,1073],[80,1470],[963,1410],[510,1487]],
  'banana-left':[[130,1120]],'jasmine-left':[[332,1200]],'jasmine-right':[[692,1200]],
  'parrot-top':[[865,87]],'parrot-lower':[[105,987]],'mandala-lotus':[[35,105]],
 })){
  const asset=catalog[name],[sx,sy]=asset.sourceBox;
  const image=await sharp('public/assets/receptions/'+asset.file).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  for(const[x,y]of points){
   const offset=((y-sy)*image.info.width+x-sx)*4,original=(y*source.info.width+x)*3;
   assert.equal(image.data[offset+3],255,`${name}: intact subject at ${x},${y}`);
   for(let c=0;c<3;c++)assert.equal(image.data[offset+c],source.data[original+c],`${name}: original colour`);
  }
 }
 const scene=catalog.doorway;
 const image=await sharp('public/assets/receptions/'+scene.file).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 for(const[x,y]of [[0,1010],[800,1100]])assert.equal(image.data[((y-scene.sourceBox[1])*image.info.width+x)*4+3],0,'surrounding paper is transparent');
});
