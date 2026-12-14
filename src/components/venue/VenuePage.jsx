import {useEffect,useRef,useState} from 'react';
import QRCode from 'qrcode';
import {wedding} from '../../config';
import assets from './assets.json';
import './venue.css';

function Art({name,className='',delay=0,style={}}){
 const art=assets[name];
 return <span className={`venue-art venue-enter ${className}`} data-venue-art={name} aria-hidden="true" style={{'--venue-delay':`${delay}s`,...style}}><img src={`/assets/venue-v2/${art.file}`} width={art.width} height={art.height} alt="" draggable="false" decoding="async"/></span>;
}

function useVenueEntrance(){
 const ref=useRef(null),[ready,setReady]=useState(false),[entered,setEntered]=useState(false);
 useEffect(()=>{
  const section=ref.current;let disposed=false;
  Promise.allSettled([document.fonts.ready,...[...section.querySelectorAll('img')].map(img=>img.decode())]).then(()=>{if(!disposed)setReady(true)});
  const observer=new IntersectionObserver(entries=>{
   if(entries.some(entry=>entry.isIntersecting&&entry.intersectionRatio>=.08)){setEntered(true);observer.disconnect()}
  },{root:section.closest('main'),threshold:[.08]});
  observer.observe(section);return()=>{disposed=true;observer.disconnect()};
 },[]);
 return{ref,ready,entered};
}

function LocationQR(){
 const [qr,setQr]=useState(''),[error,setError]=useState(false);
 useEffect(()=>{
  let cancelled=false;
  QRCode.toDataURL(wedding.venue.mapsUrl,{width:960,margin:4,errorCorrectionLevel:'M',color:{dark:'#850b1d',light:'#ffffff'}}).then(url=>{if(!cancelled)setQr(url)}).catch(()=>{if(!cancelled)setError(true)});
  return()=>{cancelled=true};
 },[]);
 return <a className="venue-location-qr venue-enter" href={wedding.venue.mapsUrl} target="_blank" rel="noopener noreferrer" aria-label={`Open Seerani Mahal ${wedding.venue.isVerified?'location':'venue search'} in Google Maps`} style={{'--venue-delay':'.98s'}}>
  <Art name="qr-frame" className="venue-qr-frame" delay={.98}/>
  {qr?<img src={qr} width="960" height="960" alt="Scan for the Seerani Mahal location in Google Maps"/>:<span className="venue-qr-placeholder" role="status">{error?'Press for Location':'Preparing location code…'}</span>}
 </a>;
}

export default function VenuePage(){
 const {ref,ready,entered}=useVenueEntrance();
 return <section ref={ref} id="venue" className="page venue-reference" aria-labelledby="venue-title" data-ready={ready} data-entered={entered}>
  <div className="venue-stage">
   <div className="venue-decoration" aria-hidden="true">
    <Art name="arch" className="venue-arch-art"/>
    <span className="venue-border-side venue-border-left"/><span className="venue-border-side venue-border-right"/>
    <Art name="lotus-top" className="venue-top-lotus" delay={.08}/>
    <Art name="flowers-left" className="venue-top-flowers venue-flowers-left" delay={.08}/>
    <Art name="flowers-right" className="venue-top-flowers venue-flowers-right" delay={.12}/>
    <Art name="lotus-left" className="venue-bottom-lotus venue-lotus-left" delay={1.35}/>
    <Art name="lotus-right" className="venue-bottom-lotus venue-lotus-right" delay={1.35}/>
   </div>
   <div className="venue-layout section-content">
    <header className="venue-title-cluster">
     <h2 id="venue-title" className="venue-calligraphy"><span className="sr-only">Venue</span><Art name="venue-heading" className="venue-heading-ink" delay={.18}/></h2>
     <Art name="divider-heading" className="venue-heading-divider" delay={.3}/>
    </header>
    <Art name="architecture" className="venue-building" delay={.4}/>
    <div className="venue-information">
     <h3 className="venue-reference-name venue-enter" style={{'--venue-delay':'.58s'}}>{wedding.venue.name}</h3>
     <p className="venue-reference-address venue-enter" style={{'--venue-delay':'.72s'}}>{wedding.venue.address}</p>
    </div>
    <Art name="divider-address" className="venue-address-divider" delay={.84}/>
    <div className="venue-qr-group">
     <div className="venue-qr-arrangement"><Art name="qr-ornament-left" className="venue-qr-ornament" delay={.98}/><LocationQR/><Art name="qr-ornament-right" className="venue-qr-ornament" delay={.98}/></div>
     <a className="venue-instruction venue-enter" href={wedding.venue.mapsUrl} target="_blank" rel="noopener noreferrer" aria-label="Press or Scan the QR for Location" style={{'--venue-delay':'1.14s'}}>
      <Art name="location-button" className="venue-location-frame" delay={1.14}/>
      <Art name="location-pin" className="venue-location-pin" delay={1.14}/>
      <span className="venue-instruction-text">Press or Scan the QR<span>for Location</span></span>
     </a>
     <Art name="divider-bottom" className="venue-instruction-divider" delay={1.24}/>
    </div>
   </div>
  </div>
 </section>;
}
