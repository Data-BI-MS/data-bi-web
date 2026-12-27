-- Cloudflare D1: private audit database, not served by Pages.
CREATE TABLE IF NOT EXISTS consent_audit (
  id TEXT PRIMARY KEY,
  accepted_at_utc TEXT NOT NULL,
  contact_name TEXT NOT NULL,
  contact_channel TEXT NOT NULL CHECK(contact_channel IN ('email','phone')),
  contact_value TEXT NOT NULL,
  source_host TEXT NOT NULL,
  source_form TEXT NOT NULL,
  method TEXT NOT NULL,
  terms_accepted INTEGER NOT NULL CHECK(terms_accepted = 1),
  privacy_accepted INTEGER NOT NULL CHECK(privacy_accepted = 1),
  terms_version TEXT NOT NULL,
  privacy_version TEXT NOT NULL,
  terms_statement TEXT NOT NULL,
  privacy_statement TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_consent_contact ON consent_audit(contact_channel,contact_value);
CREATE INDEX IF NOT EXISTS idx_consent_date ON consent_audit(accepted_at_utc);
