-- Review only: no automatic deletion. Never expose this view as a public endpoint.
-- Before deletion, verify conversion to customer, applicable legal holds, mailbox and backups.
CREATE VIEW IF NOT EXISTS consent_retention_due AS
SELECT id, accepted_at_utc, source_form
FROM consent_audit
WHERE julianday(accepted_at_utc) <= julianday('now','-12 months');
