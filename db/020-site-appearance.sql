CREATE TABLE IF NOT EXISTS vc_site_appearance (
 id integer PRIMARY KEY CHECK (id=1),
 mode text NOT NULL CHECK (mode IN ('default','auto','christmas','advent','lent','easter','pentecost')),
 revision integer NOT NULL DEFAULT 0 CHECK (revision>=0),
 updated_at timestamptz NOT NULL DEFAULT now()
);
