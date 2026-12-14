// Prefer a configured public URL, then the current public page without its hash.
export function getPublicInvitationUrl(currentUrl,...configuredUrls){
 for(const candidate of [...configuredUrls,currentUrl])try{
  if(!candidate?.trim())continue;
  const url=new URL(candidate.trim()),host=url.hostname.toLowerCase().replace(/^\[|\]$/g,'');
  const privateHost=host==='localhost'||host.endsWith('.localhost')||host.endsWith('.local')||host.endsWith('.test')||host==='::1'||host==='::'||host==='0.0.0.0'||host.startsWith('127.')||host.startsWith('10.')||host.startsWith('192.168.')||host.startsWith('169.254.')||/^172\.(1[6-9]|2\d|3[01])\./.test(host)||(host.includes(':')&&/^(fc|fd|fe80:)/.test(host));
  if(!['https:','http:'].includes(url.protocol)||privateHost||url.username||url.password)continue;
  url.hash='';return url.href;
 }catch{/* Try the next configured or current public URL. */}
 return null;
}
export async function copyInvitationLink(url){
 try{if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(url);return}}catch{/* Try selection-based copying when clipboard permission is denied. */}
 const previousFocus=document.activeElement,field=document.createElement('textarea');
 field.value=url;field.readOnly=true;field.tabIndex=-1;field.dataset.shareCopyHelper='';
 field.style.cssText='position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;pointer-events:none;font-size:16px';field.setAttribute('aria-hidden','true');document.body.append(field);
 try{
  field.focus({preventScroll:true});field.select();field.setSelectionRange(0,url.length);
  if(!document.execCommand('copy'))throw new Error('Copy unavailable');
 }finally{field.remove();previousFocus?.focus?.({preventScroll:true})}
}
export const invitationShareUrl='https://tkinvite.vercel.app/';
export const shareDetails={text:`💐 *Wedding Invitation* 💐

Together with our families, we warmly invite you to celebrate the wedding of

*Thirumaran & Keerthana*

11th February 2027
Seerani Mahal, Sandilipay, Jaffna.

Your presence and blessings would make our special day even more memorable.

Explore our wedding invitation:
https://tkinvite.vercel.app/

With love,
*Thirumaran & Keerthana*`};
export async function shareInvitation({url,nativeShare,openWhatsApp,copy}){
 if(!url)return 'unpublished';
 // The clickable URL is already in the message. A separate URL field can duplicate it.
 if(nativeShare){try{await nativeShare({...shareDetails});return 'shared'}catch(error){if(error?.name==='AbortError')return 'cancelled'}}
 try{if(openWhatsApp?.(`https://wa.me/?text=${encodeURIComponent(shareDetails.text)}`))return 'whatsapp'}catch{/* Preserve copying if WhatsApp cannot be opened. */}
 try{await copy(shareDetails.text);return 'copied'}catch{return 'failed'}
}
