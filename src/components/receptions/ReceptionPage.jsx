import {wedding} from '../../config';
import {Reveal,useInvitationEntrance} from '../InvitationArt';
import assets from './assets.json';
import '@fontsource/great-vibes/latin-400.css';
import '@fontsource/eb-garamond/latin-600-italic.css';
import './receptions.css';

function Art({name,className='',delay=0,style={}}){
 const asset=assets[name];
 return <span className={`reception-art enter ${className}`} data-reception-art={name} aria-hidden="true" style={{'--delay':`${delay}s`,...style}}><img src={`/assets/receptions/${asset.file}`} width={asset.width} height={asset.height} alt="" draggable="false" decoding="async"/></span>;
}

function Doorway(){
 const [sx,sy,sw,sh]=assets.doorway.sourceBox;
 return <div className="reception-doorway" aria-hidden="true">
  <Art name="doorway" className="doorway-base" delay={.35}/>
  {['banana-left','jasmine-left','jasmine-right','floor-kolam'].map(name=>{
   const [x,y,w,h]=assets[name].sourceBox;
   return <Art key={name} name={name} className={`doorway-layer ${name}`} delay={name==='floor-kolam'?1.05:.35} style={{left:`${(x-sx)/sw*100}%`,top:`${(y-sy)/sh*100}%`,width:`${w/sw*100}%`,height:`${h/sh*100}%`}}/>;
  })}
 </div>;
}

export default function ReceptionPage(){
 const {ref,ready,entered}=useInvitationEntrance();
 return <section ref={ref} id="receptions" className="page reception-reference" aria-labelledby="receptions-title" data-ready={ready} data-entered={entered}>
  <div className="reception-stage">
   <div className="reception-surrounds" aria-hidden="true">
    <Art name="mandala-lotus" className="reception-mandala"/>
    <Art name="parrot-top" className="reception-parrot parrot-top" delay={.2}/>
    <Art name="parrot-lower" className="reception-parrot parrot-lower" delay={.4}/>
    <Art name="kolam-top" className="reception-kolam kolam-top"/>
    <Art name="kolam-lower" className="reception-kolam kolam-lower" delay={.2}/>
   </div>
   <div className="reception-layout section-content">
    <header className="reception-heading">
     <Art name="lotus-top" className="reception-top-lotus" delay={.08}/>
     <h2 id="receptions-title" className="reception-title"><span className="reception-title-line" style={{'--delay':'.16s'}}>Reception</span><span className="reception-title-line" style={{'--delay':'.32s'}}>Celebrations</span></h2>
     <Art name="heading-swash" className="reception-title-swash" delay={.36}/>
    </header>
    <div className="reception-house">
     <Art name="divider-wide" className="reception-rule divider-wide" delay={.32}/>
     <Reveal as="h3" className="reception-house-title" delay={.4}>House Reception</Reveal>
     <Art name="divider-house" className="reception-rule divider-house" delay={.48}/>
    </div>
    <div className="reception-columns">
     <Art name="divider-vertical" className="reception-vertical" delay={.6}/>
     {wedding.receptions.map((event,i)=><article className="reception-column" key={event.day} aria-labelledby={`reception-host-${i}`}>
      <Art name={i===0?'turban':'bride-flower'} className="reception-host-ornament" delay={.48+i*.1}/>
      <Reveal as="h4" id={`reception-host-${i}`} className="reception-host" delay={.55+i*.1}>{i===0?'Groom’s':'Bride’s'}</Reveal>
      <Art name="divider-host" className="reception-rule divider-host" delay={.6+i*.1}/>
      <dl className="reception-facts">
       <Reveal className="reception-fact" delay={.68+i*.1}><dt><span className="sr-only">Date</span><Art name="calendar" delay={.68+i*.1}/></dt><dd><time dateTime={`2027-02-${event.day}`}><span>{event.date.split(',')[0]},</span><span>{event.day} {wedding.monthYearLabel}</span></time></dd></Reveal>
       <Reveal className="reception-fact" delay={.8+i*.1}><dt><span className="sr-only">Time</span><Art name="clock" delay={.8+i*.1}/></dt><dd>{event.time}</dd></Reveal>
       <Reveal className="reception-fact" delay={.92+i*.1}><dt><span className="sr-only">Location</span><Art name="pin" delay={.92+i*.1}/></dt><dd><span aria-hidden="true">Chulipuram</span><span className="sr-only">{event.address}</span></dd></Reveal>
      </dl>
     </article>)}
    </div>
    <Doorway/>
   </div>
  </div>
 </section>;
}
