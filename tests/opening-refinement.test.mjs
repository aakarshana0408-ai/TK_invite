import test from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';

const directory='public/assets/opening-v3/';
test('independent TK animation layers preserve every pixel of the refined source',async()=>{
 const background={create:{width:1303,height:1321,channels:4,background:'#fff2df'}};
 const expected=await sharp(background).composite([{input:'design/opening-refined-monogram/reference.png',left:0,top:57}]).removeAlpha().raw().toBuffer();
 const actual=await sharp(background).composite(['wreath','letter-t','letter-k','feather'].map(name=>({input:directory+name+'.webp',left:0,top:0}))).removeAlpha().raw().toBuffer();
 let changed=0;for(let i=0;i<actual.length;i++)if(Math.abs(actual[i]-expected[i])>1)changed++;
 assert.equal(changed,0,'splitting the illustration must not lose strokes or decoration');
});

test('maroon lettering is complete before the separate wreath and feather reveal',async()=>{
 for(const name of ['letter-t','letter-k','wreath']){
  const {data}=await sharp(directory+name+'.webp').ensureAlpha().raw().toBuffer({resolveWithObject:true});
  let maroon=0,gold=0;
  for(let i=0;i<data.length;i+=4){
   if(data[i+3]<128)continue;
   if(data[i]>data[i+1]*1.8&&data[i]>data[i+2]*1.4)maroon++;
   if(data[i+1]>90&&data[i]>data[i+1]*1.05&&data[i+2]<data[i+1]*.8)gold++;
  }
  if(name==='wreath')assert.ok(maroon<50,'no visible maroon strokes delayed until the wreath');
  else{assert.ok(maroon>20000,name);assert.ok(gold<50,'no metallic lettering outline');}
 }
});

test('the new shared ground is transparent above the feet and warm beneath them',async()=>{
 const {data,info}=await sharp(directory+'ground.webp').ensureAlpha().raw().toBuffer({resolveWithObject:true});
 assert.equal(info.width,935);assert.equal(info.height,680);
 for(let y=0;y<540;y++)for(let x=0;x<info.width;x++)assert.equal(data[(y*info.width+x)*4+3],0);
 for(const x of [150,400,550,800]){
  const i=(655*info.width+x)*4;
  assert.ok(data[i+3]>30,'shared floor beneath each foreground subject');
  assert.ok(data[i]>data[i+1]&&data[i+1]>data[i+2],'warm beige rather than a white patch');
 }
 // Floor cleanup changes alpha only. Original art remains source-identical.
 for(const region of [{left:10,top:330,width:180,height:230},{left:230,top:440,width:40,height:130},{left:750,top:430,width:160,height:150},{left:20,top:40,width:80,height:120}]){
  const original=await sharp('public/assets/opening-v2/surroundings.webp').extract(region).raw().toBuffer();
  const current=await sharp(directory+'surroundings.webp').extract(region).raw().toBuffer();
  assert.deepEqual(current,original);
 }
});
