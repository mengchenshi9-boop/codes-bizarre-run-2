-- Task events (task_start / task_complete / task_error steps, prd.md §5):
-- one row per recorded step, so the funnel reads per-step usage. Never any
-- visitor input or code-table content: props hold short scalars only
-- (entry, status_filter, result counts, reason).
--
-- Base shape only, no sid column: the owner's databases already carry this
-- exact table from an earlier generation (with rows in it), so CREATE TABLE
-- IF NOT EXISTS is a no-op there and only fresh databases run it. The sid
-- column and the occurred_at index are added once for every database in
-- 0003_events_sid.sql.
CREATE TABLE IF NOT EXISTS shipsite_events (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  path TEXT NOT NULL,
  props TEXT NOT NULL,
  occurred_at TEXT NOT NULL
);
