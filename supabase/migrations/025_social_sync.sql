-- Coffee OS · 025 · Direct connection of department accounts to Instagram (Meta) and TikTok
-- Each department connects its own accounts from «حساباتنا». The connection is made by the server
-- (Edge Function social-sync) through the platforms' official login; access tokens are kept in a
-- table that only the server can read, never in the browser. A daily job and a «تحديث الآن» button
-- pull the numbers, posts and audience, and store them with source 'api'.
-- Run once in the SQL editor (safe to run again).

-- ───────────── 1. accounts: which source account, and how the last pull went ─────────────
alter table public.os_social_accounts add column if not exists ext_id      text not null default '';
alter table public.os_social_accounts add column if not exists sync_status text not null default '';
alter table public.os_social_accounts add column if not exists sync_error  text not null default '';
alter table public.os_social_accounts add column if not exists synced_at   timestamptz;
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'os_social_accounts_sync_status_chk') then
    alter table public.os_social_accounts add constraint os_social_accounts_sync_status_chk check (sync_status in ('', 'ok', 'error', 'expired'));
  end if;
end $$;

-- the connection fields are written by the server only (the browser can still edit the profile)
create or replace function public.os_social_accounts_guard() returns trigger language plpgsql security definer set search_path = public as $$
declare srv boolean := auth.uid() is null or coalesce(current_setting('os.social_server', true), '') = '1';
begin
  if not srv and new.link_mode = 'api' and (tg_op = 'INSERT' or old.link_mode is distinct from 'api') then
    raise exception 'الربط الرسمي بالمنصة يتم من الخادم فقط' using errcode = '42501';
  end if;
  if not srv and (tg_op = 'INSERT' and (new.ext_id <> '' or new.sync_status <> '' or new.sync_error <> '' or new.synced_at is not null)
     or tg_op = 'UPDATE' and (new.ext_id is distinct from old.ext_id or new.sync_status is distinct from old.sync_status
                              or new.sync_error is distinct from old.sync_error or new.synced_at is distinct from old.synced_at
                              or (old.link_mode = 'api' and new.link_mode is distinct from old.link_mode))) then
    raise exception 'بيانات الربط تُحدَّث من الخادم فقط' using errcode = '42501';
  end if;
  if new.watch_id is not null and not exists (select 1 from os_social_watch w where w.id = new.watch_id and w.department_id = new.department_id) then
    raise exception 'الحساب يجب أن يتبع نفس القسم' using errcode = '22023';
  end if;
  return new;
end $$;

-- ───────────── 2. more numbers per day and per post ─────────────
alter table public.os_social_stats add column if not exists profile_views bigint check (profile_views >= 0);
alter table public.os_social_stats add column if not exists likes         bigint check (likes >= 0);
alter table public.os_social_stats add column if not exists comments      bigint check (comments >= 0);

alter table public.os_social_posts add column if not exists ext_id     text not null default '';
alter table public.os_social_posts add column if not exists reach      bigint check (reach >= 0);
alter table public.os_social_posts add column if not exists likes      bigint check (likes >= 0);
alter table public.os_social_posts add column if not exists comments   bigint check (comments >= 0);
alter table public.os_social_posts add column if not exists watch_time numeric check (watch_time >= 0);   -- average seconds watched
alter table public.os_social_posts add column if not exists duration   numeric check (duration >= 0);     -- seconds
create unique index if not exists os_social_posts_ext on public.os_social_posts (account_id, ext_id) where ext_id <> '';

-- ───────────── 3. audience (latest picture per account) ─────────────
create table if not exists public.os_social_audience (
  account_id uuid not null references public.os_social_accounts(id) on delete cascade,
  kind       text not null check (kind in ('country', 'city', 'age', 'gender', 'age_gender', 'online')),
  data       jsonb not null default '{}' check (jsonb_typeof(data) = 'object'),   -- {"SA": 812, "KW": 120} / {"18-24": 30} / {"0": 12, ... "23": 40}
  updated_at timestamptz not null default now(),
  primary key (account_id, kind)
);
alter table public.os_social_audience enable row level security;
drop policy if exists "social audience: managers read" on public.os_social_audience;
create policy "social audience: managers read" on public.os_social_audience for select to authenticated
  using (exists (select 1 from public.os_social_accounts a where a.id = account_id and public.os_social_can(a.department_id)));
grant select on public.os_social_audience to authenticated;

-- ───────────── 4. server-only: tokens and login state ─────────────
-- RLS on with no policies, and no grants: only the service role (the Edge Function) can read or write.
create table if not exists public.os_social_tokens (
  account_id         uuid primary key references public.os_social_accounts(id) on delete cascade,
  provider           text not null check (provider in ('instagram', 'tiktok')),
  access_token       text not null,
  refresh_token      text not null default '',
  expires_at         timestamptz,
  refresh_expires_at timestamptz,
  scope              text not null default '',
  meta               jsonb not null default '{}',
  updated_at         timestamptz not null default now()
);
create table if not exists public.os_social_oauth (
  state      text primary key,
  account_id uuid not null references public.os_social_accounts(id) on delete cascade,
  member_id  uuid references public.os_members(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.os_social_tokens enable row level security;
alter table public.os_social_oauth  enable row level security;
revoke all on public.os_social_tokens, public.os_social_oauth from anon, authenticated;

-- ───────────── 5. starting and ending a connection (called by the department's manager) ─────────────
-- returns a one-time state for the platform's login page; the Edge Function adds its own app id
create or replace function public.os_social_connect_start(p_account uuid) returns text language plpgsql security definer set search_path = public as $$
declare a os_social_accounts; s text;
begin
  select * into a from os_social_accounts where id = p_account and archived_at is null;
  if a.id is null or not os_social_can(a.department_id) then raise exception 'غير مسموح' using errcode = '42501'; end if;
  if a.watch_id is not null then raise exception 'الربط المباشر لحسابات القسم فقط' using errcode = '22023'; end if;
  if a.platform not in ('instagram', 'tiktok') then raise exception 'الربط المباشر متاح لإنستغرام وتيك توك' using errcode = '22023'; end if;
  delete from os_social_oauth where created_at < now() - interval '1 hour';
  s := replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '');
  insert into os_social_oauth (state, account_id, member_id) values (s, a.id, os_me());
  return s;
end $$;

create or replace function public.os_social_disconnect(p_account uuid) returns void language plpgsql security definer set search_path = public as $$
declare a os_social_accounts;
begin
  select * into a from os_social_accounts where id = p_account;
  if a.id is null or not os_social_can(a.department_id) then raise exception 'غير مسموح' using errcode = '42501'; end if;
  delete from os_social_tokens where account_id = a.id;
  perform set_config('os.social_server', '1', true);
  update os_social_accounts set link_mode = 'manual', sync_status = '', sync_error = '' where id = a.id;
  perform set_config('os.social_server', '', true);
end $$;
revoke all on function public.os_social_connect_start(uuid), public.os_social_disconnect(uuid) from public, anon;
grant execute on function public.os_social_connect_start(uuid), public.os_social_disconnect(uuid) to authenticated;

-- a number from the platform: missing stays missing (never 0), junk is ignored, negatives become 0
create or replace function public.os_social_n(v text) returns numeric language sql immutable as
$$ select case when v ~ '^\s*-?[0-9]+(\.[0-9]+)?\s*$' then greatest(v::numeric, 0) end $$;

-- ───────────── 6. ingest: the one door the server writes through ─────────────
-- p = { account_id, status?: 'ok'|'error'|'expired', error?, ext_id?, handle?, url?,
--       stats: [{day, followers, views, reach, engagement, saves, shares, profile_views, likes, comments, posts}],
--       posts: [{ext_id, url, posted_at, title, format, views, reach, engagement, likes, comments, saves, shares, watch_time, duration}],
--       audience: {country: {...}, age: {...}, gender: {...}, online: {...}} }
-- Numbers already there are only replaced by numbers (a null never erases); the team's own notes on a post are never touched.
create or replace function public.os_social_ingest(p jsonb) returns jsonb language plpgsql security definer set search_path = public as $$
declare
  a os_social_accounts; r jsonb; k text; n_stats int := 0; n_posts int := 0; n_aud int := 0;
  st text := coalesce(nullif(p->>'status', ''), 'ok');
begin
  select * into a from os_social_accounts where id = (p->>'account_id')::uuid;
  if a.id is null then raise exception 'account not found' using errcode = '22023'; end if;
  perform set_config('os.social_server', '1', true);

  for r in select * from jsonb_array_elements(coalesce(p->'stats', '[]')) loop
    if (r->>'day') is null or (r->>'day')::date > current_date + 1 then continue; end if;
    if not exists (select 1 from jsonb_each_text(r) e where e.key <> 'day' and os_social_n(e.value) is not null) then continue; end if;   -- nothing measured that day
    insert into os_social_stats as s (account_id, day, followers, views, reach, engagement, saves, shares, profile_views, likes, comments, posts, source, created_by)
    values (a.id, (r->>'day')::date,
      os_social_n(r->>'followers')::bigint, os_social_n(r->>'views')::bigint, os_social_n(r->>'reach')::bigint,
      os_social_n(r->>'engagement')::bigint, os_social_n(r->>'saves')::bigint, os_social_n(r->>'shares')::bigint,
      os_social_n(r->>'profile_views')::bigint, os_social_n(r->>'likes')::bigint, os_social_n(r->>'comments')::bigint,
      os_social_n(r->>'posts')::int, 'api', null)
    on conflict (account_id, day) do update set
      followers = coalesce(excluded.followers, s.followers), views = coalesce(excluded.views, s.views), reach = coalesce(excluded.reach, s.reach),
      engagement = coalesce(excluded.engagement, s.engagement), saves = coalesce(excluded.saves, s.saves), shares = coalesce(excluded.shares, s.shares),
      profile_views = coalesce(excluded.profile_views, s.profile_views), likes = coalesce(excluded.likes, s.likes), comments = coalesce(excluded.comments, s.comments),
      posts = coalesce(excluded.posts, s.posts), source = 'api';
    n_stats := n_stats + 1;
  end loop;

  for r in select * from jsonb_array_elements(coalesce(p->'posts', '[]')) loop
    if coalesce(r->>'ext_id', '') = '' then continue; end if;
    insert into os_social_posts as x (account_id, ext_id, url, posted_at, title, format, views, reach, engagement, likes, comments, saves, shares, watch_time, duration, created_by)
    values (a.id, r->>'ext_id', coalesce(r->>'url', ''), (r->>'posted_at')::date, left(coalesce(r->>'title', ''), 300), coalesce(r->>'format', ''),
      os_social_n(r->>'views')::bigint, os_social_n(r->>'reach')::bigint, os_social_n(r->>'engagement')::bigint,
      os_social_n(r->>'likes')::bigint, os_social_n(r->>'comments')::bigint, os_social_n(r->>'saves')::bigint,
      os_social_n(r->>'shares')::bigint, os_social_n(r->>'watch_time'), os_social_n(r->>'duration'), null)
    on conflict (account_id, ext_id) where ext_id <> '' do update set
      url = case when excluded.url <> '' then excluded.url else x.url end,
      posted_at = coalesce(x.posted_at, excluded.posted_at),
      title = case when x.title = '' then excluded.title else x.title end,
      format = case when x.format = '' then excluded.format else x.format end,
      views = coalesce(excluded.views, x.views), reach = coalesce(excluded.reach, x.reach), engagement = coalesce(excluded.engagement, x.engagement),
      likes = coalesce(excluded.likes, x.likes), comments = coalesce(excluded.comments, x.comments), saves = coalesce(excluded.saves, x.saves),
      shares = coalesce(excluded.shares, x.shares), watch_time = coalesce(excluded.watch_time, x.watch_time), duration = coalesce(excluded.duration, x.duration);
    n_posts := n_posts + 1;
  end loop;

  for k in select jsonb_object_keys(coalesce(p->'audience', '{}')) loop
    if k not in ('country', 'city', 'age', 'gender', 'age_gender', 'online') or jsonb_typeof(p->'audience'->k) <> 'object' then continue; end if;
    insert into os_social_audience (account_id, kind, data, updated_at) values (a.id, k, p->'audience'->k, now())
    on conflict (account_id, kind) do update set data = excluded.data, updated_at = now();
    n_aud := n_aud + 1;
  end loop;

  update os_social_accounts set
    link_mode   = case when st = 'ok' or link_mode = 'api' then 'api' else link_mode end,
    sync_status = st,
    sync_error  = left(coalesce(p->>'error', ''), 500),
    synced_at   = case when st = 'ok' then now() else synced_at end,
    ext_id      = coalesce(nullif(p->>'ext_id', ''), ext_id),
    handle      = case when handle = '' then coalesce(p->>'handle', '') else handle end,
    url         = case when url = '' then coalesce(p->>'url', '') else url end
  where id = a.id;
  perform set_config('os.social_server', '', true);
  return jsonb_build_object('stats', n_stats, 'posts', n_posts, 'audience', n_aud);
end $$;
revoke all on function public.os_social_ingest(jsonb) from public, anon, authenticated;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'service_role') then
    grant execute on function public.os_social_ingest(jsonb) to service_role;
    grant select, insert, update, delete on public.os_social_tokens, public.os_social_oauth to service_role;
  end if;
end $$;

notify pgrst, 'reload schema';
