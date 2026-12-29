import {AuditService} from '../../../../lib/audit-service';
import {api} from "../../../../lib/licensing-api";
import {LicenseError} from "../../../../lib/licensing-security";
import {timingSafeEqual} from "node:crypto";
import {SubscriptionLifecycle} from '../../../../lib/subscription-lifecycle';
import {EmailService} from "../../../../lib/email-service";
import {licensingDb} from "../../../../lib/licensing-db";
import {TestReports} from '../../../../lib/test-reports';
import {billing} from '../../../../lib/billing-api';
export const maxDuration=60;
export const runtime="nodejs";
export async function GET(request:Request){return api(async()=>{const secret=process.env.CRON_SECRET||'';const provided=request.headers.get('authorization')||'';const expected='Bearer '+secret;
 if(secret.length<32||Buffer.byteLength(provided)!==Buffer.byteLength(expected)||!timingSafeEqual(Buffer.from(provided),Buffer.from(expected)))throw new LicenseError(401,'Job authentication required.');
 const db=licensingDb();try{await db.query('DELETE FROM vc_desktop_auth WHERE expires_at<now()');}catch{}const mail=new EmailService(db);const lifecycle=await new SubscriptionLifecycle(db).run();let cleanup:Record<string,unknown>;try{cleanup=await new TestReports(db).cleanup();}catch{cleanup={testReportsCleanupDeferred:true};}const payments=await billing().reconcile(2);return {payments,...lifecycle,...await mail.dispatch(20),...cleanup,...await new AuditService(db).cleanup()};});}
