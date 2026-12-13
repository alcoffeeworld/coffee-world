-- Coffee OS · 022 · Social intelligence (الرصد والتحليل الإعلامي)
-- Our social accounts, their numbers over time, a competitor watch list built on the existing
-- companies, saved posts, and turning what we find into work.
-- Only the department's managers (and people with settings access) can see or change any of it;
-- the rules below are enforced in the database, not only in the interface.
-- No platform is contacted from here: numbers are typed in or imported from the platforms' own
-- reports. A link to an account is never treated as a connection. Run once in the SQL editor
-- (safe to run again).

-- ───────────── 1. which departments use it ─────────────
alter table public.os_departments add column if not exists modules text[] not null default '{}';
update public.os_departments set modules = array_append(modules, 'social')
  where name_en = 'Media & Growth' and not ('social' = any(modules));

create or replace function public.os_departments_modules_guard() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not os_can('manage_settings') and new.modules is distinct from old.modules then
    raise exception 'تفعيل وحدات القسم يتطلب صلاحية الإعدادات' using errcode = '42501';
  end if;
  return new;
end $$;
drop trigger if exists os_departments_modules_guard on public.os_departments;
create trigger os_departments_modules_guard before update on public.os_departments for each row execute function public.os_departments_modules_guard();

-- the department's managers, only where the module is on
create or replace function public.os_social_can(d uuid) returns boolean language sql stable security definer set search_path = public as
$$ select os_is_member() and exists (select 1 from os_departments where id = d and 'social' = any(modules) and archived_at is null)
          and (os_can('manage_settings') or os_dept_manager(d)) $$;
-- the same person in any such department (used for the shared content plan)
create or replace function public.os_social_any() returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from os_departments where 'social' = any(modules) and archived_at is null and os_social_can(id)) $$;
grant execute on function public.os_social_can(uuid), public.os_social_any() to authenticated;

-- ───────────── 2. watch list (companies we follow) ─────────────
create table if not exists public.os_social_watch (
  id            uuid primary key default gen_random_uuid(),
  department_id uuid not null references public.os_departments(id) on delete cascade,
  company_id    uuid references public.os_records(id) on delete set null,   -- the existing company record, never a copy
  name          text not null check (char_length(name) between 1 and 160),
  website       text not null default '',
  market        text not null default '',
  specialty     text not null default '',
  grp           text not null default 'direct' check (grp in ('direct', 'global', 'reference', 'supplier')),
  strategy      text not null default '',
  products      text not null default '',
  strengths     text not null default '',
  weaknesses    text not null default '',
  opportunities text not null default '',
  notes         text not null default '',
  last_check    date,
  next_check    date,
  archived_at   timestamptz,
  created_by    uuid references public.os_members(id) on delete set null default public.os_me(),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index if not exists os_social_watch_dept on public.os_social_watch (department_id);
create unique index if not exists os_social_watch_company on public.os_social_watch (department_id, company_id) where company_id is not null;

-- ───────────── 3. accounts (ours, or a watched company's) ─────────────
create table if not exists public.os_social_accounts (
  id            uuid primary key default gen_random_uuid(),
  department_id uuid not null references public.os_departments(id) on delete cascade,
  watch_id      uuid references public.os_social_watch(id) on delete cascade,   -- null = our own account
  platform      text not null check (platform in ('instagram', 'tiktok', 'x', 'linkedin', 'youtube', 'snapchat', 'facebook', 'threads', 'whatsapp', 'other')),
  handle        text not null default '' check (char_length(handle) <= 120),
  url           text not null default '',
  market        text not null default '',
  audience      text not null default '',
  goal          text not null default '',
  link_mode     text not null default 'manual' check (link_mode in ('manual', 'import', 'api')),  -- 'api' only once an official connection exists
  last_data_at  timestamptz,
  archived_at   timestamptz,
  created_by    uuid references public.os_members(id) on delete set null default public.os_me(),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index if not exists os_social_accounts_dept on public.os_social_accounts (department_id);
create index if not exists os_social_accounts_watch on public.os_social_accounts (watch_id);

-- ───────────── 4. numbers over time (one row per account per day) ─────────────
create table if not exists public.os_social_stats (
  id          uuid primary key default gen_random_uuid(),
  account_id  uuid not null references public.os_social_accounts(id) on delete cascade,
  day         date not null,
  followers   bigint check (followers >= 0),
  views       bigint check (views >= 0),
  reach       bigint check (reach >= 0),
  engagement  bigint check (engagement >= 0),
  saves       bigint check (saves >= 0),
  shares      bigint check (shares >= 0),
  inquiries   bigint check (inquiries >= 0),
  posts       int    check (posts >= 0),
  source      text not null default 'manual' check (source in ('manual', 'import', 'api', 'public')),
  note        text not null default '',
  created_by  uuid references public.os_members(id) on delete set null default public.os_me(),
  created_at  timestamptz not null default now(),
  unique (account_id, day)
);

-- ───────────── 5. posts: our published content and saved references ─────────────
create table if not exists public.os_social_posts (
  id          uuid primary key default gen_random_uuid(),
  account_id  uuid not null references public.os_social_accounts(id) on delete cascade,
  url         text not null default '',
  posted_at   date,
  title       text not null default '' check (char_length(title) <= 300),
  format      text not null default '',
  topic       text not null default '',
  series      text not null default '',
  views       bigint check (views >= 0),
  engagement  bigint check (engagement >= 0),
  saves       bigint check (saves >= 0),
  shares      bigint check (shares >= 0),
  inquiries   bigint check (inquiries >= 0),
  is_reference boolean not null default false,
  idea_id     uuid,                         -- the content plan entry it came from or became (public.ideas)
  record_id   uuid references public.os_records(id) on delete set null,   -- the task / request / product it became
  outcome     text not null default '',     -- did it bring media or business value?
  note        text not null default '',
  created_by  uuid references public.os_members(id) on delete set null default public.os_me(),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists os_social_posts_account on public.os_social_posts (account_id);
do $$ begin
  if to_regclass('public.ideas') is not null and not exists (select 1 from pg_constraint where conname = 'os_social_posts_idea_fk') then
    alter table public.os_social_posts add constraint os_social_posts_idea_fk foreign key (idea_id) references public.ideas(id) on delete set null;
  end if;
end $$;

-- ───────────── 6. housekeeping ─────────────
drop trigger if exists os_social_watch_touch on public.os_social_watch;
create trigger os_social_watch_touch before update on public.os_social_watch for each row execute function public.os_touch();
drop trigger if exists os_social_accounts_touch on public.os_social_accounts;
create trigger os_social_accounts_touch before update on public.os_social_accounts for each row execute function public.os_touch();
drop trigger if exists os_social_posts_touch on public.os_social_posts;
create trigger os_social_posts_touch before update on public.os_social_posts for each row execute function public.os_touch();

-- a new number refreshes the account's "last updated"
create or replace function public.os_social_stats_after() returns trigger language plpgsql security definer set search_path = public as $$
begin
  update os_social_accounts set last_data_at = now() where id = new.account_id;
  return new;
end $$;
drop trigger if exists os_social_stats_after on public.os_social_stats;
create trigger os_social_stats_after after insert or update on public.os_social_stats for each row execute function public.os_social_stats_after();

-- 'api' can only be set by a server-side integration, never from the browser
create or replace function public.os_social_accounts_guard() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and new.link_mode = 'api' and (tg_op = 'INSERT' or old.link_mode is distinct from 'api') then
    raise exception 'الربط الرسمي بالمنصة يتم من الخادم فقط' using errcode = '42501';
  end if;
  if new.watch_id is not null and not exists (select 1 from os_social_watch w where w.id = new.watch_id and w.department_id = new.department_id) then
    raise exception 'الحساب يجب أن يتبع نفس القسم' using errcode = '22023';
  end if;
  return new;
end $$;
drop trigger if exists os_social_accounts_guard on public.os_social_accounts;
create trigger os_social_accounts_guard before insert or update on public.os_social_accounts for each row execute function public.os_social_accounts_guard();

-- ───────────── 7. access: department managers only ─────────────
alter table public.os_social_watch    enable row level security;
alter table public.os_social_accounts enable row level security;
alter table public.os_social_stats    enable row level security;
alter table public.os_social_posts    enable row level security;

drop policy if exists "social watch: managers" on public.os_social_watch;
create policy "social watch: managers" on public.os_social_watch for all to authenticated
  using (public.os_social_can(department_id)) with check (public.os_social_can(department_id));
drop policy if exists "social accounts: managers" on public.os_social_accounts;
create policy "social accounts: managers" on public.os_social_accounts for all to authenticated
  using (public.os_social_can(department_id)) with check (public.os_social_can(department_id));
drop policy if exists "social stats: managers" on public.os_social_stats;
create policy "social stats: managers" on public.os_social_stats for all to authenticated
  using (exists (select 1 from public.os_social_accounts a where a.id = account_id and public.os_social_can(a.department_id)))
  with check (exists (select 1 from public.os_social_accounts a where a.id = account_id and public.os_social_can(a.department_id)));
drop policy if exists "social posts: managers" on public.os_social_posts;
create policy "social posts: managers" on public.os_social_posts for all to authenticated
  using (exists (select 1 from public.os_social_accounts a where a.id = account_id and public.os_social_can(a.department_id)))
  with check (exists (select 1 from public.os_social_accounts a where a.id = account_id and public.os_social_can(a.department_id)));
grant select, insert, update, delete on public.os_social_watch, public.os_social_accounts, public.os_social_stats, public.os_social_posts to authenticated;

-- the existing content plan (ideas + calendar): media managers can read it and add to it
do $$ begin
  if to_regclass('public.ideas') is not null then
    drop policy if exists "ideas: media managers read" on public.ideas;
    create policy "ideas: media managers read" on public.ideas for select to authenticated using (public.os_social_any());
    drop policy if exists "ideas: media managers add" on public.ideas;
    create policy "ideas: media managers add" on public.ideas for insert to authenticated with check (public.os_social_any());
    drop policy if exists "ideas: media managers update" on public.ideas;
    create policy "ideas: media managers update" on public.ideas for update to authenticated using (public.os_social_any()) with check (public.os_social_any());
  end if;
end $$;

notify pgrst, 'reload schema';
