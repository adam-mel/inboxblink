-- Safe, non-destructive index for case-insensitive mailbox lookups
-- used by the Cloudflare Email Worker and native address uniqueness checks.
-- Pending user approval; not executed automatically.
CREATE INDEX IF NOT EXISTS mailbox_sessions_address_lower_idx
  ON mailbox_sessions (LOWER(address));
