import {NextResponse} from 'next/server';
import {AppearanceService} from '../../../../lib/appearance-service';
import {licensingDb} from '../../../../lib/licensing-db';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export const fetchCache='force-no-store';
export const revalidate=0;
export async function GET(){try{const value=await new AppearanceService(licensingDb()).read();return NextResponse.json({mode:value.mode,revision:value.revision,serverTime:value.serverTime},{headers:{'Cache-Control':'no-store, max-age=0','CDN-Cache-Control':'no-store','Vercel-CDN-Cache-Control':'no-store'}});}catch{return NextResponse.json({error:'Seasonal appearance is temporarily unavailable.'},{status:503,headers:{'Cache-Control':'no-store'}});}}
