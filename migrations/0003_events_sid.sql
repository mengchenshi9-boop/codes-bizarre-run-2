-- Adds the session column and the time index to shipsite_events, whatever
-- path the database took here: an earlier generation created the table
-- without either (rows already in it on the owner's databases), while fresh
-- databases get the base table from 0002_events.sql. sid holds the kit's
-- anonymous session id when one exists, else '' (no per-visitor identity);
-- the index serves the funnel reads and the 90-day housekeeping delete.
ALTER TABLE shipsite_events ADD COLUMN sid TEXT NOT NULL DEFAULT '';
CREATE INDEX IF NOT EXISTS idx_shipsite_events_occurred_at ON shipsite_events (occurred_at);
