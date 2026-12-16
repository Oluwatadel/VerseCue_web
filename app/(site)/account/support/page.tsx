import {cookies} from 'next/headers';
import {redirect} from 'next/navigation';
import {ACCOUNT_COOKIE,service} from '../../../../lib/licensing-api';
import {LicenseError} from '../../../../lib/licensing-security';
import Link from 'next/link';
import WorkspacePwa from '../../../components/WorkspacePwa';
import SupportWorkspace from '../../../components/SupportWorkspace';
export const dynamic='force-dynamic';
export default async function Support(){
 const token=cookies().get(ACCOUNT_COOKIE)?.value;
 if(!token)redirect('/account/login?next=/account/support');
 try{await service().account(token);}
 catch(error){
  if(error instanceof LicenseError&&error.status===401)redirect('/account/login?next=/account/support');
  return <section className="glass mx-auto max-w-xl rounded-xl p-7"><h1 className="text-2xl font-semibold">Customer support</h1><p role="alert" className="mt-4">We could not verify your account right now. Please retry shortly.</p><Link href="/support" className="btn-primary mt-5 inline-flex">Open the Support Centre</Link></section>;
 }
 return <><WorkspacePwa kind="support"/><SupportWorkspace admin={false}/></>;
}
