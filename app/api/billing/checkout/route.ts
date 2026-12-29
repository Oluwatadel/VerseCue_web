import {api,bearer} from "../../../../lib/licensing-api";
import {billing} from "../../../../lib/billing-api";
import {readJson,sameOrigin,LicenseError} from "../../../../lib/licensing-security";
export const runtime="nodejs";
export async function POST(request:Request){return api(async()=>{sameOrigin(request);const body=await readJson(request);if(body.action!=='resume'&&(!Number.isSafeInteger(body.quotedAmount)||body.quotedAmount<=0))throw new LicenseError(400,'Refresh the plans and confirm the displayed price before checkout.');return body.action==='resume'?billing().resume(bearer(request),body.reference):billing().checkout(bearer(request),body.planId,body.autoRenew,body.computers??1,body.quotedAmount);});}
