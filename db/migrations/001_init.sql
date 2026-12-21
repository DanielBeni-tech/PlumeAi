-- Plume AI — schéma initial du back-end (PostgreSQL)
-- Appliqué au démarrage par `npm run db:migrate` (table schema_migrations).

create extension if not exists pgcrypto;

create table if not exists schema_migrations (
  name text primary key,
  applied_at timestamptz not null default now()
);

create table profiles (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  password_hash text not null,
  name text not null check (char_length(name) between 1 and 120),
  language text not null default 'fr' check (language in ('fr', 'en')),
  default_output_mode text not null default 'table' check (default_output_mode in ('table', 'pages')),
  created_at timestamptz not null default now()
);
create unique index profiles_email_key on profiles (lower(email));

create table sessions (
  token_hash text primary key,
  user_id uuid not null references profiles(id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index sessions_user_idx on sessions (user_id);

create table password_resets (
  token_hash text primary key,
  user_id uuid not null references profiles(id) on delete cascade,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

create table spaces (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  description text not null default '' check (char_length(description) <= 500),
  output_mode text not null default 'table' check (output_mode in ('table', 'pages')),
  owner_id uuid not null references profiles(id),
  created_at timestamptz not null default now()
);
create index spaces_owner_idx on spaces (owner_id);

create table space_members (
  space_id uuid not null references spaces(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  role text not null check (role in ('owner', 'contributor')),
  joined_at timestamptz not null default now(),
  primary key (space_id, user_id)
);
create index space_members_user_idx on space_members (user_id);
create unique index space_single_owner_idx on space_members (space_id) where role = 'owner';

create table invitations (
  id uuid primary key default gen_random_uuid(),
  space_id uuid not null references spaces(id) on delete cascade,
  email text not null,
  role text not null default 'contributor' check (role = 'contributor'),
  invited_by uuid not null references profiles(id),
  status text not null default 'pending'
    check (status in ('pending', 'accepted', 'declined', 'revoked', 'expired')),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '14 days'),
  responded_at timestamptz
);
create unique index invitations_pending_key on invitations (space_id, lower(email)) where status = 'pending';
create index invitations_email_idx on invitations (lower(email));
create index invitations_space_idx on invitations (space_id);

create table sheets (
  id uuid primary key default gen_random_uuid(),
  space_id uuid not null references spaces(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  kind text not null default 'list' check (kind in ('list', 'table')),
  status text not null default 'uploaded'
    check (status in ('uploaded', 'processing', 'needs_review', 'validated', 'failed')),
  author_id uuid not null references profiles(id),
  columns jsonb not null default '["Nom"]'::jsonb,
  photo_path text,
  photo_mime text,
  photo_bytes integer,
  photo_uploaded_at timestamptz,
  image_deleted_at timestamptz,
  failure_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  validated_at timestamptz
);
create index sheets_space_idx on sheets (space_id, created_at desc);
create index sheets_author_idx on sheets (author_id);

create table sheet_rows (
  id uuid primary key default gen_random_uuid(),
  sheet_id uuid not null references sheets(id) on delete cascade,
  position integer not null check (position >= 0),
  cells jsonb not null,
  confidence real check (confidence is null or (confidence >= 0 and confidence <= 1)),
  doubt boolean not null default false,
  updated_by uuid references profiles(id) on delete set null,
  updated_at timestamptz not null default now()
);
create index sheet_rows_sheet_idx on sheet_rows (sheet_id, position);

create table exports (
  id uuid primary key default gen_random_uuid(),
  space_id uuid not null references spaces(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  format text not null check (format in ('xlsx', 'csv', 'docx', 'pdf')),
  file_mode text not null check (file_mode in ('single', 'multiple')),
  sheet_ids jsonb not null,
  status text not null default 'pending' check (status in ('pending', 'done', 'failed')),
  file_name text,
  mime text,
  size integer,
  content bytea,
  error text,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '24 hours')
);
create index exports_space_idx on exports (space_id, created_at desc);
create index exports_user_idx on exports (user_id);

create table usage_counter (
  user_id uuid not null references profiles(id) on delete cascade,
  period text not null check (period ~ '^[0-9]{4}-[0-9]{2}$'),
  used integer not null default 0 check (used >= 0),
  primary key (user_id, period)
);

create table audit_log (
  id bigserial primary key,
  user_id uuid,
  action text not null,
  target_type text,
  target_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index audit_log_created_idx on audit_log (created_at desc);
