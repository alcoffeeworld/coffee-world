-- Coffee OS · 029 · Choosing the content plan's department (صاحب خطة المحتوى)
-- So departments can be deleted and created again without changing how work runs:
--   · people with settings access choose which department owns the content plan (it sees every
--     department's calendar); only one department holds it at a time, and nobody else can set it
--   · deleting a department moves its content ideas with its other contents; if it owned the
--     content plan, the department its contents move to takes that over
--   · deleting it with nowhere to move to keeps its ideas: they wait in the content plan's bank
-- Run once in the SQL editor after 028 (safe to run again).

-- ───────────── 1. only settings people set the content flag, and only one department holds it ─────────────
create or replace function public.os_departments_content_guard() returns trigger language plpgsql security definer set search_path = public as $$
declare was boolean := tg_op = 'UPDATE' and 'content' = any(coalesce(old.modules, '{}'));
        now_ boolean := 'content' = any(coalesce(new.modules, '{}'));
begin
  if was is distinct from now_ and auth.uid() is not null and not os_can('manage_settings') then
    raise exception 'تحديد صاحب خطة المحتوى لأصحاب صلاحية الإعدادات فقط' using errcode = '42501';
  end if;
  return new;
end $$;
drop trigger if exists os_departments_content_guard on public.os_departments;
create trigger os_departments_content_guard before insert or update on public.os_departments
  for each row execute function public.os_departments_content_guard();

create or replace function public.os_departments_content_one() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if 'content' = any(coalesce(new.modules, '{}')) and (tg_op = 'INSERT' or not ('content' = any(coalesce(old.modules, '{}')))) then
    update os_departments set modules = array_remove(modules, 'content') where id <> new.id and 'content' = any(modules);
  end if;
  return null;
end $$;
drop trigger if exists os_departments_content_one on public.os_departments;
create trigger os_departments_content_one after insert or update of modules on public.os_departments
  for each row execute function public.os_departments_content_one();

-- ───────────── 2. deleting a department: ideas move too, and the content plan passes on ─────────────
create or replace function public.os_department_delete(p_dept uuid, p_move_to uuid default null) returns jsonb language plpgsql security definer set search_path = public as $$
declare d os_departments; p jsonb; need boolean; id_txt text := p_dept::text; moved int := 0;
begin
  if os_role() is distinct from 'owner' then raise exception 'حذف الأقسام لمالك النظام فقط' using errcode = '42501'; end if;
  select * into d from os_departments where id = p_dept;
  if d.id is null then raise exception 'القسم غير موجود' using errcode = '22023'; end if;
  p := os_department_delete_preview(p_dept);
  need := (p->>'records_only')::int + (p->>'categories')::int + (p->>'social')::int + (p->>'files')::int + (p->>'mentions')::int > 0;
  if p_move_to = p_dept then p_move_to := null; end if;
  if need and (p_move_to is null or not exists (select 1 from os_departments where id = p_move_to and archived_at is null)) then
    raise exception 'اختر قسمًا تُنقل إليه محتويات القسم قبل حذفه' using errcode = '22023';
  end if;
  if p_move_to is not null and not exists (select 1 from os_departments where id = p_move_to and archived_at is null) then p_move_to := null; end if;

  if p_move_to is not null then
    insert into os_record_departments (record_id, department_id)
      select rd.record_id, p_move_to from os_record_departments rd
      where rd.department_id = p_dept and not exists (select 1 from os_record_departments o where o.record_id = rd.record_id and o.department_id <> p_dept)
      on conflict do nothing;
    get diagnostics moved = row_count;
    update os_categories set department_id = p_move_to where department_id = p_dept and parent_id is null;
    update os_categories set department_id = p_move_to where department_id = p_dept;
    update os_records set data = replace(data::text, id_txt, p_move_to::text)::jsonb where data::text like '%' || id_txt || '%';
    update os_file_links set department_id = p_move_to where department_id = p_dept;
    update os_social_watch w set department_id = p_move_to where w.department_id = p_dept
      and not exists (select 1 from os_social_watch x where x.department_id = p_move_to and x.company_id = w.company_id);
    update os_social_accounts a set department_id = p_move_to where a.department_id = p_dept
      and (a.watch_id is null or exists (select 1 from os_social_watch w where w.id = a.watch_id and w.department_id = p_move_to));
    if to_regclass('public.ideas') is not null then
      execute 'update public.ideas set department_id = $1 where department_id = $2' using p_move_to, p_dept;
    end if;
    -- the department taking over the contents also takes over the content plan
    if 'content' = any(coalesce(d.modules, '{}')) then
      update os_departments set modules = array_append(array_remove(modules, 'content'), 'content') where id = p_move_to;
    end if;
  end if;

  insert into os_activity (actor_id, action, department_id, detail)
    values (os_me(), 'delete_department', p_move_to, jsonb_build_object('department', d.name, 'department_id', d.id, 'moved_to', p_move_to, 'counts', p));
  delete from os_departments where id = p_dept;
  return p || jsonb_build_object('moved_records', moved);
end $$;
revoke all on function public.os_department_delete(uuid, uuid) from public, anon;
grant execute on function public.os_department_delete(uuid, uuid) to authenticated;

notify pgrst, 'reload schema';
