import {NextResponse} from "next/server";
import {service,ACCOUNT_COOKIE} from "../../../../lib/licensing-api";
import {LicenseError} from "../../../../lib/licensing-security";
import {cookies} from "next/headers";
import {startDownload} from "../../../../lib/download-access";
import {getWindowsInstallerUrl} from "../../../../lib/site-config";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export async function GET(request:Request){
 const token=cookies().get(ACCOUNT_COOKIE)?.value;
 if(!token)return new URL(request.url).searchParams.get("prepare")==="1"?NextResponse.json({error:"Please sign in again to download."},{status:401}):NextResponse.redirect(new URL("/account/login?next=/account/downloads",request.url));
 try {
  const account=await service().account(token);
  if(!account.organisation_name?.trim())return NextResponse.redirect(new URL("/account",request.url));
  const url=getWindowsInstallerUrl();
  if(!url)return NextResponse.json({error:"The Windows installer has not been published yet."},{status:503,headers:{"Cache-Control":"no-store"}});

  if(new URL(request.url).searchParams.get("prepare")==="1")return NextResponse.json({url:startDownload("windows").href},{headers:{"Cache-Control":"no-store"}});
  const response=NextResponse.redirect(startDownload("windows"));response.headers.set("Cache-Control","no-store");return response;
 }catch(error){
  if(error instanceof LicenseError && error.status===401)return new URL(request.url).searchParams.get("prepare")==="1"?NextResponse.json({error:"Please sign in again to download."},{status:401}):NextResponse.redirect(new URL("/account/login?next=/account/downloads",request.url));
  return NextResponse.json({error:error instanceof LicenseError?error.message:"Downloads are temporarily unavailable. Please try again."},{status:error instanceof LicenseError?error.status:503,headers:{"Cache-Control":"no-store"}});
 }
}
