"use client";
import {useEffect} from 'react';
import {nextSeasonCheck,resolvedSeason,validSeason,calendarDate,celebrationYear} from '../../lib/christian-seasons.mjs';
// Public, cosmetic configuration only. No login/session/model credentials are cached.
const cacheKey='versevio-site-appearance';
export default function SeasonalAppearance(){
 useEffect(()=>{let serverTime:string|undefined;let mode='auto',cancelled=false,busy=false;let midnight:ReturnType<typeof setTimeout>;let controller:AbortController|null=null;
  const apply=()=>{const value=resolvedSeason(mode,calendarDate(serverTime));document.documentElement.dataset.christianSeason=value;document.documentElement.style.setProperty('--season-year',JSON.stringify(String(celebrationYear(serverTime))));clearTimeout(midnight);midnight=setTimeout(apply,nextSeasonCheck());};
  try{const cached=JSON.parse(localStorage.getItem(cacheKey)||'null');if(cached&&validSeason(cached.mode)){mode=cached.mode;serverTime=cached.serverTime;}}catch{}apply();
  const refresh=async()=>{if(busy||document.visibilityState==='hidden')return;busy=true;const current=new AbortController();controller=current;const timeout=setTimeout(()=>current.abort(),5000);try{const response=await fetch('/api/site/appearance',{cache:'no-store',signal:current.signal});if(!response.ok)return;const value=await response.json();if(!cancelled&&validSeason(value.mode)){mode=value.mode;serverTime=calendarDate(value.serverTime||response.headers.get('date')).toISOString();try{localStorage.setItem(cacheKey,JSON.stringify({mode,revision:value.revision,serverTime}));}catch{}apply();}}catch{/* Retain the last successful appearance while offline. */}finally{clearTimeout(timeout);busy=false;}};
  const visible=()=>{if(document.visibilityState==='visible'){apply();void refresh();}};void refresh();const interval=setInterval(()=>void refresh(),300000);document.addEventListener('visibilitychange',visible);window.addEventListener('focus',visible);window.addEventListener('versevio-appearance-published',visible);
  return()=>{cancelled=true;controller?.abort();clearTimeout(midnight);clearInterval(interval);document.removeEventListener('visibilitychange',visible);window.removeEventListener('focus',visible);window.removeEventListener('versevio-appearance-published',visible);delete document.documentElement.dataset.christianSeason;};
 },[]);
 return null;
}
