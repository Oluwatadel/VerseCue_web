CREATE TABLE IF NOT EXISTS vc_payment_observations (
 id uuid PRIMARY KEY, reference text NOT NULL, account_id uuid NOT NULL REFERENCES vc_accounts(id),
 mode text NOT NULL CHECK(mode IN ('test','live')), stage text NOT NULL, status text NOT NULL,
 detail text NOT NULL DEFAULT '', created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS vc_payment_observations_reference ON vc_payment_observations(mode,reference,created_at DESC);
ALTER TABLE vc_support_requests ADD COLUMN IF NOT EXISTS whatsapp_number text NOT NULL DEFAULT '';
