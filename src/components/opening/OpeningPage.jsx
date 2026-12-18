import {wedding} from '../../config';
import {OriginalArt,DecorativeFrame,GoldDivider,Reveal,useInvitationEntrance} from '../InvitationArt';
import artwork from './assets.json';
import '../../opening.css';
import './opening-entrance.css';

function OpeningArt({name,className='',children}){
 const asset=artwork[name];
 return <span className={`original-art enter ${className}`} data-opening-art={name} aria-hidden="true"><img src={asset.src||`/assets/opening-v2/${asset.file}`} width={asset.width} height={asset.height} alt="" decoding="async" draggable="false"/>{children}</span>;
}
function OpeningMonogram(){
 return <figure className="kt-monogram opening-tk-monogram" role="img" aria-label="TK" style={{aspectRatio:'297 / 301'}}>
  <OpeningArt name="letter-t" className="monogram-letter-t signature-ink"/>
  <OpeningArt name="letter-k" className="monogram-letter-k signature-ink"/>
  <OpeningArt name="wreath" className="monogram-botanical-wreath signature-ink"/>
  <OpeningArt name="feather" className="monogram-peacock-feather signature-ink"/>
 </figure>;
}

export default function OpeningPage({onExplore,entranceEnabled=true}){
 const {ref,ready,entered}=useInvitationEntrance();
 return <section ref={ref} id="welcome" className="page opening" aria-labelledby="welcome-title" data-ready={ready} data-entered={entered&&entranceEnabled}>
  <DecorativeFrame/>
  <div className="hero-layout section-content">
   <OriginalArt name="opening/ganesha" className="hero-ganesha" delay={.05}/>
   <OpeningMonogram/>
   <div className="hero-wording">
    <GoldDivider delay={.18}/>
    <h1 id="welcome-title" className="hero-names enter signature-ink" lang="ta" style={{'--delay':'.22s'}}><span className="sr-only">{wedding.openingNames}</span><img src="/assets/invitation/opening-tamil-lettering.webp" width="617" height="129" alt="" aria-hidden="true"/></h1>
    <GoldDivider delay={.25}/>
    <div className="hero-date">
     <time className="hero-date-composition" dateTime="2027-02-11" aria-label="Thursday, 11 February 2027">
      <Reveal as="span" className="hero-date-weekday" delay={.3}>THURSDAY</Reveal>
      <span className="hero-date-row">
       <Reveal as="span" className="hero-date-side hero-date-month" delay={.4}>FEBRUARY</Reveal>
       <span className="hero-date-centre">
        <span className="hero-date-separator" aria-hidden="true"><i/></span>
        <Reveal as="span" className="hero-date-day" delay={.5}>11</Reveal>
        <span className="hero-date-separator" aria-hidden="true"><i/></span>
       </span>
       <Reveal as="span" className="hero-date-side hero-date-year" delay={.6}>2027</Reveal>
      </span>
     </time>
    </div>
    <Reveal as="p" className="hero-tagline" delay={.38}>{wedding.copy.tagline}</Reveal>
    <Reveal as="a" className="opening-explore" href="#invitation" onClick={onExplore} aria-label="Scroll to explore the family invitation" delay={.4}><span>SCROLL TO EXPLORE</span><svg viewBox="0 0 32 27" aria-hidden="true"><path d="m6 5 10 9L26 5M6 14l10 9 10-9"/></svg></Reveal>
   </div>
   <div className="hero-scenery"><OpeningArt name="surroundings" className="cohesive-scene opening-scene"><OpeningArt name="ground" className="opening-ground"/><OpeningArt name="wedding-couple" className="opening-couple"/></OpeningArt></div>
  </div>
 </section>;
}
