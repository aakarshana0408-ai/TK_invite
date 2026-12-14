import {useEffect,useState} from 'react';
import {wedding} from '../../config';
import {OriginalArt,DecorativeFrame,GoldDivider,LocationPin,Reveal,useInvitationEntrance} from '../InvitationArt';
import '@fontsource/great-vibes/latin-400.css';
import './family.css';

function useFamilyTextEntrance(ref){
 const [observed,setObserved]=useState(false),[entered,setEntered]=useState(false);
 useEffect(()=>{
  const section=ref.current;
  const observer=new IntersectionObserver(entries=>{
   for(const entry of entries){
    setObserved(true);
    if(entry.intersectionRatio>=.18)setEntered(true);
    else if(entry.intersectionRatio===0)setEntered(false);
   }
  // At an exact page boundary Chromium can report intersection at zero area.
  // A distinct positive threshold ensures that complete exit still notifies us.
  },{root:section.closest('.invitation-experience'),threshold:[0,Number.EPSILON,.18]});
  observer.observe(section);
  return()=>observer.disconnect();
 },[ref]);
 return {observed,entered};
}

function FamilyDetails({side,label,delay}){
 const parents=wedding[side].parents.split(' & ');
 return <div className={`family-detail family-${side}`}>
  <Reveal as="h3" className="family-label family-reveal" delay={delay}>{label}</Reveal>
  <div className="family-parents"><Reveal as="p" className="family-reveal" delay={delay+.11}>{parents[0]}</Reveal><Reveal as="p" className="family-reveal" delay={delay+.22}>&amp; {parents[1]}</Reveal></div>
  <Reveal as="p" className="family-location family-reveal" delay={delay+.34}><LocationPin/>Chulipuram</Reveal>
 </div>;
}

export default function FamilyPage(){
 const {ref,ready,entered}=useInvitationEntrance();
 const textEntrance=useFamilyTextEntrance(ref);
 return <section ref={ref} id="invitation" className="page family-page" aria-labelledby="invitation-title" data-ready={ready} data-entered={entered} data-family-observed={textEntrance.observed} data-family-entered={textEntrance.entered}>
  <DecorativeFrame family/>
  <div className="family-side-border left" aria-hidden="true"><OriginalArt name="family/border-ornament"/></div>
  <div className="family-side-border right" aria-hidden="true"><OriginalArt name="family/border-ornament"/></div>
  <div className="family-layout section-content">
   <div className="family-header"><Reveal as="p" className="family-kicker family-reveal" delay={.02}>A UNION OF TWO FAMILIES</Reveal><h2 id="invitation-title" className="family-heading"><Reveal as="span" className="family-heading-first family-reveal" delay={.14}>Together with</Reveal><br/><Reveal as="span" className="family-heading-second family-reveal" delay={.27}>our <span className="family-calligraphy">Families</span></Reveal></h2></div>
   <GoldDivider family className="family-reveal family-divider-reveal" delay={.33}/>
   <Reveal as="p" className="family-introduction family-reveal" delay={.4}>With the blessings of our parents, we warmly invite you to celebrate our wedding.</Reveal>
   <div className="family-list"><FamilyDetails side="groom" label="GROOM’S FAMILY" delay={.55}/><GoldDivider family className="between-families family-reveal family-divider-reveal" delay={1.01}/><FamilyDetails side="bride" label="BRIDE’S FAMILY" delay={1.14}/></div>
   <GoldDivider family className="family-reveal family-divider-reveal" delay={1.54}/>
   <Reveal as="p" className="family-blessing family-reveal" delay={1.6}>{wedding.copy.blessing}</Reveal>
  </div>
  <div className="family-garden" aria-hidden="true"><OriginalArt name="family/garden" className="cohesive-scene garden-mobile" delay={.25}/><OriginalArt name="family/garden-left" className="cohesive-scene garden-left" delay={.25}/><OriginalArt name="family/garden-right" className="cohesive-scene garden-right" delay={.25}/><OriginalArt name="family/floor" className="cohesive-scene garden-floor" delay={.3}/><span className="lamp-glow"/></div>
 </section>;
}
