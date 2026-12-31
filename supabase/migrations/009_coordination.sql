-- Coffee OS · 009 · coordination (Phase 3)
-- internal requests through the receiving department's manager, separation of duties on approval,
-- no direct assignment across departments, simple stage conditions, and escalation to management.
-- Safe to run more than once. Requires 006, 007 and 008.
set search_path = public, extensions;

-- ───────────── 1. stage conditions per status ─────────────
alter table public.os_statuses add column if not exists require_checklist boolean not null default false;
alter table public.os_statuses add column if not exists require_deliverable boolean not null default false;
-- sensible start: work is handed to review or closed only with its checklist done (editable in Settings → Statuses)
update public.os_statuses set require_checklist = true
  where type_key = 'task' and base in ('in_review', 'completed')
    and not exists (select 1 from public.os_statuses where require_checklist or require_deliverable);

-- ───────────── 2. helpers ─────────────
create or replace function public.os_member_depts(mid uuid) returns setof uuid language sql stable security definer set search_path = public as $$
  select department_id from os_department_members where member_id = mid
  union select id from os_departments where lead_id = mid and archived_at is null
$$;
create or replace function public.os_dept_ref(v jsonb) returns uuid language sql immutable as $$
  select case
    when jsonb_typeof(v) = 'string' and (v #>> '{}') ~* '^[0-9a-f-]{36}$' then (v #>> '{}')::uuid
    when jsonb_typeof(v) = 'array' and (v ->> 0) ~* '^[0-9a-f-]{36}$' then (v ->> 0)::uuid
  end
$$;
-- people who manage a department: its lead and members with the manager role
create or replace function public.os_dept_managers(d uuid) returns setof uuid language sql stable security definer set search_path = public as $$
  select member_id from os_department_members where department_id = d and role = 'manager'
  union select lead_id from os_departments where id = d and lead_id is not null
$$;
-- system work (recurring generation) runs with this flag so the coordination rules do not block it
create or replace function public.os_is_system() returns boolean language sql stable as $$
  select coalesce(current_setting('os.system', true), '') = '1'
$$;

-- ───────────── 3. coordination rules on records ─────────────
create or replace function public.os_records_coord() returns trigger language plpgsql security definer set search_path = public as $$
declare
  me uuid := os_me(); ob text; nb text; s os_statuses; to_d uuid; rec_depts uuid[]; checker uuid;
begin
  if auth.uid() is null or os_is_system() then return new; end if;
  to_d := case when new.type_key = 'request' then os_dept_ref(new.data->'to_department') end;

  -- assignment: one executor, chosen inside the record's departments
  if new.owner_id is not null and (tg_op = 'INSERT' or new.owner_id is distinct from old.owner_id) and new.owner_id is distinct from me then
    if to_d is not null then
      -- internal request: the receiving department's manager assigns, to someone in that department
      if not (os_dept_manager(to_d) or os_can('manage_team')) then
        raise exception 'إسناد الطلب الداخلي يتم من مدير القسم المستلم' using errcode = '42501';
      end if;
      if not exists (select 1 from os_member_depts(new.owner_id) x where x = to_d) then
        raise exception 'المسؤول عن الطلب يجب أن يكون من القسم المستلم' using errcode = '23514';
      end if;
    elsif not os_can('manage_team') then
      select array_agg(department_id) into rec_depts from os_record_departments where record_id = new.id;
      if rec_depts is not null and exists (select 1 from os_member_depts(new.owner_id))
         and not exists (select 1 from os_member_depts(new.owner_id) x where x = any(rec_depts))
         and not exists (select 1 from os_member_depts(new.owner_id) x where os_dept_manager(x)) then
        raise exception 'هذا العضو من قسم آخر. أرسل طلبًا داخليًا لقسمه بدل الإسناد المباشر' using errcode = '42501';
      end if;
    end if;
  end if;

  if new.status_id is not null and (tg_op = 'INSERT' or new.status_id is distinct from old.status_id) then
    select * into s from os_statuses where id = new.status_id;
    nb := s.base;
    ob := case when tg_op = 'UPDATE' then (select base from os_statuses where id = old.status_id) end;
    -- separation of duties: whoever did the work does not approve it when someone else checks it
    checker := coalesce(new.reviewer_id, new.accountable_id);
    if tg_op = 'UPDATE' and nb = 'completed' and ob is distinct from 'completed'
       and me = new.owner_id and checker is not null and checker <> new.owner_id then
      raise exception 'لا يمكن اعتماد عملك بنفسك. يعتمده المراجع' using errcode = '42501';
    end if;
    -- stage conditions
    if s.require_checklist and exists (select 1 from jsonb_array_elements(case when jsonb_typeof(new.data->'_checklist') = 'array' then new.data->'_checklist' else '[]'::jsonb end) c where coalesce((c->>'done')::boolean, false) = false) then
      raise exception 'أكمل قائمة التحقق قبل الانتقال إلى «%»', s.name using errcode = '23514';
    end if;
    if s.require_deliverable and tg_op = 'UPDATE'
       and not exists (select 1 from os_links where from_id = new.id and kind = 'delivers')
       and not exists (select 1 from os_file_links where record_id = new.id) then
      raise exception 'أرفق مخرجًا (سجلًا أو ملفًا) قبل الانتقال إلى «%»', s.name using errcode = '23514';
    end if;
  end if;
  return new;
end $$;
drop trigger if exists os_records_coord on public.os_records;
create trigger os_records_coord before insert or update on public.os_records for each row execute function public.os_records_coord();

-- internal requests: both departments see the request, the receiving managers are told
create or replace function public.os_requests_route() returns trigger language plpgsql security definer set search_path = public as $$
declare to_d uuid; from_d uuid; fname text;
begin
  if new.type_key <> 'request' then return null; end if;
  to_d := os_dept_ref(new.data->'to_department'); from_d := os_dept_ref(new.data->'from_department');
  if from_d is not null and exists (select 1 from os_departments where id = from_d) then
    insert into os_record_departments (record_id, department_id) values (new.id, from_d) on conflict do nothing;
  end if;
  if to_d is not null and exists (select 1 from os_departments where id = to_d)
     and (tg_op = 'INSERT' or to_d is distinct from os_dept_ref(old.data->'to_department')) then
    insert into os_record_departments (record_id, department_id) values (new.id, to_d) on conflict do nothing;
    select name into fname from os_departments where id = from_d;
    insert into os_notifications (member_id, kind, record_id, title, body)
      select m, 'request', new.id, new.title, 'طلب داخلي وارد' || coalesce(' من ' || fname, '') || ': ' || new.code
      from os_dept_managers(to_d) m where m is distinct from os_me();
  end if;
  return null;
end $$;
drop trigger if exists os_requests_route on public.os_records;
create trigger os_requests_route after insert or update of data on public.os_records for each row execute function public.os_requests_route();

-- recurring generation is system work: mark it so the rules above do not apply to it
do $$
declare src text;
begin
  select pg_get_functiondef('public.os_generate_recurring(date)'::regprocedure) into src;
  if position('os.system' in src) = 0 then
    src := replace(src, 'if os_me() is null then return 0; end if;', 'if os_me() is null then return 0; end if;
  perform set_config(''os.system'', ''1'', true);');
    execute src;
  end if;
end $$;

-- ───────────── 4. escalation to management ─────────────
create or replace function public.os_escalate(rid uuid, note text) returns int language plpgsql security definer set search_path = public as $$
declare r os_records; n int;
begin
  select * into r from os_records where id = rid;
  if r.id is null or not os_record_visible(rid) then raise exception 'السجل غير موجود' using errcode = 'P0002'; end if;
  if not (os_can('approve') or exists (select 1 from os_record_departments rd where rd.record_id = rid and os_dept_manager(rd.department_id))
          or exists (select 1 from os_member_depts(r.owner_id) x where os_dept_manager(x))) then
    raise exception 'التصعيد لمديري الأقسام' using errcode = '42501';
  end if;
  if coalesce(trim(note), '') = '' then raise exception 'اكتب سبب التصعيد' using errcode = '22023'; end if;
  insert into os_notifications (member_id, kind, record_id, title, body)
    select m.id, 'escalation', rid, r.title, left('تصعيد من ' || coalesce((select name from os_members where id = os_me()), '') || ': ' || note, 500)
    from os_members m left join os_roles ro on ro.key = m.role
    where m.active and m.id is distinct from os_me() and (m.role = 'owner' or coalesce((ro.perms->>'manage_settings')::boolean, false));
  get diagnostics n = row_count;
  insert into os_comments (record_id, body, kind, author_id) values (rid, 'تصعيد للإدارة: ' || note, 'note', os_me());
  perform os_log(rid, 'escalate', jsonb_build_object('note', note));
  return n;
end $$;

revoke all on function public.os_escalate(uuid, text) from public, anon;
grant execute on function public.os_escalate(uuid, text) to authenticated;
revoke all on function public.os_member_depts(uuid) from public, anon;
revoke all on function public.os_dept_managers(uuid) from public, anon;
grant execute on function public.os_member_depts(uuid), public.os_dept_managers(uuid) to authenticated;

notify pgrst, 'reload schema';
