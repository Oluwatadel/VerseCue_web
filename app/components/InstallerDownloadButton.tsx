"use client";
import {useState} from 'react';
export function InstallerDownloadButton({platform,label,className='btn-primary inline-flex'}:{platform:'windows'|'mobile';label:string;className?:string}) {
 const [busy,setBusy]=useState(false),[error,setError]=useState(''),[started,setStarted]=useState(false),[fallback,setFallback]=useState('');
 async function download(){
  // The top-level gateway handshake needs its own browser context for browser-bound
  // cookies. Keep the account dashboard in place, including on gateway failures.
  const transfer=window.open('about:blank','_blank');
  if(transfer){transfer.opener=null;transfer.document.title='Preparing verseVIO download';transfer.document.body.textContent='Preparing your secure verseVIO download. Your dashboard remains open.';}
  setBusy(true);setError('');setStarted(false);setFallback('');
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);
  try {
   const response=await fetch('/api/download/'+platform+'?prepare=1',{cache:'no-store',signal:controller.signal});
   if(response.redirected)throw new Error('Please sign in again, then return to Downloads in your dashboard.');
   const result=await response.json();
   if(!response.ok)throw new Error(result.error||'Download unavailable. Please try again.');
   if(typeof result.url!=='string'||!result.url.startsWith('https://'))throw new Error('Download unavailable. Contact support.');
   if(transfer&&!transfer.closed)transfer.location.replace(result.url);else setFallback(result.url);
   setStarted(true);
  }catch(e){transfer?.close();setError(controller.signal.aborted?'Download check timed out. Please try again.':(e as Error).message);}
  finally{clearTimeout(timer);setBusy(false);}
 }
 return <div><button type="button" className={className} disabled={busy} onClick={download}>{busy?'Preparing download…':label}</button>
  {error&&<p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
  {started&&<p role="status" className="mt-3 text-sm leading-6 text-slate-500">{fallback?'Your browser blocked the download window. Use the link below to continue.':'The secure download opened in a separate tab. Your dashboard stays here; check your browser’s downloads.'}</p>}
  {fallback&&<a className="mt-3 inline-flex text-sm text-blue-700 underline" href={fallback} target="_blank" rel="noopener noreferrer">Continue secure download</a>}
 </div>;
}
