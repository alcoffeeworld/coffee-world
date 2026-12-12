-- Coffee OS · 010 · results (Phase 4)
-- completion time and revision count kept by the database, event notifications (done, unblocked, blocked),
-- daily due-date reminders without duplicates, and summaries / performance computed from the records themselves.
-- Safe to run more than once. Requires 006–009.

-- ───────────── 1. facts the database keeps (users cannot set them) ─────────────
alter table public.os_records add column if not exists completed_at timestamptz;
alter table public.os_records add column if not exists revisions int not null default 0;
create index if not exists os_records_completed on public.os_records(completed_at) where completed_at is not null;

create or replace function public.os_records_results() returns trigger language plpgsql set search_path = public as $$
declare nb text; ob text;
begin
  select base into nb from os_statuses where id = new.status_id;
  if tg_op = 'INSERT' then
    new.completed_at := case when nb = 'completed' then now() end;
    new.revisions := 0;
    return new;
  end if;
  select base into ob from os_statuses where id = old.status_id;
  new.completed_at := case when nb = 'completed' then case when ob = 'completed' then old.completed_at else now() end end;
  new.revisions := old.revisions + case when nb = 'revision' and ob is distinct from 'revision' then 1 else 0 end;
  return new;
end $$;
drop trigger if exists os_records_results on public.os_records;
create trigger os_records_results before insert or update on public.os_records for each row execute function public.os_records_results();

-- backfill once, from the activity log (the last move into a completed status), else the last update
do $$
begin
  if not exists (select 1 from os_records where completed_at is not null) then
    alter table os_records disable trigger user;
    update os_records r set completed_at = coalesce(
        (select max(a.created_at) from os_activity a where a.record_id = r.id and a.action = 'status' and a.detail->>'to' = s.name), r.updated_at)
      from os_statuses s where s.id = r.status_id and s.base = 'completed';
    update os_records r set revisions = x.n
      from (select a.record_id, count(*)::int n from os_activity a join os_records rr on rr.id = a.record_id
            where a.action = 'status' and exists (select 1 from os_statuses s where s.type_key = rr.type_key and s.base = 'revision' and s.name = a.detail->>'to')
            group by a.record_id) x
      where x.record_id = r.id;
    alter table os_records enable trigger user;
  end if;
end $$;

-- ───────────── 2. event notifications ─────────────
create or replace function public.os_records_events() returns trigger language plpgsql security definer set search_path = public as $$
declare nb text; ob text; me uuid := os_me(); x record;
begin
  select base into nb from os_statuses where id = new.status_id;
  select base into ob from os_statuses where id = old.status_id;
  if nb is not distinct from ob then return null; end if;
  if nb = 'completed' then
    -- the person who asked for it and the person accountable hear that it is done
    insert into os_notifications (member_id, kind, record_id, title, body)
      select distinct m, 'done', new.id, new.title, 'اكتمل: ' || new.code
      from (select new.created_by m union select new.accountable_id) p
      where m is not null and m is distinct from me and m is distinct from new.owner_id;
    -- work that was waiting only on this can start
    for x in
      select r.id, r.title, r.code, r.owner_id from os_links l join os_records r on r.id = l.from_id
      where l.to_id = new.id and l.kind = 'depends_on' and r.archived_at is null and r.owner_id is not null and r.owner_id is distinct from me
        and not exists (select 1 from os_statuses s where s.id = r.status_id and s.base in ('completed', 'cancelled'))
        and not exists (select 1 from os_links l2 join os_records d on d.id = l2.to_id join os_statuses ds on ds.id = d.status_id
                        where l2.from_id = r.id and l2.kind = 'depends_on' and d.id <> new.id and ds.base not in ('completed', 'cancelled'))
    loop
      insert into os_notifications (member_id, kind, record_id, title, body) values (x.owner_id, 'unblocked', x.id, x.title, 'يمكنك البدء الآن: اكتمل ' || new.code);
    end loop;
  elsif nb = 'blocked' then
    -- a raised blocker reaches the accountable person and the department managers
    insert into os_notifications (member_id, kind, record_id, title, body)
      select distinct m, 'blocked', new.id, new.title, 'توقف العمل على ' || new.code || coalesce(': ' || nullif(left(new.data->>'_reason', 140), ''), '')
      from (select new.accountable_id m
            union select dm from os_record_departments rd, lateral os_dept_managers(rd.department_id) dm where rd.record_id = new.id) p
      where m is not null and m is distinct from me and m is distinct from new.owner_id;
  end if;
  return null;
end $$;
drop trigger if exists os_records_events on public.os_records;
create trigger os_records_events after update of status_id on public.os_records for each row execute function public.os_records_events();

-- ───────────── 3. due-date reminders: once per record, person, kind and due date ─────────────
create table if not exists public.os_reminder_runs (
  record_id uuid not null references public.os_records(id) on delete cascade,
  member_id uuid not null references public.os_members(id) on delete cascade,
  kind      text not null,
  due_on    date not null,
  created_at timestamptz not null default now(),
  primary key (record_id, member_id, kind, due_on)
);
create or replace function public.os_send_reminders(p_today date default current_date) returns int
language plpgsql security definer set search_path = public as $$
declare r record; n int := 0; ok boolean;
begin
  if os_me() is null then return 0; end if;
  if p_today not between current_date - 1 and current_date + 1 then p_today := current_date; end if;
  for r in
    select x.id, x.title, x.code, x.owner_id, x.due_at::date due_on,
           case when x.due_at::date = p_today + 1 then 'due_soon' else 'overdue' end kind
    from os_records x join os_statuses s on s.id = x.status_id
    where x.type_key in ('task', 'request', 'sourcing') and x.archived_at is null and x.owner_id is not null and x.due_at is not null
      and s.base not in ('draft', 'completed', 'cancelled')
      and (x.due_at::date = p_today + 1 or x.due_at::date < p_today)
  loop
    ok := false;
    insert into os_reminder_runs (record_id, member_id, kind, due_on) values (r.id, r.owner_id, r.kind, r.due_on)
      on conflict do nothing returning true into ok;
    continue when ok is not true;
    insert into os_notifications (member_id, kind, record_id, title, body)
      values (r.owner_id, r.kind, r.id, r.title, case when r.kind = 'due_soon' then 'موعد التسليم غدًا: ' else 'تجاوز موعده: ' end || r.code);
    n := n + 1;
  end loop;
  return n;
end $$;

-- ───────────── 4. summaries and performance, computed from the records the caller can see ─────────────
-- security invoker: row-level security applies, so every number matches the records on screen
create or replace function public.os_summary(p_from date, p_to date, p_dept uuid default null) returns jsonb
language sql stable security invoker set search_path = public as $$
  with w as (
    select r.*, s.base from os_records r join os_statuses s on s.id = r.status_id
    where r.type_key in ('task', 'request', 'sourcing') and r.archived_at is null
      and (p_dept is null or exists (select 1 from os_record_departments rd where rd.record_id = r.id and rd.department_id = p_dept))
  ), lo as (select p_from::timestamptz a, (p_to + 1)::timestamptz b),
  done as (select w.* from w, lo where w.completed_at >= lo.a and w.completed_at < lo.b and w.base = 'completed'),
  opn as (select * from w where base not in ('completed', 'cancelled', 'draft')),
  esc as (select a.* from os_activity a, lo where a.action = 'escalate' and a.created_at >= lo.a and a.created_at < lo.b
          and (p_dept is null or exists (select 1 from os_record_departments rd where rd.record_id = a.record_id and rd.department_id = p_dept))),
  mem as (
    select m, count(*) filter (where k = 'd') completed,
              count(*) filter (where k = 'd' and due_at is not null) with_due,
              count(*) filter (where k = 'd' and due_at is not null and completed_at <= due_at) on_time,
              round(avg(extract(epoch from completed_at - created_at) / 86400) filter (where k = 'd'), 1) avg_days,
              coalesce(sum(revisions) filter (where k = 'd'), 0) revisions,
              count(*) filter (where k = 'o') open,
              count(*) filter (where k = 'o' and due_at < now()) overdue,
              coalesce(sum(estimate_hours) filter (where k = 'd'), 0) hours_done
    from (select owner_id m, 'd' k, due_at, completed_at, created_at, revisions, estimate_hours from done
          union all select owner_id, 'o', due_at, null, created_at, 0, null from opn) z
    where m is not null group by m)
  select jsonb_build_object(
    'from', p_from, 'to', p_to, 'department', p_dept,
    'created', (select count(*) from w, lo where w.created_at >= lo.a and w.created_at < lo.b),
    'completed', (select count(*) from done),
    'completed_with_due', (select count(*) from done where due_at is not null),
    'on_time', (select count(*) from done where due_at is not null and completed_at <= due_at),
    'avg_days', (select round(avg(extract(epoch from completed_at - created_at) / 86400), 1) from done),
    'revisions', (select coalesce(sum(revisions), 0) from done),
    'open', (select count(*) from opn),
    'overdue', (select count(*) from opn where due_at < now()),
    'blocked', (select count(*) from opn where base = 'blocked'),
    'waiting', (select count(*) from opn where base = 'waiting'),
    'in_review', (select count(*) from opn where base = 'in_review'),
    'requests_in', (select count(*) from w, lo where p_dept is not null and type_key = 'request' and created_at >= lo.a and created_at < lo.b
                     and coalesce(case jsonb_typeof(data->'to_department') when 'array' then data->'to_department'->>0 else data->>'to_department' end, '') = p_dept::text),
    'requests_out', (select count(*) from w, lo where p_dept is not null and type_key = 'request' and created_at >= lo.a and created_at < lo.b
                     and coalesce(case jsonb_typeof(data->'from_department') when 'array' then data->'from_department'->>0 else data->>'from_department' end, '') = p_dept::text),
    'escalations', (select count(*) from esc),
    'completed_ids', coalesce((select jsonb_agg(id order by completed_at desc) from done), '[]'::jsonb),
    'by_member', coalesce((select jsonb_agg(jsonb_build_object('member_id', m, 'completed', completed, 'with_due', with_due, 'on_time', on_time, 'avg_days', avg_days,
                       'revisions', revisions, 'open', open, 'overdue', overdue, 'hours_done', hours_done) order by completed desc, open desc) from mem), '[]'::jsonb))
$$;

-- ───────────── 5. security ─────────────
alter table public.os_reminder_runs enable row level security;
drop policy if exists "os_reminder_runs read" on public.os_reminder_runs;
create policy "os_reminder_runs read" on public.os_reminder_runs for select to authenticated using (member_id = os_me());
revoke all on public.os_reminder_runs from anon, authenticated;
grant select on public.os_reminder_runs to authenticated;
revoke all on function public.os_send_reminders(date) from public, anon;
revoke all on function public.os_summary(date, date, uuid) from public, anon;
grant execute on function public.os_send_reminders(date) to authenticated;
grant execute on function public.os_summary(date, date, uuid) to authenticated;

notify pgrst, 'reload schema';
