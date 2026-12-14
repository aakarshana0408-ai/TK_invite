import {useEffect,useRef,useState} from 'react';
import {wedding} from '../../config';
import {invitationShareUrl,shareInvitation,copyInvitationLink} from './sharing';
import assets from './assets.json';
import './closing.css';

function Art({name,className='',delay=0,style={}}){
 const a=assets[name];return <span className={`closing-art closing-enter ${className}`} data-closing-art={name} aria-hidden="true" style={{'--closing-delay':`${delay}s`,...style}}><img src={`/assets/closing/${a.file}`} width={a.width} height={a.height} alt="" draggable="false" decoding="async"/></span>;
}
function useClosingEntrance(){
 const ref=useRef(null),[ready,setReady]=useState(false),[entered,setEntered]=useState(false);
 useEffect(()=>{
  const section=ref.current;let disposed=false;
  Promise.allSettled([document.fonts.ready,...[...section.querySelectorAll('img')].map(i=>i.decode())]).then(()=>{if(!disposed)setReady(true)});
  const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting&&e.intersectionRatio>=.08)){setEntered(true);observer.disconnect()}},{root:section.closest('main'),threshold:[.08]});observer.observe(section);
  return()=>{disposed=true;observer.disconnect()};
 },[]);return{ref,ready,entered};
}
function Lamp({low=false}){
 const name=low?'lamp-low':'lamp-high';return <div className={`closing-hanging-lamp ${low?'closing-lamp-low':'closing-lamp-high'}`} aria-hidden="true"><Art name={name} delay={.04}/><Art name={name+'-flames'} className="closing-lamp-fire" delay={.04}/></div>;
}
function ShareButton(){
 const [message,setMessage]=useState(''),[busy,setBusy]=useState(false),[manualUrl,setManualUrl]=useState('');
 const button=useRef(null),restoreFocus=useRef(false);
 useEffect(()=>{if(!message||manualUrl)return;const timer=setTimeout(()=>setMessage(''),5000);return()=>clearTimeout(timer)},[message,manualUrl]);
 useEffect(()=>{if(!busy&&restoreFocus.current){restoreFocus.current=false;if(document.activeElement===document.body)button.current?.focus({preventScroll:true})}},[busy]);
 const selectLink=event=>{
  const field=event.currentTarget;field.focus({preventScroll:true});field.select();field.setSelectionRange(0,field.value.length);
  // Mobile Safari can reset selection after processing the tap.
  requestAnimationFrame(()=>{if(field.isConnected&&document.activeElement===field){field.select();field.setSelectionRange(0,field.value.length)}});
 };
 const share=async()=>{
  if(busy)return;restoreFocus.current=document.activeElement===button.current;setBusy(true);setManualUrl('');
  const url=invitationShareUrl;
  const result=await shareInvitation({url,nativeShare:navigator.share?.bind(navigator),copy:copyInvitationLink,openWhatsApp:target=>{
   const popup=window.open(target,'_blank');if(!popup)return false;popup.opener=null;return true;
  }});
  if(result==='failed')setManualUrl(url);
  setMessage(({copied:'Invitation message copied.',shared:'Invitation shared.',whatsapp:'Invitation ready in WhatsApp.',unpublished:'Sharing will be available at the published invitation link.',failed:'Copy the invitation link below.'})[result]||'');setBusy(false);
 };
 return <><button ref={button} className="closing-share" type="button" onClick={share} disabled={busy}><svg className="closing-share-icon" viewBox="0 0 30 32" aria-hidden="true"><path d="m8 16 14-10M8 16l14 10" fill="none" stroke="url(#closing-metal-gold)" strokeWidth="2.8"/><g fill="url(#closing-metal-gold)" stroke="#fff3ac" strokeWidth=".7"><circle cx="7" cy="16" r="5"/><circle cx="23" cy="5" r="5"/><circle cx="23" cy="27" r="5"/></g></svg><span className="closing-gold-text">Share Invitation</span></button><span className="closing-share-status" role="status" aria-live="polite">{message}{manualUrl&&<input className="closing-share-link" type="url" readOnly value={manualUrl} aria-label="Invitation link" onFocus={selectLink} onClick={selectLink}/>}</span></>;
}
function FooterDivider(){
 return <svg className="closing-footer-flourish" viewBox="0 0 300 24" aria-hidden="true"><g fill="none" stroke="url(#closing-metal-gold)" strokeWidth="1.8" strokeLinecap="round"><path d="M1 11.5 112 10.8v2.4L1 12.5Zm187-.7 111 .7v1l-111 .7Z" fill="url(#closing-metal-gold)" stroke="none"/><path d="M126 12c0-13 13-13 24-2s24 15 24 2-13-13-24-2-24 15-24 2Z"/><path d="M126 12c0-8 8-10 18-6l14 9c10 6 16 3 16-3s-8-10-18-6l-14 9c-10 6-16 3-16-3Z" strokeWidth="1.2"/></g></svg>;
}
function ClosingFooter(){
 return <footer className="closing-reference-footer closing-enter" style={{'--closing-delay':'1.32s'}}>
  <svg className="closing-metal-defs" width="0" height="0" aria-hidden="true"><defs><linearGradient id="closing-metal-gold" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="32"><stop offset="0" stopColor="#ffffd5"/><stop offset=".2" stopColor="#ffe995"/><stop offset=".42" stopColor="#c88a1b"/><stop offset=".51" stopColor="#fff5b6"/><stop offset=".66" stopColor="#ffd359"/><stop offset=".83" stopColor="#b77512"/><stop offset="1" stopColor="#fff0a0"/></linearGradient></defs></svg>
  <div className="closing-footer-layout closing-enter" style={{'--closing-delay':'1.42s'}}>
   <div className="closing-initials" aria-label="T and K"><span className="closing-gold-text">T <span>&amp;</span> K</span></div>
   <div className="closing-footer-centre"><time className="closing-gold-text" dateTime="2027-02-11">11<sup>th</sup> FEBRUARY 2027</time><FooterDivider/><ShareButton/></div>
   <div className="closing-footer-brand"><span className="closing-gold-text">— by Nyra Invites —</span></div>
  </div>
 </footer>;
}
export default function ClosingReferencePage(){
 const {ref,ready,entered}=useClosingEntrance();
 return <section ref={ref} id="with-love" className="page closing-reference" aria-labelledby="with-love-title" data-ready={ready} data-entered={entered}>
  <div className="closing-stage">
   <div className="closing-silk closing-enter" style={{'--closing-delay':'0s'}} aria-hidden="true"/>
   <div className="closing-decorations" aria-hidden="true"><Art name="lotus-left" className="closing-lotus-left"/><Art name="lotus-right" className="closing-lotus-right" delay={.08}/><Lamp/><Lamp low/></div>
   <div className="closing-reference-content section-content">
    <div className="closing-blessing"><Art name="ganesha" className="closing-ganesha" delay={.08}/><Art name="divider-ganesha" className="closing-ganesha-divider" delay={.17}/></div>
    <div className="closing-family-line closing-enter" style={{'--closing-delay':'.25s'}}><Art name="family-rule-left" delay={.25}/><p>With Our Families</p><Art name="family-rule-right" delay={.25}/></div>
    <h2 id="with-love-title" className="closing-reference-names"><span className="closing-enter" style={{'--closing-delay':'.34s'}}>{wedding.groom.name}</span><span className="closing-reference-ampersand"><span className="sr-only"> &amp; </span><Art name="ampersand" delay={.43}/></span><span className="closing-enter" style={{'--closing-delay':'.38s'}}>{wedding.bride.name}</span></h2>
    <Art name="divider-names" className="closing-names-divider" delay={.5}/>
    <p className="closing-join closing-enter" style={{'--closing-delay':'.57s'}}>Join us for the celebration.</p>
    <p className="closing-message"><span className="closing-enter" style={{'--closing-delay':'.64s'}}>We will be truly happy</span><span className="closing-enter" style={{'--closing-delay':'.71s'}}>to have you with us</span><span className="closing-enter" style={{'--closing-delay':'.78s'}}>to celebrate this special day.</span></p>
    <Art name="divider-message" className="closing-message-divider" delay={.85}/>
    <p className="closing-message closing-presence"><span className="closing-enter" style={{'--closing-delay':'.92s'}}>Your gracious presence, blessings and</span><span className="closing-enter" style={{'--closing-delay':'.99s'}}>warm wishes will make our wedding</span><span className="closing-enter" style={{'--closing-delay':'1.06s'}}>even more memorable.</span></p>
    <Art name="divider-thanks" className="closing-thanks-divider" delay={1.12}/>
    <div className="closing-thanks-line"><Art name="thanks-rule-left" delay={1.2}/><p className="closing-thanks"><span className="sr-only">Thank You</span><Art name="thank-you" className="closing-thanks-ink" delay={1.2}/></p><Art name="thanks-rule-right" delay={1.2}/></div>
   </div>
   <ClosingFooter/>
  </div>
 </section>;
}
