import {useCallback,useEffect,useRef,useState} from 'react';

// Gestures stay native. Only an explicit Explore click requests a scroll.
export function useSectionNavigation(){
 const containerRef=useRef(null),[active,setActive]=useState('welcome');
 const explore=useCallback(event=>{
  if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  const container=containerRef.current,target=container?.querySelector('#invitation');
  if(!target)return;
  event.preventDefault();
  container.scrollTo({top:target.offsetTop,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 },[]);
 useEffect(()=>{
  const container=containerRef.current,pages=[...container.children];
  const observer=new IntersectionObserver(()=>{
   const middle=container.getBoundingClientRect().top+container.clientHeight/2;
   const current=pages.find(page=>{const box=page.getBoundingClientRect();return box.top<=middle&&box.bottom>middle});
   if(current)setActive(current.id);
  },{root:container,threshold:[0,.1,.25,.5,.75,1]});
  pages.forEach(page=>observer.observe(page));
  // Larger accessibility text must be free to scroll in WebKit as well.
  // This changes only the CSS snap mode; it never repositions the document.
  const resize=new ResizeObserver(()=>{
   container.dataset.overflow=String(pages.some(page=>page.offsetHeight>container.clientHeight+2));
  });
  resize.observe(container);pages.forEach(page=>resize.observe(page));
  return()=>{observer.disconnect();resize.disconnect()};
 },[]);
 return {containerRef,active,explore};
}
