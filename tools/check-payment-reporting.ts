import assert from 'node:assert/strict';
import {PGlite} from '@electric-sql/pglite';
import {readFile,readdir} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';
import {PaymentReporting} from '../lib/payment-reporting';
import {BillingService} from '../lib/billing-service';
import {LicensingService} from '../lib/licensing-service';
import {Paystack} from '../lib/paystack';
import {EmailService} from '../lib/email-service';
import type {LicensingDb,Statement} from '../lib/licensing-db';
async function main(){const pg=new PGlite();let checks=0;const check=(v:unknown,m:string)=>{assert.ok(v,m);checks++;console.log('PASS '+m);};try{
 for(const f of (await readdir('db')).filter(f=>/^\d+.*\.sql$/.test(f)).sort())await pg.exec(await readFile('db/'+f,'utf8'));
 const db:LicensingDb={query:async(t,v=[])=>(await pg.query(t,v)).rows as any[],transaction:async(items:Statement[])=>pg.transaction(async tx=>{const rows:any[]=[];for(const s of items)rows.push((await tx.query(s.text,s.values||[])).rows);return rows;})};
 const id=randomUUID(),email='history@example.invalid';await db.query('INSERT INTO vc_accounts(id,email,password_hash,organisation_name) VALUES($1,$2,$3,$4)',[id,email,'fixture','History Church']);
 async function order(ref:string){await db.query("INSERT INTO vc_billing_orders(reference,account_id,plan_id,months,amount,auto_renew,mode,status,created_at) VALUES($1,$2,'monthly',1,600000,false,'test','expired',now()-interval '1 day')",[ref,id]);}
 await order('VCfailedFixture');let outcome='failed';const provider=new Paystack('sk_test_fixture',async url=>{const reference=String(url).split('/').pop();return Response.json({status:true,data:{reference,id:111,status:outcome,currency:'NGN',domain:'test',amount:600000,customer:{email}}});});
 const billing=new BillingService(db,new LicensingService(db,{signingKey:'',modelKey:'',modelKeyId:''}),provider,new EmailService(db,'',''),false,true),reports=new PaymentReporting(db);
 await assert.rejects(()=>billing.confirm('VCfailedFixture'));
 let rows=await reports.list({status:'failed'});check(rows.total===1&&rows.payments[0].status==='failed','Provider failure is visible without a successful receipt');
 check(!(await db.query('SELECT * FROM vc_payment_receipts')).length,'Failed payment creates no receipt or access');
 outcome='success';await billing.confirm('VCfailedFixture');await billing.confirm('VCfailedFixture');
 rows=await reports.list({});check(rows.total===1&&rows.payments[0].status==='test','Later verified success supersedes a failed outcome without duplicate rows');
 const history=await reports.history('VCfailedFixture');check(history.some(h=>h.status==='failed')&&history.some(h=>h.status==='success'),'Attempt history preserves both failure and later success');
 check((await db.query('SELECT * FROM vc_payment_receipts')).length===1,'Repeat verification keeps exactly one receipt');
 await order('VCabandonedFixture');outcome='abandoned';await assert.rejects(()=>billing.confirm('VCabandonedFixture'));check((await reports.list({status:'abandoned'})).total===1,'Abandoned outcome is distinct from expired checkout');
 for(let i=0;i<28;i++)await order('VColderFixture'+i);
 rows=await reports.list({});const second=await reports.list({page:'2'});check(rows.payments.length===25&&second.payments.length===5&&!rows.payments.some(p=>second.payments.some(s=>s.reference===p.reference)),'Pagination includes older checkouts without overlap');
 check((await reports.list({q:'History Church',mode:'test'})).total===30,'Search and mode filters cover every stored checkout');
 check((await reports.list({mode:'live'})).total===0,'Test/live filters stay separate');
 await assert.rejects(()=>reports.list({from:'bad'}));check(true,'Invalid date filters rejected');
 outcome='pending';const sync=await billing.reconcile(2);check(sync.checked===2,'Reconciliation is bounded and checks unresolved historical orders');
 const route=await readFile('app/api/admin/payments/route.ts','utf8');check((route.match(/await admin\(request\)/g)||[]).length===2,'Payment reads and verification actions require admin authentication');
 const checkout=await readFile('app/api/billing/checkout/route.ts','utf8');check(checkout.includes('Number.isSafeInteger(body.quotedAmount)'),'HTTP checkout requires the displayed integer price');
 console.log(checks+' transaction reporting checks passed with simulated provider; no real payments.');
 }finally{await pg.close();}}
main().catch(e=>{console.error(e);process.exitCode=1;});
