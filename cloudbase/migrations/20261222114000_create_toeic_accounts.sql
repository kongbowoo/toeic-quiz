create table if not exists public.toeic_users (
  user_id text primary key,
  username text not null unique,
  salt text not null,
  password_hash text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.toeic_tokens (
  token text primary key,
  user_id text not null references public.toeic_users(user_id) on delete cascade,
  expires_at timestamptz not null
);

create table if not exists public.toeic_progress (
  user_id text primary key references public.toeic_users(user_id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
