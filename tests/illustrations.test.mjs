import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import sharp from 'sharp';

test('approved wedding information is unchanged apart from the confirmed venue URL and music settings',async()=>{
 const current=(await readFile('src/config.js','utf8')).replace(/mapsUrl: '[^']+'/,"mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Seerani%20Mahal%2C%20Sandilipay%2C%20Jaffna%2C%20Sri%20Lanka'").replace('isVerified: true','isVerified: false');
 const baseline=current.replace('  // Install the authorised track here. Missing audio leaves the invitation usable.','  // Music is optional. Supply a licensed local audio asset to enable the control.').replace("music: { enabled: true, src: '/audio/wedding-music.mp3', label: 'Wedding instrumental' }","music: { enabled: false, src: '', label: 'Wedding instrumental' }");
 const hash=createHash('sha256').update(baseline).digest('hex');
 assert.equal(hash,'4670f34883946c6101afe8384d69a9b9dca745323c5ab3f873e416fdf72399ea');
});

test('composites retain original pixels across all overlapping subjects and ground',async()=>{
 const catalog=JSON.parse(await readFile('src/components/illustrations.json','utf8'));
 for(const [name,points]of Object.entries({
  'opening/scene':[[120,1400],[256,1380],[414,1300],[800,1400],[465,1560],[759,1486],[800,1486],[682,1394],[530,1210],[543,1224],[544,1547],[320,1155]],
  'family/garden':[[32,1100],[168,1395],[453,1500],[875,1460],[340,1480],[126,1170]],
  'opening/frame':[[42,35],[98,382]],'family/frame':[[85,42],[41,123],[450,90]],
 })){
  const record=catalog[name],[sx,sy]=record.sourceBox;
  const {data,info}=await sharp(`public/assets/invitation/${record.file}`).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const original=await sharp(record.source).removeAlpha().raw().toBuffer({resolveWithObject:true});
  for(const [x,y]of points){const offset=((y-sy)*info.width+x-sx)*4,source=(y*original.info.width+x)*3;assert.ok(data[offset+3]>248,`${name}: subject at ${x},${y} is intact`);for(let c=0;c<3;c++)assert.equal(data[offset+c],original.data[source+c],`${name}: original colour`)}
 }
 for(const [name,record]of Object.entries(catalog)){
  const stats=await sharp(`public/assets/invitation/${record.file}`).extractChannel('alpha').stats();
  assert.equal(stats.channels[0].min,0,`${name}: transparent background`);
 }
});

test('opening scenery removes empty cream paper and softly dissolves its floor edge',async()=>{
 const catalog=JSON.parse(await readFile('src/components/illustrations.json','utf8'));
 const record=catalog['opening/scene'],[sx,sy]=record.sourceBox;
 const {data,info}=await sharp(`public/assets/invitation/${record.file}`).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 for(const [x,y]of [[300,1200],[650,1350],[660,1470],[500,1100]]){
  assert.ok(data[((y-sy)*info.width+x-sx)*4+3]<5,`paper at ${x},${y} is transparent`);
 }
 for(let x=0;x<info.width;x++)assert.equal(data[((info.height-1)*info.width+x)*4+3],0,'no hard floor boundary');
 assert.equal(data[((1000-sy)*info.width)*4+3],255,'left banana foliage reaches the source edge');
 assert.equal(data[((1100-sy)*info.width+info.width-1)*4+3],255,'right banana foliage reaches the source edge');
});
