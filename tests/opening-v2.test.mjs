import test from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';

const directory='public/assets/opening-v2/';
test('TK layers reconstruct the reference-derived artwork without losing strokes or botanical details',async()=>{
 const background={create:{width:1293,height:1310,channels:4,background:'#fff2df'}};
 const expected=await sharp(background).composite([{input:'design/opening-tk/reference.png',left:0,top:47}]).removeAlpha().raw().toBuffer();
 const actual=await sharp(background).composite(['wreath','letter-t','letter-k','feather'].map(name=>({input:directory+name+'.webp',left:0,top:0}))).removeAlpha().raw().toBuffer();
 let changed=0,max=0;for(let i=0;i<actual.length;i++){const delta=Math.abs(actual[i]-expected[i]);if(delta>1)changed++;max=Math.max(max,delta)}
 assert.equal(changed,0);assert.ok(max<=1);
});

test('the replacement couple and individual TK layers have clean transparent surroundings',async()=>{
 for(const name of ['letter-t','letter-k','wreath','feather','wedding-couple']){
  const {data,info}=await sharp(directory+name+'.webp').ensureAlpha().raw().toBuffer({resolveWithObject:true});
  for(const [x,y]of [[0,0],[info.width-1,0],[0,info.height-1],[info.width-1,info.height-1]])assert.ok(data[(y*info.width+x)*4+3]<=1,name);
  let opaque=0,clear=0;for(let i=3;i<data.length;i+=4){if(data[i]>240)opaque++;if(data[i]===0)clear++}
  assert.ok(opaque>1000,name);assert.ok(clear>info.width*info.height*.2,name);
 }
});

test('surroundings preserve the original temple, peacock, elephant and banana leaf pixels',async()=>{
 for(const region of [{left:10,top:330,width:180,height:260},{left:230,top:440,width:40,height:130},{left:750,top:430,width:160,height:150},{left:20,top:40,width:80,height:120}]){
  const original=await sharp('public/assets/invitation/opening-scene.webp').extract(region).raw().toBuffer();
  const current=await sharp(directory+'surroundings.webp').extract(region).raw().toBuffer();
  assert.deepEqual(current,original);
 }
 const {data,info}=await sharp(directory+'surroundings.webp').ensureAlpha().raw().toBuffer({resolveWithObject:true});
 // Former deity bodies and trident are completely cleared, not covered over.
 for(const [x,y]of [[410,380],[530,400],[321,280],[440,600]])assert.equal(data[(y*info.width+x)*4+3],0);
});
