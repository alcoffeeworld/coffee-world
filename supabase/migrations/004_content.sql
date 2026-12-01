-- عالم القهوة: content plan, idea bank and calendar (admin only).
-- Run once in Supabase > SQL Editor (safe to run again).

-- organisations we make content for or reach out to: cafés, companies, roasters, farms…
create table if not exists public.targets (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (char_length(name) between 1 and 120),
  kind       text not null default 'مقهى',
  city       text not null default '',
  country    text not null default '',
  contact    text not null default '',
  instagram  text not null default '',
  website    text not null default '',
  status     text not null default 'للبحث' check (status in ('للبحث','جاهز للتواصل','تم التواصل','مهتم','شريك','غير مهتم')),
  notes      text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ideas (
  id           uuid primary key default gen_random_uuid(),
  title        text not null check (char_length(title) between 1 and 200),
  goal         text not null default 'محتوى' check (goal in ('محتوى','تواصل')),
  target_id    uuid references public.targets(id) on delete set null,
  stage        text not null default 'فكرة' check (stage in ('فكرة','بحث','سكربت','إنتاج','جاهز','منشور')),
  pillar       text not null default '',
  format       text not null default '',
  platforms    text[] not null default '{}',
  priority     smallint not null default 2 check (priority between 1 and 3),
  angle        text not null default '',      -- why it matters / the angle
  research     text not null default '',      -- details, facts, notes
  refs         text[] not null default '{}',  -- reference links
  hook         text not null default '',
  scenes       jsonb not null default '[]'::jsonb,  -- [{shot, voice, onscreen, secs}]
  cta          text not null default '',
  caption      text not null default '',
  hashtags     text not null default '',
  message      text not null default '',      -- outreach message
  scheduled_at timestamptz,
  published_url text not null default '',
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index if not exists ideas_sched_idx on public.ideas (scheduled_at);

drop trigger if exists targets_touch on public.targets;
create trigger targets_touch before update on public.targets for each row execute function public.touch_updated_at();
drop trigger if exists ideas_touch on public.ideas;
create trigger ideas_touch before update on public.ideas for each row execute function public.touch_updated_at();

alter table public.targets enable row level security;
alter table public.ideas enable row level security;
drop policy if exists "targets: admins only" on public.targets;
create policy "targets: admins only" on public.targets for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "ideas: admins only" on public.ideas;
create policy "ideas: admins only" on public.ideas for all to authenticated using (public.is_admin()) with check (public.is_admin());
grant select, insert, update, delete on public.targets, public.ideas to authenticated;

-- weekly posting plan per channel (editable from the calendar)
insert into public.data_meta (key, value) values
  ('content_plan', '{"instagram":3,"tiktok":3,"linkedin":2,"x":4,"outreach":5}'::jsonb)
on conflict (key) do nothing;
