import { sections } from './config';
import {useCallback,useEffect,useState} from 'react';
import CinematicIntro from './components/intro/CinematicIntro';
import OpeningPage from './components/opening/OpeningPage';
import FamilyPage from './components/family/FamilyPage';
import WeddingPage from './components/wedding/WeddingPage';
import ReceptionPage from './components/receptions/ReceptionPage';
import SaveDatePage from './components/save-date/SaveDatePage';
import VenuePage from './components/venue/VenuePage';
import ClosingReferencePage from './components/closing/ClosingReferencePage';
import {BackgroundMusicProvider,useBackgroundMusic} from './components/BackgroundMusic';
export {WeddingCountdown} from './components/save-date/SaveDatePage';
import {useSectionNavigation} from './useSectionNavigation';

function Navigation({ active }) {
  return <nav className="page-dots" aria-label="Page shortcuts" hidden={active === 'welcome' || active === 'invitation'}>{sections.map(s => <a key={s.id} href={`#${s.id}`} aria-label={s.label} aria-current={active === s.id ? 'location' : undefined}><span>{s.label}</span></a>)}</nav>;
}

export function WeddingDetails() {
  return <WeddingPage/>;
}

export function WeddingReceptions() {
  return <ReceptionPage/>;
}

export function SaveTheDate() {
  return <SaveDatePage/>;
}

export function VenueLocation() {
  return <VenuePage/>;
}

export function ClosingPage() {
  return <ClosingReferencePage/>;
}

export function MusicControl() {
  const {available,playing,failed,toggle}=useBackgroundMusic();
  return <div className="music-control"><button type="button" onClick={toggle} disabled={!available} title={available?'Wedding music':'Awaiting the authorised music file'} aria-label={playing?'Pause background music':'Play background music'} aria-pressed={playing}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4Z"/>{playing?<path d="M15 8a6 6 0 0 1 0 8M18 5a10 10 0 0 1 0 14"/>:<path d="m16 9 5 6m0-6-5 6"/>}</svg></button>{failed&&<span role="status">Tap to retry music.</span>}</div>;
}

function Invitation({openingEnabled,locked}) {
  const {containerRef,active,explore}=useSectionNavigation();
  useEffect(()=>{
   const main=containerRef.current;main.scrollTo({top:0,behavior:'instant'});
   if(!locked)main.focus({preventScroll:true});
  },[containerRef,locked,openingEnabled]);
  return <>{!locked&&<Navigation active={active}/>}<main ref={containerRef} className="invitation-experience" aria-label="Wedding invitation sections" tabIndex="0" inert={locked} aria-hidden={locked||undefined}><OpeningPage onExplore={explore} entranceEnabled={openingEnabled}/><FamilyPage/><WeddingDetails/><WeddingReceptions/><SaveTheDate/><VenueLocation/><ClosingPage/></main></>;
}

export default function App(){
 const [openingEnabled,setOpeningEnabled]=useState(false),[introComplete,setIntroComplete]=useState(false),[introStarted,setIntroStarted]=useState(false);
 const start=useCallback(()=>setIntroStarted(true),[]),reveal=useCallback(()=>setOpeningEnabled(true),[]),complete=useCallback(()=>setIntroComplete(true),[]);
 return <BackgroundMusicProvider><div className="cinematic-shell" data-intro-phase={introComplete?'done':openingEnabled?'fading':introStarted?'playing':'welcome'}>{!introComplete&&<CinematicIntro onStart={start} onReveal={reveal} onComplete={complete}/>}<Invitation openingEnabled={openingEnabled} locked={!introComplete}/>{introStarted&&<MusicControl/>}</div></BackgroundMusicProvider>;
}
