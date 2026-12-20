import {createContext,useCallback,useContext,useRef,useState} from 'react';
import {wedding} from '../config';

const MusicContext=createContext(null);
// Public assets remain local. An absent, not-yet-supplied track must not produce
// a broken request or substitute unrelated music. Adding the MP3 enables it.
const localTracks=import.meta.glob('/public/audio/wedding-music.mp3',{eager:true,query:'?url',import:'default'});
const trackUrl=wedding.music.src==='/audio/wedding-music.mp3'?'/audio/wedding-music.mp3?v=30fc78e4a992':wedding.music.src;

// One persistent player serves the existing control and the closing footer.
export function BackgroundMusicProvider({children}){
 const audio=useRef(null),begun=useRef(false),wanted=useRef(false),lastTime=useRef(0),[playing,setPlaying]=useState(false),[failed,setFailed]=useState(false);
 const available=Boolean(wedding.music.enabled&&wedding.music.src&&(wedding.music.src!=='/audio/wedding-music.mp3'||Object.keys(localTracks).length));
 const play=useCallback(async()=>{
  if(!available||!audio.current)return;
  wanted.current=true;
  setFailed(false);
  // A terminal network/decoder error needs a fresh load before a tap can retry.
  if(audio.current.error)audio.current.load();
  try{await audio.current.play()}catch(error){wanted.current=false;setPlaying(false);if(error.name!=='AbortError')setFailed(true)}
 },[available]);
 const start=useCallback(()=>{
  if(begun.current)return;
  begun.current=true;
  // The supplied violin cover is already trimmed from source time 00:10.
  if(audio.current)audio.current.currentTime=0;
  // Called directly from the welcome button, before any transition or await.
  return play();
 },[play]);
 const toggle=useCallback(()=>{
  if(!available||!audio.current)return;
  if(!audio.current.paused){wanted.current=false;audio.current.pause();return}
  return play();
 },[available,play]);
 const handlePause=()=>{
  setPlaying(false);
  const player=audio.current;
  // Some WebKit media backends pause while seeking to the start of a native
  // loop. Resume that boundary only; a guest's deliberate pause is respected.
  if(wanted.current&&player.loop&&!player.error&&player.currentTime<.1&&lastTime.current>player.duration-.4){
   lastTime.current=0;play();
  }
 };
 return <MusicContext.Provider value={{available,playing,failed,start,toggle}}>
  <audio ref={audio} src={available?trackUrl:undefined} loop preload="auto" onPlaying={()=>{setPlaying(true);setFailed(false)}} onTimeUpdate={event=>{if(event.currentTarget.currentTime>.1)lastTime.current=event.currentTarget.currentTime}} onPause={handlePause} onEnded={()=>setPlaying(false)} onError={()=>{wanted.current=false;setPlaying(false);setFailed(true)}}/>
  {children}
 </MusicContext.Provider>;
}
export function useBackgroundMusic(){return useContext(MusicContext)}
