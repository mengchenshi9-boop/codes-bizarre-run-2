-- Adds the nullable owner-project column to shipsite_events, whatever path the
-- database took here: rows already in it on the owner's databases keep NULL
-- (untouched: they are rewritten by nothing, and their origin is not
-- re-attributed), while fresh databases get the column straight from the
-- lazy schema in worker.mjs. Every new row is stamped server-side from the
-- deployment's SHIPSITE_PROJECT_ID var; the request can never set it.
ALTER TABLE shipsite_events ADD COLUMN shipsite_project_id TEXT;
