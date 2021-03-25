ALTER TABLE manuscripts ADD COLUMN history JSONB not null default '{}'::jsonb;
