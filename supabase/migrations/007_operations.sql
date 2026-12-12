-- ═══════════════════════════════════════════════════════════════════════
-- Coffee OS · 007 Operations layer, phase 1 (run once in SQL Editor, after 006)
-- Additive only: unified base statuses, objectives, workstreams,
-- responsibilities, individual operating profiles, RACI columns,
-- department charter. Reuses os_records / os_links / RLS from 006.
-- ═══════════════════════════════════════════════════════════════════════
set search_path = public, extensions;

-- ───────────── 1. unified status model ─────────────
alter table public.os_statuses add column if not exists base text;

update public.os_statuses set base = case
  when name like 'بانتظار%' or name in ('طلب عروض الأسعار', 'بالطريق') then 'waiting'
  when name = 'قيد المراجعة' and type_key in ('task', 'request', 'quotation') then 'in_review'
  when name = 'مسودة' then 'draft'
  when name in ('ملغى', 'غير مناسب', 'مرفوض', 'مرفوضة', 'غير مفيد', 'منتهي الصلاحية', 'غير نشط', 'مؤرشف') then 'cancelled'
  when is_closed then 'completed'
  when sort = 0 then 'ready'
  else 'in_progress' end
where base is null;

alter table public.os_statuses alter column base set default 'in_progress';
update public.os_statuses set base = 'in_progress' where base is null;
alter table public.os_statuses alter column base set not null;
do $$ begin
  alter table public.os_statuses add constraint os_statuses_base_check
    check (base in ('draft', 'ready', 'in_progress', 'waiting', 'blocked', 'in_review', 'revision', 'completed', 'cancelled'));
exception when duplicate_object then null; end $$;

-- base is the source of truth; is_closed stays in sync for older code paths
create or replace function public.os_statuses_base() returns trigger language plpgsql as $$
begin
  if tg_op = 'UPDATE' and new.base is not distinct from old.base and new.is_closed is distinct from old.is_closed then
    new.base := case when new.is_closed then 'completed' else 'in_progress' end;
  end if;
  new.is_closed := new.base in ('completed', 'cancelled');
  return new;
end $$;
drop trigger if exists os_statuses_base on public.os_statuses;
create trigger os_statuses_base before insert or update on public.os_statuses for each row execute function public.os_statuses_base();

-- blocked / revision for task and request, placed in pipeline order
do $$ begin
  if not exists (select 1 from public.os_statuses where type_key = 'task' and base = 'blocked') then
    update public.os_statuses set sort = sort * 10 where type_key in ('task', 'request');
    insert into public.os_statuses (type_key, name, color, sort, base) values
      ('task', 'متوقف', '#b84732', 35, 'blocked'), ('task', 'يحتاج تعديل', '#c0763e', 45, 'revision'),
      ('request', 'متوقف', '#b84732', 25, 'blocked'), ('request', 'يحتاج تعديل', '#c0763e', 35, 'revision');
  end if;
end $$;

-- ───────────── 2. new record types (same engine) ─────────────
insert into public.os_types (key, name, name_plural, icon, prefix, sort, has_category, is_system) values
 ('objective',      'هدف',       'الأهداف',       'flag',   'OBJ', 11, false, true),
 ('workstream',     'مجال عمل',  'مجالات العمل',  'stream', 'WST', 12, false, true),
 ('responsibility', 'مسؤولية',   'المسؤوليات',    'duty',   'RSP', 13, false, true)
on conflict (key) do nothing;

insert into public.os_statuses (type_key, name, color, sort, base)
select * from (values
 ('objective', 'مسودة', '#9a8f7c', 0, 'draft'), ('objective', 'نشط', '#3f7a52', 1, 'in_progress'), ('objective', 'متعثر', '#b84732', 2, 'blocked'),
 ('objective', 'محقق', '#23382c', 3, 'completed'), ('objective', 'ملغى', '#6f6f6f', 4, 'cancelled'),
 ('workstream', 'نشط', '#3f7a52', 0, 'in_progress'), ('workstream', 'متوقف مؤقتًا', '#c08a3e', 1, 'waiting'), ('workstream', 'مغلق', '#6f6f6f', 2, 'completed'),
 ('responsibility', 'نشطة', '#3f7a52', 0, 'in_progress'), ('responsibility', 'موقوفة', '#c08a3e', 1, 'waiting'), ('responsibility', 'منتهية', '#6f6f6f', 2, 'completed')
) v(type_key, name, color, sort, base)
where not exists (select 1 from public.os_statuses s where s.type_key = v.type_key);

insert into public.os_fields (type_key, key, label, kind, options, config, in_table, sensitive, sort)
select * from (values
 ('objective', 'description', 'الوصف', 'longtext', '[]'::jsonb, '{}'::jsonb, false, false, 0),
 ('objective', 'kpi', 'مؤشر القياس', 'text', '[]', '{}', true, false, 1),
 ('objective', 'target_value', 'القيمة المستهدفة', 'decimal', '[]', '{}', true, false, 2),
 ('objective', 'current_value', 'القيمة الحالية', 'decimal', '[]', '{}', true, false, 3),
 ('objective', 'kpi_unit', 'وحدة القياس', 'text', '[]', '{}', false, false, 4),
 ('workstream', 'purpose', 'الهدف من المجال', 'longtext', '[]', '{}', false, false, 0),
 ('workstream', 'scope', 'النطاق', 'longtext', '[]', '{}', false, false, 1),
 ('workstream', 'markets', 'الأسواق المرتبطة', 'record', '[]', '{"target":"market","multi":true}', true, false, 2),
 ('workstream', 'products', 'المنتجات المرتبطة', 'product', '[]', '{"multi":true}', false, false, 3),
 ('workstream', 'resources', 'الموارد والمصادر', 'longtext', '[]', '{}', false, false, 4),
 ('workstream', 'deliverables', 'المخرجات المتوقعة', 'longtext', '[]', '{}', false, false, 5),
 ('responsibility', 'description', 'الوصف', 'longtext', '[]', '{}', false, false, 0),
 ('responsibility', 'frequency', 'نوع العمل', 'select', '["مستمرة","يومية","أسبوعية","شهرية","عند حدوث حدث","حسب الطلب"]', '{}', true, false, 1),
 ('responsibility', 'deliverables', 'المخرجات المطلوبة', 'longtext', '[]', '{}', false, false, 2),
 ('responsibility', 'standards', 'معايير الأداء', 'longtext', '[]', '{}', false, false, 3)
) v(type_key, key, label, kind, options, config, in_table, sensitive, sort)
where not exists (select 1 from public.os_fields f where f.type_key = v.type_key and f.key = v.key and f.category_id is null);

-- ───────────── 3. ownership on every record (RACI) ─────────────
-- owner_id = assignee (one executor). accountable = final owner. reviewer = checks the output.
alter table public.os_records add column if not exists accountable_id uuid references public.os_members(id) on delete set null;
alter table public.os_records add column if not exists reviewer_id    uuid references public.os_members(id) on delete set null;
alter table public.os_records add column if not exists estimate_hours numeric(6,1);
do $$ begin
  alter table public.os_records add constraint os_records_estimate_check check (estimate_hours is null or estimate_hours between 0 and 2000);
exception when duplicate_object then null; end $$;
create index if not exists os_records_reviewer on public.os_records(reviewer_id);
create index if not exists os_records_accountable on public.os_records(accountable_id);

-- contributors and informed people
create table if not exists public.os_record_people (
  record_id  uuid not null references public.os_records(id) on delete cascade,
  member_id  uuid not null references public.os_members(id) on delete cascade,
  role       text not null check (role in ('contributor', 'informed')),
  created_at timestamptz not null default now(),
  primary key (record_id, member_id, role)
);
create index if not exists os_record_people_member on public.os_record_people(member_id);

-- activity + notifications now cover reviewer, accountable, due date, priority and review hand-off
create or replace function public.os_records_after() returns trigger language plpgsql security definer set search_path = public as $$
declare ks text[]; nb text; ob text; me uuid := os_me();
begin
  if tg_op = 'INSERT' then
    perform os_log(new.id, 'create', jsonb_build_object('code', new.code));
  else
    if new.status_id is distinct from old.status_id then
      perform os_log(new.id, 'status', jsonb_build_object('from', (select name from os_statuses where id = old.status_id), 'to', (select name from os_statuses where id = new.status_id),
        'approval', coalesce((select needs_approval from os_statuses where id = new.status_id), false)));
    end if;
    if new.owner_id is distinct from old.owner_id then
      perform os_log(new.id, 'owner', jsonb_build_object('from', (select name from os_members where id = old.owner_id), 'to', (select name from os_members where id = new.owner_id)));
    end if;
    if new.reviewer_id is distinct from old.reviewer_id then
      perform os_log(new.id, 'reviewer', jsonb_build_object('from', (select name from os_members where id = old.reviewer_id), 'to', (select name from os_members where id = new.reviewer_id)));
    end if;
    if new.accountable_id is distinct from old.accountable_id then
      perform os_log(new.id, 'accountable', jsonb_build_object('from', (select name from os_members where id = old.accountable_id), 'to', (select name from os_members where id = new.accountable_id)));
    end if;
    if new.category_id is distinct from old.category_id then
      perform os_log(new.id, 'move', jsonb_build_object('from', (select name from os_categories where id = old.category_id), 'to', (select name from os_categories where id = new.category_id)));
    end if;
    if new.archived_at is distinct from old.archived_at then
      perform os_log(new.id, case when new.archived_at is null then 'restore' else 'archive' end, '{}'::jsonb);
    end if;
    select array_agg(k) into ks from (
      select key k from jsonb_each(new.data) n where n.value is distinct from (old.data -> n.key)
      union select key from jsonb_each(old.data) o where not new.data ? o.key) d;
    if ks is not null or new.title is distinct from old.title or new.title_en is distinct from old.title_en or new.title_zh is distinct from old.title_zh
       or new.priority is distinct from old.priority or new.due_at is distinct from old.due_at or new.start_at is distinct from old.start_at or new.tags is distinct from old.tags
       or new.estimate_hours is distinct from old.estimate_hours then
      perform os_log(new.id, 'update', jsonb_build_object('fields', coalesce(to_jsonb(ks), '[]'::jsonb)));
    end if;
    -- plan change: tell the people doing and checking the work
    if new.due_at is distinct from old.due_at or new.priority is distinct from old.priority then
      insert into os_notifications (member_id, kind, record_id, title, body)
      select m, 'changed', new.id, new.title,
        case when new.due_at is distinct from old.due_at then 'تغيّر موعد التسليم إلى ' || coalesce(to_char(new.due_at, 'YYYY-MM-DD'), 'بدون موعد') else 'تغيّرت الأولوية' end
      from (select new.owner_id m union select new.reviewer_id union select member_id from os_record_people where record_id = new.id and role = 'informed') x
      where m is not null and m is distinct from me;
    end if;
    -- hand-off to review
    select base into nb from os_statuses where id = new.status_id;
    select base into ob from os_statuses where id = old.status_id;
    if nb = 'in_review' and ob is distinct from 'in_review' then
      insert into os_notifications (member_id, kind, record_id, title, body)
      select m, 'review', new.id, new.title, 'عمل بانتظار مراجعتك: ' || new.code
      from (select coalesce(new.reviewer_id, new.accountable_id) m) x where m is not null and m is distinct from me;
    elsif nb = 'revision' and ob is distinct from 'revision' and new.owner_id is not null and new.owner_id is distinct from me then
      insert into os_notifications (member_id, kind, record_id, title, body) values (new.owner_id, 'revision', new.id, new.title, 'مطلوب تعديل على ' || new.code);
    end if;
  end if;
  if new.owner_id is not null and (tg_op = 'INSERT' or new.owner_id is distinct from old.owner_id) and new.owner_id is distinct from me then
    insert into os_notifications (member_id, kind, record_id, title, body)
    values (new.owner_id, 'assigned', new.id, new.title, 'تم تعيينك مسؤولًا عن ' || new.code);
  end if;
  if new.reviewer_id is not null and (tg_op = 'INSERT' or new.reviewer_id is distinct from old.reviewer_id) and new.reviewer_id is distinct from me then
    insert into os_notifications (member_id, kind, record_id, title, body)
    values (new.reviewer_id, 'assigned', new.id, new.title, 'تم تعيينك مراجعًا لـ ' || new.code);
  end if;
  return new;
end $$;

-- one system, not two: fold the task fields from 006 («المراجع», «المشاركون») into the columns above,
-- then retire those field definitions (values stay in data, nothing is deleted)
update public.os_records r set reviewer_id = m.id
  from public.os_members m
  where r.type_key = 'task' and r.reviewer_id is null
    and m.id::text = coalesce(case jsonb_typeof(r.data->'reviewer') when 'string' then r.data->>'reviewer' when 'array' then r.data->'reviewer'->>0 end, '');
insert into public.os_record_people (record_id, member_id, role)
  select r.id, m.id, 'contributor'
  from public.os_records r
  cross join lateral jsonb_array_elements_text(case when jsonb_typeof(r.data->'participants') = 'array' then r.data->'participants' else '[]'::jsonb end) p(v)
  join public.os_members m on m.id::text = p.v
  where r.type_key = 'task' and m.id is distinct from r.owner_id
  on conflict do nothing;
update public.os_fields set archived_at = now() where type_key = 'task' and key in ('reviewer', 'participants') and archived_at is null;

-- ───────────── 4. department operating plan (charter) ─────────────
alter table public.os_departments add column if not exists charter jsonb not null default '{}'::jsonb;

-- department managers edit their plan and presentation, not structure or access
create or replace function public.os_departments_guard() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not os_can('manage_settings') and (
       new.access is distinct from old.access or new.lead_id is distinct from old.lead_id
       or new.archived_at is distinct from old.archived_at or new.sort is distinct from old.sort) then
    raise exception 'تعديل هيكل القسم وصلاحياته يتطلب صلاحية الإعدادات' using errcode = '42501';
  end if;
  return new;
end $$;
drop trigger if exists os_departments_guard on public.os_departments;
create trigger os_departments_guard before update on public.os_departments for each row execute function public.os_departments_guard();

-- ───────────── 5. individual operating profile ─────────────
-- one row per member per department (department_id null = general role)
create table if not exists public.os_member_profiles (
  id             uuid primary key default gen_random_uuid(),
  member_id      uuid not null references public.os_members(id) on delete cascade,
  department_id  uuid references public.os_departments(id) on delete cascade,
  role_title     text not null default '' check (char_length(role_title) <= 120),
  manager_id     uuid references public.os_members(id) on delete set null,
  purpose        text not null default '',
  scope          text not null default '',
  specialties    text[] not null default '{}',
  duties         text not null default '',
  tools          text not null default '',
  authority      text not null default '',
  limits         text not null default '',
  deliverables   text not null default '',
  standards      text not null default '',
  capacity_hours numeric(5,1) not null default 40 check (capacity_hours between 0 and 100),
  updated_by     uuid references public.os_members(id) on delete set null,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create unique index if not exists os_member_profiles_one on public.os_member_profiles (member_id, coalesce(department_id, '00000000-0000-0000-0000-000000000000'::uuid));

create or replace function public.os_member_profiles_before() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'UPDATE' then new.member_id := old.member_id; new.department_id := old.department_id; new.created_at := old.created_at; end if;
  new.updated_at := now(); new.updated_by := coalesce(os_me(), new.updated_by);
  return new;
end $$;
drop trigger if exists os_member_profiles_before on public.os_member_profiles;
create trigger os_member_profiles_before before insert or update on public.os_member_profiles for each row execute function public.os_member_profiles_before();

create or replace function public.os_member_profiles_log() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into os_activity (record_id, record_title, type_key, department_id, actor_id, action, detail)
  values (null, coalesce((select name from os_members where id = new.member_id), ''), null, new.department_id, os_me(), 'profile', jsonb_build_object('member', new.member_id));
  return new;
end $$;
drop trigger if exists os_member_profiles_log on public.os_member_profiles;
create trigger os_member_profiles_log after insert or update on public.os_member_profiles for each row execute function public.os_member_profiles_log();

-- ───────────── 6. security ─────────────
alter table public.os_record_people   enable row level security;
alter table public.os_member_profiles enable row level security;

drop policy if exists "os_record_people read" on public.os_record_people;
drop policy if exists "os_record_people insert" on public.os_record_people;
drop policy if exists "os_record_people delete" on public.os_record_people;
create policy "os_record_people read" on public.os_record_people for select to authenticated using (os_record_visible(record_id));
create policy "os_record_people insert" on public.os_record_people for insert to authenticated with check (
  os_record_visible(record_id) and (os_can('edit') or exists (select 1 from os_records r where r.id = record_id and (r.owner_id = os_me() or r.created_by = os_me() or r.accountable_id = os_me()))));
create policy "os_record_people delete" on public.os_record_people for delete to authenticated using (
  os_record_visible(record_id) and (os_can('edit') or member_id = os_me() or exists (select 1 from os_records r where r.id = record_id and (r.owner_id = os_me() or r.created_by = os_me() or r.accountable_id = os_me()))));

drop policy if exists "os_member_profiles read" on public.os_member_profiles;
drop policy if exists "os_member_profiles insert" on public.os_member_profiles;
drop policy if exists "os_member_profiles update" on public.os_member_profiles;
drop policy if exists "os_member_profiles delete" on public.os_member_profiles;
create policy "os_member_profiles read" on public.os_member_profiles for select to authenticated using (os_is_member());
create policy "os_member_profiles insert" on public.os_member_profiles for insert to authenticated with check (os_can('manage_team') or (department_id is not null and os_dept_manager(department_id)));
create policy "os_member_profiles update" on public.os_member_profiles for update to authenticated using (os_can('manage_team') or (department_id is not null and os_dept_manager(department_id)));
create policy "os_member_profiles delete" on public.os_member_profiles for delete to authenticated using (os_can('manage_team') or (department_id is not null and os_dept_manager(department_id)));

revoke all on public.os_record_people, public.os_member_profiles from anon;
grant select, insert, delete on public.os_record_people to authenticated;
grant select, insert, update, delete on public.os_member_profiles to authenticated;

notify pgrst, 'reload schema';
