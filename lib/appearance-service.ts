import type {LicensingDb} from './licensing-db';
import {LicenseError} from './licensing-security';
import {validSeason} from './christian-seasons.mjs';
export function appearanceMode(value:unknown):string{if(typeof value!=='string'||!validSeason(value))throw new LicenseError(400,'Choose a supported seasonal appearance.');return value;}
export class AppearanceService{
 constructor(private db:LicensingDb){}
 async read(){try{const [row]=await this.db.query('SELECT mode,revision,updated_at FROM vc_site_appearance WHERE id=1');return row?{mode:appearanceMode(row.mode),revision:Number(row.revision),updatedAt:row.updated_at,serverTime:new Date().toISOString()}:{mode:'auto',revision:0,updatedAt:null,serverTime:new Date().toISOString()};}catch(error){if((error as {code?:string}).code==='42P01')throw new LicenseError(503,'Appearance setup is incomplete. Run npm run db:migrate, then reload this page.');throw error;}}
 async save(mode:unknown,revision:unknown){const selected=appearanceMode(mode);if(typeof revision!=='number'||!Number.isSafeInteger(revision)||revision<0)throw new LicenseError(400,'Reload the appearance settings before saving.');
  const [row]=await this.db.query(`INSERT INTO vc_site_appearance(id,mode,revision) VALUES(1,$1,1)
   ON CONFLICT(id) DO UPDATE SET mode=EXCLUDED.mode,revision=vc_site_appearance.revision+1,updated_at=now() WHERE vc_site_appearance.revision=$2
   RETURNING mode,revision,updated_at`,[selected,revision]);
  if(!row)throw new LicenseError(409,'Another administrator changed the appearance. Reload before saving.');
  return {mode:appearanceMode(row.mode),revision:Number(row.revision),updatedAt:row.updated_at,serverTime:new Date().toISOString()};
 }
}
