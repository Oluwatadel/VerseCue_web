import {NextResponse} from 'next/server';
import {AppearanceService} from '../../../../lib/appearance-service';
import {licensingDb} from '../../../../lib/licensing-db';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export async function GET(){try{const value=await new AppearanceService(licensingDb()).read();return NextResponse.json({mode:value.mode,revision:value.revision,serverTime:value.serverTime},{headers:{'Cache-Control':'public, max-age=60, s-maxage=60'}});}catch{return NextResponse.json({error:'Seasonal appearance is temporarily unavailable.'},{status:503,headers:{'Cache-Control':'no-store'}});}}
