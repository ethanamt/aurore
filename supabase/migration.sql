-- Migration: Initial schema for Aurore app
-- Run this in your Supabase SQL editor (or via migration tool)

-- 1. Profiles table (linked to auth.users)
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  avatar_emoji text default '🙂',
  timezone text not null default 'Europe/Paris',
  last_location text,
  created_at timestamptz default now()
);

-- 2. Push subscriptions
create table push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth_key text not null,
  created_at timestamptz default now()
);

-- 3. Thought type enum
create type thought_type as enum (
  'heyyy',
  'en_remise',
  'apprecie_fort',
  'tout_va_bien',
  'manques_sah',
  'urgent',
  'custom'
);

-- 4. Thoughts table
create table thoughts (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references profiles(id) on delete cascade,
  recipient_id uuid not null references profiles(id) on delete cascade,
  type thought_type not null,
  message text,
  created_at timestamptz default now(),
  read_at timestamptz
);

-- 5. Messages table
create table messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references profiles(id) on delete cascade,
  recipient_id uuid not null references profiles(id) on delete cascade,
  content text not null,
  created_at timestamptz default now(),
  read_at timestamptz
);

-- 6. Row Level Security
alter table profiles enable row level security;
alter table push_subscriptions enable row level security;
alter table thoughts enable row level security;
alter table messages enable row level security;

-- Profiles: visible by both accounts, editable by self
create policy "profiles visibles par les 2 comptes"
  on profiles for select
  using (true);

create policy "chacun peut modifier son profil"
  on profiles for update
  using (auth.uid() = id);

-- Push subscriptions: each user manages their own
create policy "chacun gere ses subscriptions"
  on push_subscriptions for all
  using (auth.uid() = user_id);

-- Thoughts: see sent or received
create policy "voir ses pensees envoyees recues"
  on thoughts for select
  using (auth.uid() = sender_id or auth.uid() = recipient_id);

create policy "envoyer une pensee en son nom"
  on thoughts for insert
  with check (auth.uid() = sender_id);

create policy "marquer comme lu si destinataire"
  on thoughts for update
  using (auth.uid() = recipient_id);

-- Messages: see sent or received
create policy "voir ses messages envoyes recus"
  on messages for select
  using (auth.uid() = sender_id or auth.uid() = recipient_id);

create policy "envoyer un message en son nom"
  on messages for insert
  with check (auth.uid() = sender_id);

create policy "marquer un message comme lu"
  on messages for update
  using (auth.uid() = recipient_id);

-- 7. Realtime publication
alter publication supabase_realtime add table thoughts;
alter publication supabase_realtime add table messages;

-- TODO: seed manuel des 2 comptes
-- After creating 2 users in Supabase Auth UI, run:
-- insert into profiles (id, display_name, timezone)
-- values
--   ('<user-1-uuid>', 'Prenom1', 'Europe/Paris'),
--   ('<user-2-uuid>', 'Prenom2', 'America/Toronto');
