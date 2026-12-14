import {wedding} from '../../config';
import {Reveal,useInvitationEntrance} from '../InvitationArt';
import assets from './assets.json';
import '@fontsource/great-vibes/latin-400.css';
import './wedding.css';

function Art({name,className='',delay=0,style={}}){
 const asset=assets[name];
 return <span className={`wedding-art enter ${className}`} data-wedding-art={name} aria-hidden="true" style={{'--delay':`${delay}s`,...style}}><img src={`/assets/wedding/${asset.file}`} width={asset.width} height={asset.height} alt="" draggable="false" decoding="async"/></span>;
}

function Divider({lotus=false,delay=0}){
 return <Art name={lotus?'divider-lotus':'divider-small'} className={`wedding-divider ${lotus?'lotus-divider':''}`} delay={delay}/>;
}

export default function WeddingPage(){
 const {ref,ready,entered}=useInvitationEntrance();
 return <section ref={ref} id="wedding" className="page wedding-reference" aria-labelledby="wedding-title" data-ready={ready} data-entered={entered}>
  <div className="wedding-border" aria-hidden="true">
   {['top-left','top-right','bottom-left','bottom-right'].map(corner=><Art key={corner} name={`corner-${corner}`} className={`wedding-corner ${corner}`}/>)}
  </div>
  <div className="wedding-canopy" aria-hidden="true">
   <Art name="canopy-left" className="canopy-left"/>
   <Art name="canopy-right" className="canopy-right" delay={.05}/>
   <span className="hanging-flame left"/><span className="hanging-flame right"/>
  </div>
  <div className="wedding-sanctum" aria-hidden="true"><Art name="temple" className="wedding-temple"/><Art name="ganesha" className="wedding-ganesha" delay={.12}/></div>
  <div className="wedding-portraits" aria-hidden="true"><Art name="shiva" className="portrait-shiva" delay={.18}/><Art name="parvati" className="portrait-parvati" delay={.24}/></div>
  <div className="wedding-composition section-content">
   <Reveal as="p" className="wedding-invitation" delay={.18}><span>TOGETHER WITH OUR FAMILIES</span><span>WE JOYFULLY INVITE YOU TO CELEBRATE</span></Reveal>
   <div className="wedding-signatures">
    <h2 id="wedding-title" className="wedding-title enter" style={{'--delay':'.24s'}}><span className="sr-only">Our Wedding</span><img src="/assets/wedding/our-wedding.webp" width={assets['our-wedding'].width} height={assets['our-wedding'].height} alt="" aria-hidden="true"/></h2>
    <Reveal as="p" className="wedding-of" delay={.42}>of</Reveal>
    <Reveal as="p" className="wedding-person wedding-groom" delay={.5}>{wedding.groom.name}</Reveal>
    <Reveal as="p" className="wedding-ampersand" delay={.62}><Art name="ampersand-left" delay={.62}/><span>&amp;</span><Art name="ampersand-right" delay={.62}/></Reveal>
    <Reveal as="p" className="wedding-person wedding-bride" delay={.72}>{wedding.bride.name}</Reveal>
    <Divider lotus delay={.84}/>
   </div>
   <Reveal className="wedding-date-row" delay={.9}>
    <Art name="date-flower" className="date-flower" delay={.9}/>
    <p><time dateTime="2027-02-11"><span>THURSDAY,</span> <strong>11</strong> <span>FEBRUARY 2027</span></time></p>
    <Art name="date-flower" className="date-flower" delay={.9}/>
   </Reveal>
   <div className="wedding-muhurtham">
    <Reveal as="h3" className="wedding-muhurtham-label" delay={1}><Art name="botanical-left" delay={1}/><span>Muhurtham</span><Art name="botanical-right" delay={1}/></Reveal>
    <Reveal as="p" className="wedding-time" delay={1.08}>{wedding.timeLabel}</Reveal>
   </div>
   <Divider delay={1.14}/>
   <div className="wedding-venue">
    <Reveal as="h3" className="wedding-venue-name" delay={1.2}><Art name="location-pin" delay={1.2}/><span>{wedding.venue.name}</span></Reveal>
    <Reveal as="p" className="wedding-address" delay={1.28}>{wedding.venue.address}</Reveal>
   </div>
   <Divider delay={1.35}/>
  </div>
  <div className="wedding-gardens" aria-hidden="true"><Art name="garden-left" className="garden-left" delay={.4}/><Art name="garden-right" className="garden-right" delay={.45}/><span className="standing-flame left"/><span className="standing-flame right"/></div>
 </section>;
}
