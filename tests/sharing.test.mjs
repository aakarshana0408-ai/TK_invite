import test from 'node:test';import assert from 'node:assert/strict';
import {getPublicInvitationUrl,shareInvitation,shareDetails} from '../src/components/closing/sharing.js';
import {invitationMessage} from './fixtures/invitation-message.js';
test('invitation sharing chooses a public page and never exposes a local development URL',()=>{
 for(const url of ['http://localhost:5173/','http://127.0.0.1:5173/','http://192.168.1.12/','http://10.0.0.4/','http://172.31.1.1/','http://[::1]/','file:///C:/invite','javascript:alert(1)','bad-url'])assert.equal(getPublicInvitationUrl(url),null,url);
 assert.equal(getPublicInvitationUrl('https://invite.example.com/wedding#with-love'),'https://invite.example.com/wedding');assert.equal(getPublicInvitationUrl('http://localhost:5173/','https://tk.example.com/'),'https://tk.example.com/');
 assert.equal(getPublicInvitationUrl('http://localhost:5173/',undefined,' https://tk.example.com/#with-love '),'https://tk.example.com/');
 assert.equal(getPublicInvitationUrl('https://invite.example.com/','bad-url'),'https://invite.example.com/');
 assert.equal(getPublicInvitationUrl('https://preview.example.com/','http://localhost:5173/','https://tk.example.com/'),'https://tk.example.com/');
 assert.equal(getPublicInvitationUrl('https://preview.example.com/','https://preferred.example.com/','https://tk.example.com/'),'https://preferred.example.com/');
});
test('sharing sends the requested details, copies on unsupported or failed native share and respects cancellation',async()=>{
 const url='https://tk.example.com/';let details,copy;
 assert.equal(await shareInvitation({url,nativeShare:async d=>{details=d},copy:async d=>{copy=d}}),'shared');assert.deepEqual(details,{text:invitationMessage});assert.equal(copy,undefined);
 assert.equal(await shareInvitation({url,copy:async d=>{copy=d}}),'copied');assert.equal(copy,invitationMessage);
 assert.equal(await shareInvitation({url,nativeShare:async()=>{throw new Error('unsupported')},copy:async d=>{copy=d}}),'copied');
 assert.equal(await shareInvitation({url,nativeShare:async()=>{throw null},copy:async d=>{copy=d}}),'copied');
 copy=undefined;assert.equal(await shareInvitation({url,nativeShare:async()=>{throw Object.assign(new Error('cancelled'),{name:'AbortError'})},copy:async d=>{copy=d}}),'cancelled');assert.equal(copy,undefined);
 assert.equal(await shareInvitation({url:null,nativeShare:async()=>assert.fail(),copy:async()=>assert.fail()}),'unpublished');assert.equal(await shareInvitation({url,copy:async()=>{throw new Error('denied')}}),'failed');
});

test('WhatsApp receives the complete approved message exactly once and preserves cancellation',async()=>{
 assert.deepEqual(shareDetails,{text:invitationMessage});
 assert.equal((shareDetails.text.match(/https:\/\//g)||[]).length,1);
 const url='https://tkinvite.vercel.app/';let target;
 for(const nativeShare of [undefined,async()=>{throw new Error('Unsupported')}]){
  assert.equal(await shareInvitation({url,nativeShare,openWhatsApp:value=>{target=new URL(value);return true},copy:()=>assert.fail('WhatsApp already opened')}),'whatsapp');
  assert.equal(target.origin+target.pathname,'https://wa.me/');assert.equal(target.searchParams.get('text'),invitationMessage);
 }
 assert.equal(await shareInvitation({url,openWhatsApp:()=>false,copy:async text=>assert.equal(text,invitationMessage)}),'copied');
 assert.equal(await shareInvitation({url,openWhatsApp:()=>{throw new Error('Blocked')},copy:async text=>assert.equal(text,invitationMessage)}),'copied');
 assert.equal(await shareInvitation({url,nativeShare:async()=>{throw {name:'AbortError'}},openWhatsApp:()=>assert.fail('Cancelled'),copy:()=>assert.fail('Cancelled')}),'cancelled');
});
