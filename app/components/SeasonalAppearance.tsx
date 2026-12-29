"use client";
import {useEffect} from 'react';
import {nextSeasonCheck,resolvedSeason,validSeason,calendarDate,celebrationYear} from '../../lib/christian-seasons.mjs';
// Only public cosmetic policy is cached. Account and activation credentials never enter this cache.
const cacheKey='versevio-site-appearance';
type Policy={mode:string;revision:number;serverTime?:string};
function policy(value:unknown):value is Policy{const p=value as Policy;return !!p&&validSeason(p.mode)&&Number.isSafeInteger(p.revision)&&p.revision>=0;}
export default function SeasonalAppearance(){
 useEffect(()=>{
  let current:Policy={mode:'auto',revision:0},sampledAt=performance.now(),cancelled=false,busy=false;
  let midnight:ReturnType<typeof setTimeout>|undefined,controller:AbortController|null=null;
  const date=()=>new Date(calendarDate(current.serverTime).getTime()+(current.serverTime?performance.now()-sampledAt:0));
  const apply=()=>{const now=date();document.documentElement.dataset.christianSeason=resolvedSeason(current.mode,now);document.documentElement.style.setProperty('--season-year',JSON.stringify(String(celebrationYear(undefined,now))));clearTimeout(midnight);midnight=setTimeout(apply,nextSeasonCheck(now));};
  const accept=(value:unknown,persist=true)=>{if(cancelled||!policy(value)||value.revision<current.revision)return;current={mode:value.mode,revision:value.revision,serverTime:calendarDate(value.serverTime).toISOString()};sampledAt=performance.now();if(persist)try{localStorage.setItem(cacheKey,JSON.stringify(current));}catch{}apply();};
  try{accept(JSON.parse(localStorage.getItem(cacheKey)||'null'),false);}catch{}apply();
  const refresh=async()=>{if(cancelled||busy||document.visibilityState==='hidden')return;busy=true;const request=new AbortController();controller=request;const timeout=setTimeout(()=>request.abort(),5000);try{const response=await fetch('/api/site/appearance',{cache:'no-store',signal:request.signal});if(!response.ok)return;const value=await response.json();if(policy(value))accept({...value,serverTime:calendarDate(value.serverTime||response.headers.get('date')).toISOString()});}catch{/* Keep the last verified appearance while offline. */}finally{clearTimeout(timeout);busy=false;}};
  const visible=()=>{if(document.visibilityState==='visible'){apply();void refresh();}};
  const published=(event:Event)=>{const value=(event as CustomEvent<unknown>).detail;if(policy(value))accept(value);else void refresh();};
  const stored=(event:StorageEvent)=>{if(event.key===cacheKey&&event.newValue)try{accept(JSON.parse(event.newValue),false);}catch{}};
  void refresh();const interval=setInterval(()=>void refresh(),30000);
  document.addEventListener('visibilitychange',visible);window.addEventListener('focus',visible);window.addEventListener('versevio-appearance-published',published);window.addEventListener('storage',stored);
  return()=>{cancelled=true;controller?.abort();clearTimeout(midnight);clearInterval(interval);document.removeEventListener('visibilitychange',visible);window.removeEventListener('focus',visible);window.removeEventListener('versevio-appearance-published',published);window.removeEventListener('storage',stored);delete document.documentElement.dataset.christianSeason;document.documentElement.style.removeProperty('--season-year');};
 },[]);
 return null;
}
