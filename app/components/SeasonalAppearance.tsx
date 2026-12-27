"use client";
import {useEffect,useState} from 'react';
import {nextSeasonCheck,resolvedSeason,seasonDetails,seasonOptions,validSeason} from '../../lib/christian-seasons.mjs';
const key='versevio-seasonal-appearance';
export default function SeasonalAppearance(){
 const [choice,setChoice]=useState('auto'),[active,setActive]=useState('default'),[ready,setReady]=useState(false);
 useEffect(()=>{
  let timer:ReturnType<typeof setTimeout>;let selected='auto';
  const apply=()=>{const value=resolvedSeason(selected);document.documentElement.dataset.christianSeason=value;setActive(value);setChoice(selected);setReady(true);clearTimeout(timer);timer=setTimeout(apply,nextSeasonCheck());};
  const read=()=>{try{const value=localStorage.getItem(key);selected=value&&validSeason(value)?value:'auto';}catch{}apply();};
  const update=(event:Event)=>{selected=(event as CustomEvent<string>).detail;apply();};
  const visible=()=>{if(document.visibilityState==='visible')apply();};
  read();window.addEventListener('versevio-season-change',update);window.addEventListener('storage',read);document.addEventListener('visibilitychange',visible);window.addEventListener('focus',apply);
  return()=>{clearTimeout(timer);window.removeEventListener('versevio-season-change',update);window.removeEventListener('storage',read);document.removeEventListener('visibilitychange',visible);window.removeEventListener('focus',apply);delete document.documentElement.dataset.christianSeason;};
 },[]);
 function change(value:string){try{localStorage.setItem(key,value);}catch{}window.dispatchEvent(new CustomEvent('versevio-season-change',{detail:value}));}
 if(!ready)return null;
 const details=seasonDetails[active as keyof typeof seasonDetails];
 return <aside className={`season-banner ${details?'season-banner-active':''}`} aria-label="Seasonal appearance">
  <div className="container-x season-banner-inner">
   <div className="season-greeting">{details&&<span className="season-star" aria-hidden="true">✦</span>}<div><strong>{details?.greeting||'Your verseVIO appearance'}</strong>{details&&<span>{details.message}</span>}</div></div>
   <div className="season-choice"><label htmlFor="christian-season">Appearance</label><select id="christian-season" value={choice} onChange={e=>change(e.target.value)}>{seasonOptions.map(([value,label])=><option key={value} value={value}>{label}</option>)}</select>{active!=='default'&&<button type="button" onClick={()=>change('default')}>Use default</button>}</div>
  </div>
 </aside>;
}
