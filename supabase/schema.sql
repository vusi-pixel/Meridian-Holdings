-- Run once in Supabase: SQL Editor > New query > paste > Run. Safe to run again.
create table if not exists public.enquiries (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 120),
  email text not null check (char_length(email) between 3 and 200),
  phone text not null default '' check (char_length(phone) <= 40),
  company text not null check (char_length(company) <= 40),
  message text not null check (char_length(message) between 1 and 4000),
  status text not null default 'new' check (status in ('new', 'answered', 'closed'))
);
create index if not exists enquiries_created on public.enquiries (created_at desc);

create table if not exists public.subscribers (
  email text primary key check (char_length(email) between 3 and 200),
  created_at timestamptz not null default now()
);

-- Only the website's own secret key can reach these tables; visitors' browsers never can.
alter table public.enquiries enable row level security;
alter table public.subscribers enable row level security;
revoke all on public.enquiries, public.subscribers from anon, authenticated;
grant select, insert, update, delete on public.enquiries, public.subscribers to service_role;
