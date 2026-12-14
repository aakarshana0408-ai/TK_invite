import {useEffect,useRef,useState} from 'react';
import {wedding} from '../../config';
import {getCountdown} from '../../lib';
import assets from './assets.json';
import './save-date.css';

function Art({name,className='',delay=0}){
 const art=assets[name];
 return <span className={`save-art save-reveal ${className}`} data-save-art={name} aria-hidden="true" style={{'--save-delay':`${delay}s`}}><img src={`/assets/save-date/${art.file}`} width={art.width} height={art.height} alt="" draggable="false" decoding="async"/></span>;
}

// Only this child re-renders once a second. Artwork and entrance state stay intact.
export function WeddingCountdown(){
 const [remaining,setRemaining]=useState(()=>getCountdown(wedding.startsAt));
 useEffect(()=>{
  const update=()=>setRemaining(getCountdown(wedding.startsAt));
  update();
  const timer=setInterval(update,1000);
  document.addEventListener('visibilitychange',update);
  return()=>{clearInterval(timer);document.removeEventListener('visibilitychange',update)};
 },[]);
 if(remaining.started)return <p className="celebration-message" role="status">The Wedding Day Is Here</p>;
 return <div className="save-countdown-grid" role="timer" aria-label="Time until our wedding, 11 February 2027 at 8:30 AM in Sri Lanka" aria-live="off">
  {['days','hours','minutes','seconds'].map(unit=><div className="save-countdown-column" key={unit}><span className="countdown-number">{String(remaining[unit]).padStart(2,'0')}</span><span className="countdown-unit">{unit[0].toUpperCase()+unit.slice(1)}</span></div>)}
 </div>;
}

function useSaveDateEntrance(){
 const ref=useRef(null),[ready,setReady]=useState(false),[entered,setEntered]=useState(false);
 useEffect(()=>{
  const section=ref.current;let disposed=false;
  Promise.allSettled([document.fonts.ready,...[...section.querySelectorAll('img')].map(img=>img.decode())]).then(()=>{if(!disposed)setReady(true)});
  const observer=new IntersectionObserver(entries=>{
   if(entries.some(entry=>entry.isIntersecting&&entry.intersectionRatio>=.08)){setEntered(true);observer.disconnect()}
  },{root:section.closest('main'),threshold:[.08]});
  observer.observe(section);
  return()=>{disposed=true;observer.disconnect()};
 },[]);
 return{ref,ready,entered};
}

export default function SaveDatePage(){
 const {ref,ready,entered}=useSaveDateEntrance();
 return <section ref={ref} id="save-the-date" className="page save-date-reference" aria-labelledby="save-the-date-title" data-ready={ready} data-entered={entered}>
  <div className="save-stage section-content">
   <div className="save-top-scene"><Art name="wedding-scene" className="save-wedding-scene"/></div>
   <div className="save-garlands" aria-hidden="true"><Art name="garland-left" className="save-garland save-garland-left" delay={.12}/><Art name="garland-right" className="save-garland save-garland-right" delay={.12}/></div>
   <div className="save-wording">
    <h2 id="save-the-date-title" className="save-heading"><span className="sr-only">save the date</span><Art name="save-the-date" className="save-handwriting" delay={.2}/></h2>
    <p className="save-name save-reveal" style={{'--save-delay':'.48s'}}>THIRUMARAN</p>
    <div className="save-and-row save-reveal" style={{'--save-delay':'.64s'}}><span className="save-and-line"/><span className="save-and"><span className="sr-only">and</span><Art name="and" delay={.64}/></span><span className="save-and-line"/></div>
    <p className="save-name save-reveal" style={{'--save-delay':'.8s'}}>KEERTHANA</p>
    <time className="save-date-row save-reveal" dateTime="2027-02-11" style={{'--save-delay':'.96s'}}><span>FEBRUARY</span><strong>11</strong><span>2027</span></time>
    <Art name="lotus-divider" className="save-lotus-divider" delay={1.08}/>
   </div>
   <div className="save-footer">
    <div className="save-countdown-frame">
     <Art name="countdown-frame" delay={1.2}/>
     <div className="save-countdown-content save-reveal" style={{'--save-delay':'1.35s'}}><WeddingCountdown/></div>
    </div>
    <Art name="lotus-left" className="save-bottom-lotus save-lotus-left" delay={1.42}/>
    <Art name="lotus-right" className="save-bottom-lotus save-lotus-right" delay={1.42}/>
   </div>
  </div>
 </section>;
}
