import type {LicensingDb} from './licensing-db';
import {LicenseError} from './licensing-security';
const ledger=`WITH payments AS (
 SELECT o.reference,o.account_id,o.plan_id,o.computer_count,o.amount,o.currency,o.mode,
 COALESCE(p.status,CASE WHEN v.status='success' THEN 'verification-pending' ELSE v.status END,o.status) AS status,
 o.created_at,COALESCE(p.created_at,v.created_at,o.created_at) AS updated_at
 FROM vc_billing_orders o LEFT JOIN vc_payment_receipts p ON p.reference=o.reference
 LEFT JOIN LATERAL(SELECT status,created_at FROM vc_payment_observations WHERE reference=o.reference AND mode=o.mode ORDER BY created_at DESC,id DESC LIMIT 1)v ON true
 UNION ALL SELECT p.reference,p.account_id,p.plan_id,p.computer_count,p.amount,p.currency,p.mode,p.status,p.created_at,p.created_at
 FROM vc_payment_receipts p WHERE NOT EXISTS(SELECT 1 FROM vc_billing_orders o WHERE o.reference=p.reference)
) `;
export class PaymentReporting {
 constructor(private db:LicensingDb){}
 async list(filters:Record<string,string>){
  const values:unknown[]=[],where:string[]=[];const add=(v:unknown)=>{values.push(v);return '$'+values.length;};
  if(filters.q){const p=add('%'+filters.q.trim().slice(0,160)+'%');where.push(`(a.email ILIKE ${p} OR a.organisation_name ILIKE ${p} OR p.reference ILIKE ${p})`);}
  if(filters.status&&filters.status!=='all')where.push('p.status='+add(filters.status.slice(0,40)));
  if(filters.mode&&filters.mode!=='all'){if(!['test','live'].includes(filters.mode))throw new LicenseError(400,'Invalid payment mode.');where.push('p.mode='+add(filters.mode));}
  for(const key of ['from','to'])if(filters[key]){if(!/^\d{4}-\d{2}-\d{2}$/.test(filters[key])||!Number.isFinite(Date.parse(filters[key])))throw new LicenseError(400,'Choose a valid date.');where.push('p.created_at '+(key==='from'?'>= ':'< ')+add(filters[key])+'::date'+(key==='to'?" + interval '1 day'":''));}
  const clause=where.length?'WHERE '+where.join(' AND '):'';
  const [{total}]=await this.db.query(ledger+`SELECT count(*)::int AS total FROM payments p JOIN vc_accounts a ON a.id=p.account_id ${clause}`,values);
  const summary=await this.db.query(ledger+`SELECT p.status,count(*)::int AS count FROM payments p JOIN vc_accounts a ON a.id=p.account_id ${clause} GROUP BY p.status`,values);
  const page=Math.max(1,Math.min(100000,parseInt(filters.page||'1',10)||1));
  const payments=await this.db.query(ledger+`SELECT p.*,a.email,a.organisation_name FROM payments p JOIN vc_accounts a ON a.id=p.account_id ${clause} ORDER BY p.created_at DESC,p.reference LIMIT 25 OFFSET ${add((page-1)*25)}`,values);
  return {payments,total,summary,page,pageSize:25};
 }
 async history(reference:string){if(!/^[a-zA-Z0-9._-]{6,100}$/.test(reference))throw new LicenseError(400,'Invalid reference.');return this.db.query('SELECT stage,status,detail,created_at FROM vc_payment_observations WHERE reference=$1 ORDER BY created_at DESC,id DESC LIMIT 100',[reference]);}
}
