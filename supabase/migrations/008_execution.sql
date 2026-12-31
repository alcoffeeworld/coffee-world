-- Coffee OS · 008 · execution layer (Phase 2)
-- time plans (year → day), the full task work card, an SOP library with pinned versions,
-- and recurring responsibilities that generate their tasks exactly once per occurrence.
-- Safe to run more than once. Requires 006 and 007.
set search_path = public, extensions;

-- ───────────── 1. new record types (same engine) ─────────────
insert into public.os_types (key, name, name_plural, icon, prefix, sort, has_category, is_system) values
 ('plan', 'خطة', 'الخطط', 'calendar', 'PLN', 14, false, true),
 ('sop',  'إجراء', 'الإجراءات', 'book', 'SOP', 15, false, true)
on conflict (key) do nothing;

insert into public.os_statuses (type_key, name, color, sort, base)
select * from (values
 ('plan', 'مسودة', '#9a8f7c', 0, 'draft'), ('plan', 'نشطة', '#3f7a52', 1, 'in_progress'),
 ('plan', 'مكتملة', '#23382c', 2, 'completed'), ('plan', 'ملغاة', '#6f6f6f', 3, 'cancelled'),
 ('sop', 'مسودة', '#9a8f7c', 0, 'draft'), ('sop', 'قيد المراجعة', '#7a5fa8', 1, 'in_review'),
 ('sop', 'معتمد', '#3f7a52', 2, 'ready'), ('sop', 'ملغى', '#6f6f6f', 3, 'cancelled')
) v(type_key, name, color, sort, base)
where not exists (select 1 from public.os_statuses s where s.type_key = v.type_key);

insert into public.os_fields (type_key, key, label, kind, options, config, in_table, sensitive, sort)
select * from (values
 ('plan', 'period', 'الفترة', 'select', '["سنوية","ربعية","شهرية","أسبوعية","يومية"]'::jsonb, '{}'::jsonb, true, false, 0),
 ('plan', 'focus', 'محاور التركيز', 'longtext', '[]', '{}', false, false, 1),
 ('plan', 'outcomes', 'النتائج المتوقعة', 'longtext', '[]', '{}', false, false, 2),
 ('plan', 'retro', 'مراجعة نهاية الفترة', 'longtext', '[]', '{}', false, false, 3),
 ('sop', 'purpose', 'الغرض', 'longtext', '[]', '{}', false, false, 0),
 ('sop', 'when', 'متى يُستخدم', 'longtext', '[]', '{}', false, false, 1),
 ('sop', 'steps', 'الخطوات', 'longtext', '[]', '{}', false, false, 2),
 ('sop', 'inputs', 'المدخلات', 'longtext', '[]', '{}', false, false, 3),
 ('sop', 'outputs', 'المخرجات', 'longtext', '[]', '{}', false, false, 4),
 ('sop', 'quality', 'معايير الجودة', 'longtext', '[]', '{}', false, false, 5),
 ('sop', 'references', 'المراجع والأدوات', 'longtext', '[]', '{}', false, false, 6),
 ('task', 'why', 'لماذا هذه المهمة', 'longtext', '[]', '{}', false, false, 4),
 ('task', 'how', 'طريقة التنفيذ', 'longtext', '[]', '{}', false, false, 5),
 ('task', 'acceptance', 'معايير القبول', 'longtext', '[]', '{}', false, false, 6),
 ('responsibility', 'auto_tasks', 'توليد مهمة تلقائيًا لكل موعد', 'bool', '[]', '{}', false, false, 4),
 ('responsibility', 'weekday', 'يوم الأسبوع', 'select', '["السبت","الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة"]', '{}', false, false, 5),
 ('responsibility', 'month_day', 'يوم الشهر', 'int', '[]', '{}', false, false, 6),
 ('responsibility', 'task_hours', 'الساعات في كل مرة', 'decimal', '[]', '{}', false, false, 7)
) v(type_key, key, label, kind, options, config, in_table, sensitive, sort)
where not exists (select 1 from public.os_fields f where f.type_key = v.type_key and f.key = v.key and f.category_id is null);

-- ───────────── 2. SOP versions: immutable snapshots ─────────────
create table if not exists public.os_record_versions (
  id           uuid primary key default gen_random_uuid(),
  record_id    uuid not null references public.os_records(id) on delete cascade,
  version      int not null check (version > 0),
  title        text not null,
  data         jsonb not null default '{}'::jsonb,
  note         text not null default '',
  published_by uuid references public.os_members(id) on delete set null,
  published_at timestamptz not null default now(),
  unique (record_id, version)
);

-- publishing is the approval of a procedure: approvers, or a manager of one of its departments
create or replace function public.os_publish_version(rid uuid, note text default '') returns public.os_record_versions
language plpgsql security definer set search_path = public as $$
declare r os_records; v int; row os_record_versions; ok boolean;
begin
  select * into r from os_records where id = rid;
  if r.id is null or not os_record_visible(rid) then raise exception 'السجل غير موجود' using errcode = 'P0002'; end if;
  if r.type_key <> 'sop' then raise exception 'الإصدارات متاحة للإجراءات فقط' using errcode = '22023'; end if;
  ok := os_can('approve') or exists (select 1 from os_record_departments rd where rd.record_id = rid and os_dept_manager(rd.department_id));
  if not ok then raise exception 'اعتماد الإجراء لمدير القسم أو لمن يملك صلاحية الاعتماد' using errcode = '42501'; end if;
  select coalesce(max(version), 0) + 1 into v from os_record_versions where record_id = rid;
  insert into os_record_versions (record_id, version, title, data, note, published_by)
    values (rid, v, r.title, r.data, coalesce(note, ''), os_me()) returning * into row;
  update os_records set status_id = coalesce((select id from os_statuses where type_key = 'sop' and base = 'ready' and archived_at is null order by sort limit 1), status_id)
    where id = rid;
  perform os_log(rid, 'publish', jsonb_build_object('version', v, 'note', coalesce(note, '')));
  return row;
end $$;

-- ───────────── 3. links: pinned procedure versions, no plan loops ─────────────
alter table public.os_links add column if not exists version int;
create or replace function public.os_links_ops() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.kind = 'guided_by' then
    if (select type_key from os_records where id = new.to_id) is distinct from 'sop' then
      raise exception 'الإرشاد يكون بإجراء من مكتبة الإجراءات' using errcode = '23514';
    end if;
    if new.version is null then
      select max(version) into new.version from os_record_versions where record_id = new.to_id;
      if new.version is null then raise exception 'هذا الإجراء لم يُعتمد بعد. اعتمد إصدارًا منه أولًا' using errcode = '23514'; end if;
    elsif not exists (select 1 from os_record_versions where record_id = new.to_id and version = new.version) then
      raise exception 'رقم الإصدار غير موجود' using errcode = '23514';
    end if;
  else
    new.version := null;
  end if;
  if new.kind = 'part_of' and exists (
    with recursive chain as (select to_id from os_links where from_id = new.to_id and kind = 'part_of'
                             union select l.to_id from os_links l join chain c on l.from_id = c.to_id and l.kind = 'part_of')
    select 1 from chain where to_id = new.from_id) then
    raise exception 'هذا الربط يصنع حلقة مغلقة' using errcode = '23514';
  end if;
  return new;
end $$;
drop trigger if exists os_links_ops on public.os_links;
create trigger os_links_ops before insert on public.os_links for each row execute function public.os_links_ops();
-- links are never edited in place: a newer version means unlink + link again (keeps history in the log)
revoke update on public.os_links from authenticated;

-- ───────────── 4. recurring responsibilities ─────────────
create table if not exists public.os_recurrence_runs (
  responsibility_id uuid not null references public.os_records(id) on delete cascade,
  occurs_on         date not null,
  task_id           uuid references public.os_records(id) on delete set null,
  created_at        timestamptz not null default now(),
  primary key (responsibility_id, occurs_on)
);

-- next occurrence of a responsibility on or after day d (null = not a scheduled responsibility)
create or replace function public.os_next_occurrence(r public.os_records, d date) returns date
language plpgsql stable set search_path = public as $$
declare f text := r.data->>'frequency'; dow int; md int; c date;
begin
  if f = 'يومية' then return d; end if;
  if f = 'أسبوعية' then
    dow := array_position(array['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'], r.data->>'weekday') - 1;
    if dow is null then dow := extract(dow from coalesce(r.start_at, r.created_at))::int; end if;
    return d + ((dow - extract(dow from d)::int + 7) % 7);
  end if;
  if f = 'شهرية' then
    md := case when (r.data->>'month_day') ~ '^\d{1,2}$' then (r.data->>'month_day')::int else extract(day from coalesce(r.start_at, r.created_at))::int end;
    md := greatest(1, least(md, 31));
    c := date_trunc('month', d)::date;
    c := least(c + (md - 1), (c + interval '1 month - 1 day')::date);
    if c < d then
      c := (date_trunc('month', d) + interval '1 month')::date;
      c := least(c + (md - 1), (c + interval '1 month - 1 day')::date);
    end if;
    return c;
  end if;
  return null;
end $$;

-- creates the task for each occurrence due today (daily) or within the coming week (weekly/monthly).
-- idempotent: the (responsibility, day) key is claimed first, so re-runs and parallel calls never duplicate.
create or replace function public.os_generate_recurring(p_today date default current_date) returns int
language plpgsql security definer set search_path = public as $$
declare r os_records; d date; claimed date; t uuid; n int := 0; ready uuid;
begin
  if os_me() is null then return 0; end if;
  perform set_config('os.system', '1', true);
  if p_today not between current_date - 1 and current_date + 1 then p_today := current_date; end if;
  select id into ready from os_statuses where type_key = 'task' and base = 'ready' and archived_at is null order by sort limit 1;
  for r in
    select x.* from os_records x join os_statuses s on s.id = x.status_id
    where x.type_key = 'responsibility' and x.archived_at is null and s.base = 'in_progress'
      and x.data->>'auto_tasks' = 'true' and x.data->>'frequency' in ('يومية', 'أسبوعية', 'شهرية')
  loop
    d := os_next_occurrence(r, p_today);
    continue when d is null or d > p_today + case when r.data->>'frequency' = 'يومية' then 0 else 6 end;
    continue when r.start_at is not null and d < r.start_at::date;
    continue when r.due_at is not null and d > r.due_at::date;
    claimed := null;
    insert into os_recurrence_runs (responsibility_id, occurs_on) values (r.id, d)
      on conflict do nothing returning occurs_on into claimed;
    continue when claimed is null;
    insert into os_records (type_key, title, status_id, owner_id, accountable_id, reviewer_id, priority, due_at, estimate_hours, data)
    values ('task', left(r.title || ' · ' || to_char(d, 'YYYY-MM-DD'), 300), ready, r.owner_id, r.accountable_id, r.reviewer_id, r.priority,
            (d::timestamp + interval '12 hours') at time zone 'UTC',
            case when (r.data->>'task_hours') ~ '^\d+(\.\d+)?$' then least((r.data->>'task_hours')::numeric, 2000) end,
            jsonb_strip_nulls(jsonb_build_object('why', 'مسؤولية متكررة: ' || r.title, 'deliverables', r.data->>'deliverables', 'acceptance', r.data->>'standards')))
    returning id into t;
    insert into os_record_departments (record_id, department_id) select t, department_id from os_record_departments where record_id = r.id;
    insert into os_links (from_id, to_id, kind) values (t, r.id, 'for_duty');
    insert into os_links (from_id, to_id, kind, version) select t, to_id, kind, version from os_links where from_id = r.id and kind in ('in_stream', 'serves', 'guided_by');
    update os_recurrence_runs set task_id = t where responsibility_id = r.id and occurs_on = d;
    n := n + 1;
  end loop;
  return n;
end $$;

-- ───────────── 5. security ─────────────
alter table public.os_record_versions enable row level security;
alter table public.os_recurrence_runs enable row level security;
drop policy if exists "os_record_versions read" on public.os_record_versions;
create policy "os_record_versions read" on public.os_record_versions for select to authenticated using (os_record_visible(record_id));
drop policy if exists "os_recurrence_runs read" on public.os_recurrence_runs;
create policy "os_recurrence_runs read" on public.os_recurrence_runs for select to authenticated using (os_record_visible(responsibility_id));
-- read only from the API: versions and runs are written only by the functions above
revoke all on public.os_record_versions, public.os_recurrence_runs from anon, authenticated;
grant select on public.os_record_versions, public.os_recurrence_runs to authenticated;
revoke all on function public.os_publish_version(uuid, text) from public, anon;
revoke all on function public.os_generate_recurring(date) from public, anon;
revoke all on function public.os_next_occurrence(public.os_records, date) from public, anon;
grant execute on function public.os_publish_version(uuid, text) to authenticated;
grant execute on function public.os_generate_recurring(date) to authenticated;

notify pgrst, 'reload schema';
