-- Plume AI — compteurs de limitation de débit partagés entre instances (PostgreSQL)

create table if not exists rate_limits (
  bucket_key text primary key,
  count integer not null default 0 check (count >= 0),
  reset_at timestamptz not null
);
create index if not exists rate_limits_reset_idx on rate_limits (reset_at);
