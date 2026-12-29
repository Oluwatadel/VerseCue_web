import assert from 'node:assert/strict';
import {PGlite} from '@electric-sql/pglite';
import {readFile} from 'node:fs/promises';
import {AppearanceService,appearanceMode} from '../lib/appearance-service';
import type {LicensingDb,Statement} from '../lib/licensing-db';
async function main(){const pg=new PGlite();let checks=0;const check=(value:unknown,label:string)=>{assert.ok(value,label);checks++;console.log('PASS '+label);};try{
 await pg.exec(await readFile('db/020-site-appearance.sql','utf8'));await pg.exec(await readFile('db/020-site-appearance.sql','utf8'));
 await pg.exec(await readFile('db/021-newyear-appearance.sql','utf8'));await pg.exec(await readFile('db/021-newyear-appearance.sql','utf8'));
 const db:LicensingDb={query:async(text,values=[]) => (await pg.query(text,values)).rows as any[],transaction:async(items:Statement[])=>pg.transaction(async tx=>{const result:any[]=[];for(const item of items)result.push((await tx.query(item.text,item.values||[])).rows);return result;})};
 const service=new AppearanceService(db);check((await service.read()).mode==='auto','Initial server policy is automatic Christmas');
 for(const value of [null,{},[],true,123,'private','<script>'])assert.throws(()=>appearanceMode(value));check(true,'Invalid policies are rejected before saving');
 let value=await service.save('christmas',0);check(value.mode==='christmas'&&value.revision===1,'Administrator Christmas choice persists');
 await assert.rejects(()=>service.save('default',0),(e:any)=>e.status===409);check((await service.read()).mode==='christmas','A stale save cannot overwrite the published policy');
 value=await service.save('default',1);check((await service.read()).mode==='default','Default can be restored centrally');
 const concurrent=await Promise.allSettled([service.save('easter',2),service.save('pentecost',2)]);check(concurrent.filter(x=>x.status==='fulfilled').length===1,'Only one concurrent revision wins');
 await assert.rejects(()=>service.save('auto',-1),(e:any)=>e.status===400);check(true,'Invalid revisions are rejected');
 const publicUi=await readFile('app/components/SeasonalAppearance.tsx','utf8');check(!publicUi.includes('<select')&&!publicUi.includes('<button')&&!publicUi.includes('versevio-seasonal-appearance'),'Visitors have no seasonal controls or old per-user override');
 const route=await readFile('app/api/admin/appearance/route.ts','utf8');check((route.match(/await admin\(request\)/g)||[]).length===2,'Both administrator read and write use the existing admin gate');
 const publicRoute=await readFile('app/api/site/appearance/route.ts','utf8');check(publicRoute.includes('function GET')&&!/function (PUT|POST|DELETE|PATCH)/.test(publicRoute),'The public desktop/site feed is read-only');
 check((await readFile('app/components/Logo.tsx','utf8')).includes('/christmas-cap.svg'),'Shared logos carry the decorative Christmas cap');
 const previous=await service.read();const newyear=await service.save('newyear',previous.revision);check(newyear.mode==='newyear','New Year persists under the expanded database constraint');check(Number.isFinite(Date.parse(newyear.serverTime)),'Public cosmetic policy includes the online server calendar');
 console.log(checks+' appearance checks passed');
}finally{await pg.close();}}
main().catch(error=>{console.error(error);process.exit(1);});
