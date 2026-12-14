import { useId } from 'react';

export function Flourish({ className = '' }) {
  return <svg className={`flourish ${className}`} viewBox="0 0 230 30" fill="none" aria-hidden="true"><path d="M5 15h65m90 0h65M81 15c16 0 21-14 34-14 13 0 18 14 34 14-16 0-21 14-34 14-13 0-18-14-34-14Z"/><path d="M98 15c8-9 26-9 34 0-8 9-26 9-34 0Z"/><circle cx="115" cy="15" r="3"/><circle cx="74" cy="15" r="2"/><circle cx="156" cy="15" r="2"/></svg>;
}

export function Kolam({ className = '' }) {
  return <svg className={`kolam ${className}`} viewBox="0 0 220 220" fill="none" aria-hidden="true"><g transform="translate(110 110)">{[0,45,90,135].map(r => <g key={r} transform={`rotate(${r})`}><path d="M0-93C38-64 38-39 0-12-38-39-38-64 0-93ZM0 93C38 64 38 39 0 12-38 39-38 64 0 93Z"/><path d="M0-76C21-58 21-42 0-24-21-42-21-58 0-76ZM0 76C21 58 21 42 0 24-21 42-21 58 0 76Z"/></g>)}<path d="M0-105 105 0 0 105-105 0Z"/>{[-60,-30,0,30,60].flatMap(x => [-60,-30,0,30,60].filter(y => Math.abs(x)+Math.abs(y)<100).map(y=><circle key={`${x}-${y}`} cx={x} cy={y} r="2" fill="currentColor" stroke="none"/>))}</g></svg>;
}

export function Ganesha() {
  return <svg className="ganesha" viewBox="0 0 120 125" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M39 35q21-36 42 0M43 31h34M47 24h26M51 17h18M60 7v7M40 40q20-13 40 0M43 42q-14-13-24 1c-9 14 4 39 20 32M77 42q14-13 24 1c9 14-4 39-20 32M46 43q-6 16 5 30c8 9 19 8 17 19-3 12-21 6-15-3M74 43q5 16-5 30M46 52l6 2m16 0 6-2M42 78c-21 2-30 16-18 27 11 12 28 5 36-1 8 6 25 13 36 1 12-11 3-25-18-27M35 82c-1 14 9 18 19 15M85 82c1 14-9 18-12 16M15 116q45-12 90 0M32 112q28-7 56 0"/><path d="M21 81l-5-8m83 8 5-8M33 56q-5-8-8-3m62 3q5-8 8-3"/><circle cx="60" cy="41" r="1.8" fill="currentColor"/></svg>;
}

export function Lamp({ className = '' }) {
  const id = useId();
  return <svg className={`lamp ${className}`} viewBox="0 0 100 310" aria-hidden="true"><defs><linearGradient id={id} x1="0" x2="1"><stop stopColor="#8d6b31"/><stop offset=".45" stopColor="#d8c38b"/><stop offset=".7" stopColor="#b99a58"/><stop offset="1" stopColor="#967638"/></linearGradient></defs><g fill={`url(#${id})`} stroke="#a58950" strokeWidth=".8"><path d="M48 53c-15-9-12-20-5-21 3 0 3 5 8 5s5-8 11-5c8 5-3 13-6 13 2 5-1 8-8 8Z"/><path d="M48 49h7v22h-7zM25 76q25 17 50 0l-7 16H32ZM18 72q32-7 64 0l-5 7H23Z"/><path d="M46 92h9v136H46zM39 99h23v5H39zM42 109h17v5H42zM42 209h17v5H42zM38 223h25v6H38zM43 230c0 15-4 28-13 37h41c-9-9-13-22-13-37ZM26 267h49v6H26zM22 273h57v7H22zM15 281h70v7H15z"/><ellipse cx="50" cy="290" rx="40" ry="7"/><path d="M27 71q-5-12 0-20 8 12 0 20ZM74 71q-5-12 0-20 8 12 0 20Z" fill="#d9b767" stroke="none"/></g><g fill="#fff5d8"><ellipse cx="27" cy="63" rx="2" ry="6"/><ellipse cx="74" cy="63" rx="2" ry="6"/></g></svg>;
}

export function Jasmine({ className = '' }) {
  return <svg className={`jasmine ${className}`} viewBox="0 0 250 300" fill="none" aria-hidden="true"><path d="M0 10q100 80 125 218M25 0q110 35 177 134" stroke="#a59d76" strokeWidth="1"/>{Array.from({length:17},(_,i)=>{const x=14+i*6.6,y=24+i*12;return <g key={i} transform={`translate(${x} ${y}) rotate(${-20+i*4})`}><path d="M0 0q-24-10-20 12Q-4 14 0 0Z" fill={i%3===0?'#737b50':'#f1ead8'} opacity=".65"/><ellipse cx="4" cy="4" rx="7" ry="10" fill="#fffdf6" stroke="#d7cfb8" strokeWidth=".55"/><ellipse cx="-4" cy="8" rx="7" ry="9" fill="#fffdf6" stroke="#d7cfb8" strokeWidth=".55"/><ellipse cx="2" cy="12" rx="5" ry="8" fill="#faf7ef" stroke="#d7cfb8" strokeWidth=".55"/></g>})}{Array.from({length:12},(_,i)=><g key={i} transform={`translate(${45+i*12} ${12+i*8}) rotate(-30)`}><ellipse rx="6" ry="9" fill="#fffdf6" stroke="#d7cfb8" strokeWidth=".6"/><ellipse cx="7" cy="2" rx="5" ry="8" fill="#faf7ef" stroke="#d7cfb8" strokeWidth=".6"/></g>)}</svg>;
}

export function Pillar({ className = '' }) {
  return <svg className={`pillar ${className}`} viewBox="0 0 160 700" fill="none" stroke="currentColor" aria-hidden="true"><path d="M15 15h130v25H15zM25 42h110v20H25zM34 64h92v32H34zM45 96h70v450H45zM37 548h86v31H37zM25 580h110v30H25zM15 612h130v48H15zM5 663h150v25H5z"/><path d="M56 113v414m12-414v414m24-414v414m12-414v414M45 160h70M45 478h70M34 76h92M25 596h110M15 636h130M57 139q23-30 46 0-23 30-46 0ZM57 500q23-30 46 0-23 30-46 0Z"/>{[200,270,340,410].map(y=><path key={y} d={`M80 ${y}c-28 20-28 40 0 55 28-15 28-35 0-55Zm0 12c-12 13-12 22 0 32 12-10 12-19 0-32Z`}/>)}</svg>;
}

export function Temple({ className = '' }) {
  return <svg className={`temple ${className}`} viewBox="0 0 700 520" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true"><path d="M80 502h540v12H80zM110 480h480v20H110zM265 398h170v81H265zM315 421q35-35 70 0v59h-70z"/>{Array.from({length:7},(_,i)=>{const y=375-i*47,w=340-i*35,x=350-w/2;return <g key={i}><path d={`M${x} ${y}h${w}v17H${x}zM${x+10} ${y-29}h${w-20}v29H${x+10}zM${x-7} ${y-2}q${w/2+7}-24 ${w+14} 0`}/>{Array.from({length:Math.max(3,9-i)},(_,j)=>{const xx=x+22+j*(w-44)/(Math.max(3,9-i)-1);return <g key={j}><path d={`M${xx-7} ${y-3}v-13q7-14 14 0v13M${xx-10} ${y-24}q10-14 20 0`}/><circle cx={xx} cy={y-27} r="3"/></g>})}</g>})}<path d="M298 63q52-39 104 0M310 44h80M318 37h64"/>{[320,335,350,365,380].map(x=><path key={x} d={`M${x} 37V24m-4 0q4-13 8 0Z`}/>)}<path d="M126 478V411h136m176 0h136v67M130 417h125M445 417h125"/>{[143,178,213,478,513,548].map(x=><path key={x} d={`M${x} 478v-55m-7 0h14m-12 47h10`}/>)}</svg>;
}

export function Residence() {
  return <svg className="residence" viewBox="0 0 1000 650" fill="none" stroke="currentColor" strokeWidth="1.1" aria-hidden="true"><path d="M60 590h880M80 570h840M100 550h800M120 530h760M130 185h740M100 175l400-120 400 120ZM143 185v345m714-345v345M185 214v316m630-316v316M185 214h630M350 530V260q150-100 300 0v270M365 530V270q135-90 270 0v260M500 225v305M380 275h105v235H380zM515 275h105v235H515zM390 285h85v98h-85zM525 285h85v98h-85zM390 395h85v103h-85zM525 395h85v103h-85z"/><circle cx="478" cy="392" r="4"/><circle cx="522" cy="392" r="4"/>{[230,730].map(x=><g key={x}><path d={`M${x} 526V292h45v234m-55-240h65m-55-10h45m-50 250h55`}/>{[305,350,395,440,485].map(y=><path key={y} d={`M${x} ${y}h45`}/>)}</g>)}<path d="M200 214q150 75 300 0 150 75 300 0"/>{Array.from({length:19},(_,i)=>{const x=215+i*30;return <path key={i} d={`M${x} 230q-12 15 0 35 12-20 0-35Z`} fill="currentColor" opacity=".35"/>})}</svg>;
}
