import assert from 'node:assert/strict';
import {createHmac} from 'node:crypto';
import {Paystack} from '../lib/paystack';
const secret='whsec_fixtureOnly',previous='whsec_previousFixture',api='sk_test_fixture',now=1800000000000,t=String(now/1000);
const raw=Buffer.from('{"event":"charge.success","data":{"reference":"fixture","amount":1.50}}');
const sign=(key:string,time=t,body=raw)=>createHmac('sha512',key).update(time+'.').update(body).digest('hex');
const modern=(signature=sign(secret),time=t)=>new Headers({'Paystack-Signature':`t=${time},v1=whk_fixture:${signature}`});
const provider=new Paystack(api,fetch,secret,previous);let checks=0;
function check(value:boolean,label:string){assert.ok(value,label);checks++;console.log('PASS '+label);}
check(provider.validWebhookSignature(raw,modern(),now),'Valid timestamped signature');
check(provider.validWebhookSignature(raw,modern(sign(previous)),now),'Previous secret supports rotation');
check(!provider.validWebhookSignature(Buffer.from(raw.toString().replace('1.50','1.5')),modern(),now),'Raw-body changes rejected');
for(const offset of [-301,301]){const time=String(now/1000+offset);check(!provider.validWebhookSignature(raw,modern(sign(secret,time),time),now),'Reject timestamp offset '+offset);}
check(!provider.validWebhookSignature(raw,modern(sign('whsec_wrong')),now),'Wrong secret rejected');
const multi=modern();multi.set('Paystack-Signature',`other=ignored,t=${t},v1=whk_wrong:${'0'.repeat(128)},v1=whk_fixture:${sign(secret)}`);
check(provider.validWebhookSignature(raw,multi,now),'Checks every v1 signature');
const legacy=createHmac('sha512',api).update(raw).digest('hex');
check(provider.validWebhookSignature(raw,new Headers({'x-paystack-signature':legacy}),now),'Legacy events supported during migration');
const downgrade=modern('0'.repeat(128));downgrade.set('x-paystack-signature',legacy);
check(!provider.validWebhookSignature(raw,downgrade,now),'Invalid modern header cannot downgrade to legacy');
check(!new Paystack(api,fetch,'','').validWebhookSignature(raw,modern(),now),'Modern header without configured signing secret rejected');
for(const value of ['',`t=${t},t=${t},v1=whk_fixture:${sign(secret)}`,`t=NaN,v1=whk_fixture:${sign(secret)}`,`t=${t},v1=bad`, 'x'.repeat(8193)])check(!provider.validWebhookSignature(raw,new Headers({'Paystack-Signature':value}),now),'Malformed header rejected');
check(!provider.validWebhookSignature(raw,new Headers(),now),'Missing signatures rejected');
console.log(`${checks} Paystack signature checks passed; no network requests made.`);
