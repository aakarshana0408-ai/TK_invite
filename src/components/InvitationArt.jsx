import {useEffect,useRef,useState} from 'react';
import illustrations from './illustrations.json';

export function useInvitationEntrance(){
 const ref=useRef(null),[ready,setReady]=useState(false),[entered,setEntered]=useState(false);
 useEffect(()=>{
  let disposed=false;
  Promise.allSettled([document.fonts.ready,...[...ref.current.querySelectorAll('img')].map(img=>img.decode())]).then(()=>{if(!disposed)setReady(true)});
  const observer=new IntersectionObserver(entries=>{
   if(entries.some(entry=>entry.isIntersecting)){setEntered(true);observer.disconnect()}
  },{threshold:.08});
  observer.observe(ref.current);
  return()=>{disposed=true;observer.disconnect()};
 },[]);
 return {ref,ready,entered};
}

export function OriginalArt({name,className='',motion='',delay=0,style={},...props}){
 const record=illustrations[name];
 return <span className={`original-art enter ${className}`} data-art={name} style={{'--delay':`${delay}s`,...style}} aria-hidden="true" {...props}><img src={`/assets/invitation/${record.file}`} width={record.width} height={record.height} className={motion} alt="" decoding="async" draggable="false"/></span>;
}

export function Reveal({as:Tag='div',delay=0,className='',children,...props}){
 return <Tag className={`enter ${className}`} style={{'--delay':`${delay}s`}} {...props}>{children}</Tag>;
}

export function DecorativeFrame({family=false}){
 const group=family?'family':'opening',width=family?900:935,height=family?560:700;
 const bells=family?['bell-left','bell-right','bell-small-left','bell-small-right']:['bell-left-high','bell-right-high','bell-left-low','bell-right-low'];
 return <div className={`decorative-frame ${group}-frame`} aria-hidden="true" style={{aspectRatio:`${width}/${height}`}}>
  <OriginalArt name={`${group}/frame`} className="frame-art"/>
  {bells.map((name,index)=>{const record=illustrations[`${group}/${name}`],[x,y]=record.sourceBox;return <OriginalArt key={name} name={`${group}/${name}`} className="frame-bell" motion="bell-swing" delay={index*.04} style={{left:`${x/width*100}%`,top:`${y/height*100}%`,width:`${record.width/width*100}%`}}/>})}
 </div>;
}

export function OriginalMonogram(){
 const names=['botanical-wreath','letter-k','letter-t','peacock-feather'];
 const records=names.map(name=>illustrations[`opening/${name}`]);
 const x=Math.min(...records.map(r=>r.sourceBox[0])),y=Math.min(...records.map(r=>r.sourceBox[1]));
 const width=Math.max(...records.map(r=>r.sourceBox[0]+r.width))-x,height=Math.max(...records.map(r=>r.sourceBox[1]+r.height))-y;
 return <figure className="kt-monogram" role="img" aria-label="KT" style={{aspectRatio:`${width}/${height}`}}>{names.map((name,index)=>{
  const record=records[index],[sx,sy]=record.sourceBox;
  return <OriginalArt key={name} name={`opening/${name}`} className={`monogram-${name} signature-ink`} delay={.08+index*.14} motion={name==='peacock-feather'?'leaf-breeze':''} style={{left:`${(sx-x)/width*100}%`,top:`${(sy-y)/height*100}%`,width:`${record.width/width*100}%`}}/>;
 })}</figure>;
}

export function GoldDivider({family=false,delay=0,className=''}){
 return <OriginalArt name={family?'family/divider-intro':'opening/divider-date'} className={`gold-divider ${className}`} delay={delay}/>;
}

export function LocationPin(){return <svg className="location-pin" viewBox="0 0 24 30" aria-hidden="true"><path d="M12 29S1 16 1 11a11 11 0 1 1 22 0C23 16 12 29 12 29Z" fill="currentColor"/><circle cx="12" cy="11" r="4" fill="var(--ivory)"/></svg>}
