-- عالم القهوة: categories for news + replies to contact messages.
-- Run once in Supabase > SQL Editor (safe to run again).

create table if not exists public.categories (
  name       text primary key check (char_length(name) between 1 and 40),
  sort       int  not null default 0,
  created_at timestamptz not null default now()
);
alter table public.categories enable row level security;
drop policy if exists "categories: public read" on public.categories;
create policy "categories: public read" on public.categories for select using (true);
drop policy if exists "categories: admins write" on public.categories;
create policy "categories: admins write" on public.categories for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
grant select on public.categories to anon, authenticated;
grant insert, update, delete on public.categories to authenticated;

-- start with the categories already used by existing news
insert into public.categories (name, sort)
select distinct category, 0 from public.news on conflict do nothing;
insert into public.categories (name, sort) values ('أخبار', 0) on conflict do nothing;

create table if not exists public.replies (
  id         uuid primary key default gen_random_uuid(),
  message_id uuid not null references public.messages(id) on delete cascade,
  body       text not null check (char_length(body) between 1 and 5000),
  channel    text not null check (channel in ('email', 'whatsapp', 'phone', 'note')),
  status     text not null default 'sent' check (status in ('sent', 'opened')),
  created_at timestamptz not null default now()
);
create index if not exists replies_message_idx on public.replies (message_id, created_at);
alter table public.replies enable row level security;
drop policy if exists "replies: admins only" on public.replies;
create policy "replies: admins only" on public.replies for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
grant select, insert, update, delete on public.replies to authenticated;

alter table public.messages add column if not exists replied_at timestamptz;
