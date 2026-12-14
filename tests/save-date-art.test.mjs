import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import sharp from 'sharp';

test('Save the Date retains source fabric, knot, feet, marigolds, white beads and lotus pixels',async()=>{
 const catalog=JSON.parse(await readFile('src/components/save-date/assets.json','utf8'));
 const source=await sharp('design/save-date/reference.png').removeAlpha().raw().toBuffer({resolveWithObject:true});
 for(const[name,points]of Object.entries({
  'wedding-scene':[[300,100],[310,310],[800,100],[930,440],[565,290],[575,355],[250,582],[772,614],[452,398],[576,614]],
  'garland-left':[[104,100],[105,230],[104,636],[107,865],[98,977]],
  'garland-right':[[955,100],[954,238],[956,774],[958,985]],
  'lotus-left':[[45,1110],[86,1202],[40,1396],[120,1456]],
  'lotus-right':[[1010,1115],[972,1188],[968,1400],[930,1468]],
 })){
  const asset=catalog[name],[sx,sy]=asset.sourceBox;
  const image=await sharp('public/assets/save-date/'+asset.file).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  for(const[x,y]of points){
   const offset=((y-sy)*image.info.width+x-sx)*4,original=(y*source.info.width+x)*3;
   assert.equal(image.data[offset+3],255,`${name}: intact subject at ${x},${y}`);
   for(let c=0;c<3;c++)assert.equal(image.data[offset+c],source.data[original+c],`${name}: original colour`);
  }
 }
 const frame=await sharp('public/assets/save-date/'+catalog['countdown-frame'].file).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 for(const[x,y]of [[270,1250],[437,1260],[610,1250],[800,1260]])assert.equal(frame.data[((y-1153)*frame.info.width+x-120)*4+3],0,'sample countdown values removed for live HTML');
});
