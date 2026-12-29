import {api,admin} from '../../../../lib/licensing-api';
import {licensingDb} from '../../../../lib/licensing-db';
import {PaymentReporting} from '../../../../lib/payment-reporting';
import {billing} from '../../../../lib/billing-api';
import {readJson,LicenseError} from '../../../../lib/licensing-security';
export const runtime='nodejs';
export const maxDuration=60;
export async function GET(request:Request){return api(async()=>{await admin(request);const query=new URL(request.url).searchParams;const reports=new PaymentReporting(licensingDb());return query.has('reference')?{history:await reports.history(query.get('reference')!)}:reports.list(Object.fromEntries(query));});}
export async function POST(request:Request){return api(async()=>{await admin(request);const body=await readJson(request);if(body.action==='reconcile'){const result=await billing().reconcile(3);return {...result,message:'Checked '+result.checked+' unresolved checkouts. Refresh or repeat for remaining records.'};}const reference=String(body.reference||'');if(!/^[a-zA-Z0-9._-]{6,100}$/.test(reference))throw new LicenseError(400,'Invalid reference.');const [known]=await licensingDb().query('SELECT reference FROM vc_billing_orders WHERE reference=$1 UNION SELECT reference FROM vc_payment_receipts WHERE reference=$1',[reference]);if(!known)throw new LicenseError(404,'Payment not found.');try{return await billing().confirm(reference);}catch(error){if(error instanceof LicenseError&&error.status===409)return {message:error.message};throw error;}});}
