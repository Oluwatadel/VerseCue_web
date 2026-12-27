import {admin,api} from '../../../../lib/licensing-api';
import {licensingDb} from '../../../../lib/licensing-db';
import {readJson} from '../../../../lib/licensing-security';
import {AppearanceService} from '../../../../lib/appearance-service';
export const runtime='nodejs';
export async function GET(request:Request){return api(async()=>{await admin(request);return new AppearanceService(licensingDb()).read();});}
export async function PUT(request:Request){return api(async()=>{await admin(request);const body=await readJson(request);return new AppearanceService(licensingDb()).save(body.mode,body.revision);});}
