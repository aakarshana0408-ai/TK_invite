import './welcome.css';

const monogram='/assets/welcome/golden-tk-monogram.png';

export default function WelcomeEntrance({dismissed,begun,buttonRef,onBegin}){
 return <div className="cinematic-welcome" data-dismissed={dismissed}>
  <div className="welcome-composition">
   <figure className="welcome-gold-monogram">
    <img src={monogram} width="1254" height="1254" alt="Golden TK monogram" draggable="false" fetchPriority="high"/>
    <span className="welcome-metallic-light" aria-hidden="true" style={{maskImage:`url('${monogram}')`,WebkitMaskImage:`url('${monogram}')`}}/>
   </figure>
   <button ref={buttonRef} type="button" className="welcome-play" aria-label="Begin invitation" aria-busy={begun&&!dismissed} disabled={begun} onClick={onBegin}>
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 5 12 7-12 7Z"/></svg>
    <span>Play</span>
   </button>
  </div>
 </div>;
}
