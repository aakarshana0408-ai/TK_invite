import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import sharp from 'sharp';

test('Page 3 retains the reference faces, pale jasmine, brass and lotus pixels',async()=>{
 const catalog=JSON.parse(await readFile('src/components/wedding/assets.json','utf8'));
 const source=await sharp('design/wedding/reference.png').removeAlpha().raw().toBuffer({resolveWithObject:true});
 for(const [name,points] of Object.entries({
  shiva:[[110,480],[150,540]],parvati:[[929,520],[940,590]],
  'canopy-left':[[96,35],[98,74],[155,298]],
  'garden-left':[[126,1320],[115,1450],[180,1450]],temple:[[510,60],[430,120]],
 })){
  const record=catalog[name],[sx,sy]=record.sourceBox;
  const asset=await sharp('public/assets/wedding/'+record.file).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  for(const [x,y] of points){
   const offset=((y-sy)*asset.info.width+x-sx)*4,original=(y*source.info.width+x)*3;
   assert.equal(asset.data[offset+3],255,`${name}: original subject remains opaque at ${x},${y}`);
   for(let channel=0;channel<3;channel++)assert.equal(asset.data[offset+channel],source.data[original+channel],`${name}: source colour retained`);
  }
 }
});
