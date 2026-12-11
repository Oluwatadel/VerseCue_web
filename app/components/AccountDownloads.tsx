"use client";
import Link from 'next/link';
import {useEffect,useState} from 'react';
import {useRouter} from 'next/navigation';
import {InstallerDownloadButton} from './InstallerDownloadButton';
export default function AccountDownloads({windowsAvailable,androidAvailable}:{windowsAvailable:boolean;androidAvailable:boolean}) {
 const router=useRouter();const[state,setState]=useState<'loading'|'ready'|'profile'|'error'>('loading');const[attempt,setAttempt]=useState(0);
 useEffect(()=>{const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),10000);let mounted=true;setState('loading');
 fetch('/api/account',{cache:'no-store',signal:controller.signal}).then(async response=>{if(response.status===401){router.replace('/account/login?next=/account/downloads');return;}if(!response.ok)throw new Error();const data=await response.json();if(mounted)setState(data.account.organisationName?.trim()?'ready':'profile');}).catch(()=>{if(mounted)setState('error');}).finally(()=>clearTimeout(timer));
 return()=>{mounted=false;clearTimeout(timer);controller.abort();};},[attempt,router]);
 return <div className="space-y-6"><header><p className="eyebrow">Your apps</p><h1 className="mt-2 text-3xl font-bold">Downloads</h1><p className="mt-3 max-w-3xl text-sm leading-7 text-slate-500">Install verseVIO on your Windows computer and the Android Remote on your phone. Both downloads are available to free and paid accounts. AI features require paid or administrator-granted access.</p></header>
 {state==='loading'&&<p role="status" className="glass rounded-xl p-5">Checking your account…</p>}
 {state==='error'&&<div role="alert" className="glass rounded-xl p-5"><p>Unable to check your account. Please try again.</p><button className="btn-secondary mt-3" onClick={()=>setAttempt(n=>n+1)}>Retry</button></div>}
 {state==='profile'&&<section className="glass rounded-xl p-5"><p>Add your organisation name before downloading.</p><Link href="/account/profile" className="btn-primary mt-4 inline-flex">Complete your profile</Link></section>}
 {state==='ready'&&<><div className="grid gap-5 xl:grid-cols-2">
 <section className="glass min-w-0 rounded-xl p-6"><span className="badge">Windows desktop</span><h2 className="mt-4 text-2xl font-bold">verseVIO for Windows</h2><p className="my-5 text-sm leading-7 text-slate-600">Download the installer, run setup, then sign in using this account. The current installer bundles the default speech and language models and Bible library.</p>{windowsAvailable?<InstallerDownloadButton platform="windows" label="Download Windows installer"/>:<p className="text-sm text-slate-500">Windows installer coming soon.</p>}</section>
 <section className="glass min-w-0 rounded-xl p-6"><span className="badge">Android companion</span><h2 className="mt-4 text-2xl font-bold">verseVIO Remote</h2><p className="my-5 text-sm leading-7 text-slate-600">Download the APK on your phone and follow Android’s installation prompts. Free presentation control works with the desktop on the same private network.</p>{androidAvailable?<InstallerDownloadButton platform="mobile" label="Download Android APK"/>:<p className="text-sm text-slate-500">Android download coming soon.</p>}</section>
 </div><section className="glass rounded-xl p-6"><h2 className="text-xl font-semibold">Pair your phone</h2><ol className="mt-4 list-decimal space-y-3 pl-5 text-sm leading-7 text-slate-600"><li>Open the desktop and connect both devices to the same private Wi-Fi or LAN.</li><li>In Preferences → Mobile remote, choose your network address and Start connection.</li><li>Open Remote on your phone and scan the desktop’s connection QR. Allow camera and local-network access.</li></ol><p className="mt-4 text-sm text-slate-500">The download QR brings you to this dashboard. The separate pairing QR connects the phone. iPhone, macOS and Linux installation are coming soon.</p></section></>}
 </div>;
}
