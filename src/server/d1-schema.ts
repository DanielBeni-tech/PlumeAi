/**
 * Schéma SQLite (Cloudflare D1) de Plume AI.
 * Appliqué automatiquement au premier accès D1 par src/server/db.ts.
 * Chaque instruction tient sur une seule ligne (l'API D1 prépare une requête par entrée).
 */

const UUID_DEFAULT =
  "(lower(hex(randomblob(4)) || '-' || hex(randomblob(2)) || '-4' || substr(hex(randomblob(2)),2) || '-' || substr('89ab',abs(random()) % 4 + 1, 1) || substr(hex(randomblob(2)),2) || '-' || hex(randomblob(6))))";
const NOW = "(strftime('%Y-%m-%dT%H:%M:%fZ','now'))";

const INIT_STATEMENTS = [
  `create table if not exists profiles (id text primary key default ${UUID_DEFAULT}, email text not null, password_hash text not null, name text not null check (length(name) between 1 and 120), language text not null default 'fr' check (language in ('fr', 'en')), default_output_mode text not null default 'table' check (default_output_mode in ('table', 'pages')), created_at text not null default ${NOW})`,
  "create unique index if not exists profiles_email_key on profiles (lower(email))",
  `create table if not exists sessions (token_hash text primary key, user_id text not null references profiles(id) on delete cascade, expires_at text not null, created_at text not null default ${NOW})`,
  "create index if not exists sessions_user_idx on sessions (user_id)",
  `create table if not exists password_resets (token_hash text primary key, user_id text not null references profiles(id) on delete cascade, expires_at text not null, used_at text, created_at text not null default ${NOW})`,
  `create table if not exists spaces (id text primary key default ${UUID_DEFAULT}, name text not null check (length(name) between 1 and 120), description text not null default '' check (length(description) <= 500), output_mode text not null default 'table' check (output_mode in ('table', 'pages')), owner_id text not null references profiles(id), created_at text not null default ${NOW})`,
  "create index if not exists spaces_owner_idx on spaces (owner_id)",
  `create table if not exists space_members (space_id text not null references spaces(id) on delete cascade, user_id text not null references profiles(id) on delete cascade, role text not null check (role in ('owner', 'contributor')), joined_at text not null default ${NOW}, primary key (space_id, user_id))`,
  "create index if not exists space_members_user_idx on space_members (user_id)",
  "create unique index if not exists space_single_owner_idx on space_members (space_id) where role = 'owner'",
  `create table if not exists invitations (id text primary key default ${UUID_DEFAULT}, space_id text not null references spaces(id) on delete cascade, email text not null, role text not null default 'contributor' check (role = 'contributor'), invited_by text not null references profiles(id), status text not null default 'pending' check (status in ('pending', 'accepted', 'declined', 'revoked', 'expired')), created_at text not null default ${NOW}, expires_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now','+14 days')), responded_at text)`,
  "create unique index if not exists invitations_pending_key on invitations (space_id, lower(email)) where status = 'pending'",
  "create index if not exists invitations_email_idx on invitations (lower(email))",
  "create index if not exists invitations_space_idx on invitations (space_id)",
  `create table if not exists sheets (id text primary key default ${UUID_DEFAULT}, space_id text not null references spaces(id) on delete cascade, title text not null check (length(title) between 1 and 200), kind text not null default 'list' check (kind in ('list', 'table')), status text not null default 'uploaded' check (status in ('uploaded', 'processing', 'needs_review', 'validated', 'failed')), author_id text not null references profiles(id), columns text not null default '["Nom"]', photo_path text, photo_mime text, photo_bytes integer, photo_uploaded_at text, image_deleted_at text, failure_reason text, created_at text not null default ${NOW}, updated_at text not null default ${NOW}, validated_at text)`,
  "create index if not exists sheets_space_idx on sheets (space_id, created_at desc)",
  "create index if not exists sheets_author_idx on sheets (author_id)",
  `create table if not exists sheet_rows (id text primary key default ${UUID_DEFAULT}, sheet_id text not null references sheets(id) on delete cascade, position integer not null check (position >= 0), cells text not null, confidence real check (confidence is null or (confidence >= 0 and confidence <= 1)), doubt integer not null default 0 check (doubt in (0, 1)), updated_by text references profiles(id) on delete set null, updated_at text not null default ${NOW})`,
  "create index if not exists sheet_rows_sheet_idx on sheet_rows (sheet_id, position)",
  `create table if not exists exports (id text primary key default ${UUID_DEFAULT}, space_id text not null references spaces(id) on delete cascade, user_id text not null references profiles(id) on delete cascade, format text not null check (format in ('xlsx', 'csv', 'docx', 'pdf')), file_mode text not null check (file_mode in ('single', 'multiple')), sheet_ids text not null, status text not null default 'pending' check (status in ('pending', 'done', 'failed')), file_name text, mime text, size integer, content blob, error text, created_at text not null default ${NOW}, expires_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now','+24 hours')))`,
  "create index if not exists exports_space_idx on exports (space_id, created_at desc)",
  "create index if not exists exports_user_idx on exports (user_id)",
  "create table if not exists usage_counter (user_id text not null references profiles(id) on delete cascade, period text not null check (period glob '[0-9][0-9][0-9][0-9]-[0-9][0-9]'), used integer not null default 0 check (used >= 0), primary key (user_id, period))",
  `create table if not exists audit_log (id integer primary key autoincrement, user_id text, action text not null, target_type text, target_id text, metadata text not null default '{}', created_at text not null default ${NOW})`,
  "create index if not exists audit_log_created_idx on audit_log (created_at desc)",
];

const RATE_LIMIT_STATEMENTS = [
  "create table if not exists rate_limits (bucket_key text primary key, count integer not null default 0 check (count >= 0), reset_at text not null)",
  "create index if not exists rate_limits_reset_idx on rate_limits (reset_at)",
];

export const D1_MIGRATIONS: { name: string; statements: string[] }[] = [
  { name: "001_init.sql", statements: INIT_STATEMENTS },
  { name: "002_rate_limits.sql", statements: RATE_LIMIT_STATEMENTS },
];
