import {useCallback,useEffect,useRef,useState} from 'react';
import WelcomeEntrance from './WelcomeEntrance';
import {useBackgroundMusic} from '../BackgroundMusic';
import './intro.css';

export default function CinematicIntro({onStart,onReveal,onComplete}){
 const video=useRef(null),overlay=useRef(null),beginButton=useRef(null),skipButton=useRef(null),started=useRef(false),finishing=useRef(false),unavailable=useRef(false),stallTimer=useRef(null),musicWaitTimer=useRef(null),videoStarted=useRef(false),musicSettled=useRef(false);
 const [begun,setBegun]=useState(false),[showVideo,setShowVideo]=useState(false),[welcomeGone,setWelcomeGone]=useState(false),[fading,setFading]=useState(false);
 const {start:startMusic}=useBackgroundMusic();
 const clearStall=useCallback(()=>clearTimeout(stallTimer.current),[]);
 const lastProgress=useRef(0);
 const finish=useCallback(()=>{
  if(finishing.current||!started.current)return;
  finishing.current=true;clearStall();clearTimeout(musicWaitTimer.current);video.current?.pause();
  // One start signal begins the crossfade and Page 1 timeline together.
  // The paused final video frame remains mounted throughout the dissolve.
  setShowVideo(true);setFading(true);onReveal();
 },[clearStall,onReveal]);
 const watchStall=useCallback(()=>{
  if(!started.current||finishing.current)return;
  clearStall();stallTimer.current=setTimeout(finish,8000);
 },[clearStall,finish]);
 useEffect(()=>{
  const player=video.current;
  // Page 1 is mounted and its key images are preloaded in index.html. Warm
  // every remaining image and font during the welcome/video, never at exit.
  Promise.allSettled([document.fonts.ready,...[...document.querySelectorAll('#welcome img')].map(img=>img.decode())]);
  player.muted=true;player.defaultMuted=true;player.playsInline=true;
  beginButton.current?.focus({preventScroll:true});
  return()=>{clearStall();clearTimeout(musicWaitTimer.current);player.pause()};
 },[clearStall]);
 useEffect(()=>{
  if(!fading)return;
  let disposed=false;
  // Observe the actual compositor transition instead of adding a timed wait.
  // Reduced-motion guests have no transition and enter immediately.
  getComputedStyle(overlay.current).opacity;
  const transitions=overlay.current.getAnimations().filter(animation=>animation.effect.target===overlay.current);
  Promise.allSettled(transitions.map(animation=>animation.finished)).then(()=>{if(!disposed)onComplete()});
  return()=>{disposed=true};
 },[fading,onComplete]);
 useEffect(()=>{
  if(!showVideo)return;
  skipButton.current?.focus({preventScroll:true});
  const timer=setTimeout(()=>setWelcomeGone(true),650);return()=>clearTimeout(timer);
 },[showVideo]);

 const begin=()=>{
  if(started.current)return;
  started.current=true;setBegun(true);onStart();
  // Both requests run inside the same user interaction, before any await.
  const musicRequest=startMusic();
  const releaseWelcome=()=>{
   if(finishing.current)return;
   musicSettled.current=true;clearTimeout(musicWaitTimer.current);
   if(videoStarted.current)setShowVideo(true);
  };
  // Retain the loading welcome while either initial playback is pending.
  // Audio must never hold a working video behind this screen indefinitely.
  musicWaitTimer.current=setTimeout(releaseWelcome,3500);
  Promise.resolve(musicRequest).then(releaseWelcome,releaseWelcome);
  const player=video.current;player.muted=true;player.currentTime=0;
  if(unavailable.current){finish();return}
  watchStall();
  try{player.play()?.catch(()=>finish())}catch{finish()}
 };
 const handlePlaying=()=>{
  if(!started.current||finishing.current)return;
  clearStall();videoStarted.current=true;
  if(musicSettled.current)setShowVideo(true);
 };
 const handleError=()=>{unavailable.current=true;if(started.current)finish()};

 return <div ref={overlay} className="cinematic-intro" data-dissolving={fading} data-fading={fading} role="region" aria-label={begun?'Wedding cinematic introduction':'Wedding welcome'}>
  <div className="cinematic-video-stage">
   <video ref={video} className="cinematic-intro-video" src="/videos/wedding-intro.mp4?v=4e52d52ef496" poster="/videos/intro-poster.webp?v=4e52d52ef496" width="720" height="1280" muted playsInline preload="auto" disablePictureInPicture disableRemotePlayback controlsList="nodownload noremoteplayback" tabIndex="-1" aria-label="Cinematic wedding invitation" onEnded={finish} onError={handleError} onPlaying={handlePlaying} onTimeUpdate={event=>{const player=event.currentTarget;if(!player.paused&&player.currentTime>lastProgress.current+.05){lastProgress.current=player.currentTime;clearStall()}}} onWaiting={watchStall} onStalled={watchStall}/>
  </div>
  {!welcomeGone&&<WelcomeEntrance dismissed={showVideo} begun={begun} buttonRef={beginButton} onBegin={begin}/>}
  {begun&&<button ref={skipButton} type="button" className="intro-skip" onClick={finish} disabled={fading}>Skip Intro</button>}
 </div>;
}
