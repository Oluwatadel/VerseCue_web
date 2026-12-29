ALTER TABLE vc_site_appearance DROP CONSTRAINT IF EXISTS vc_site_appearance_mode_check;
ALTER TABLE vc_site_appearance ADD CONSTRAINT vc_site_appearance_mode_check CHECK (mode IN ('default','auto','christmas','newyear','advent','lent','easter','pentecost'));
