-- Coffee OS · 030 · Deleting a department together with everything that belongs only to it
-- For starting a department again from nothing. Owner only, and the department's exact name must be given.
--   · removed: records that belong to this department alone (with their tasks, comments, links, history),
--     its categories and their fields, its platform accounts and competitors, file links, content ideas
--   · kept: records shared with other departments (they only lose this department), members' accounts
--     (they only leave the department), and every other department's data
--   · one entry goes to the activity log with what was removed
-- Run once in the SQL editor after 029 (safe to run again).

-- the preview now also counts the department's content ideas
create or replace function public.os_department_delete_preview(p_dept uuid) returns jsonb language plpgsql stable security definer set search_path = public as $$
declare d os_departments; id_txt text := p_dept::text; ideas int := 0;
begin
  if os_role() is distinct from 'owner' then raise exception 'حذف الأقسام لمالك النظام فقط' using errcode = '42501'; end if;
  select * into d from os_departments where id = p_dept;
  if d.id is null then raise exception 'القسم غير موجود' using errcode = '22023'; end if;
  if to_regclass('public.ideas') is not null then
    execute 'select count(*) from public.ideas where department_id = $1' into ideas using p_dept;
  end if;
  return jsonb_build_object(
    'records_only',   (select count(*) from os_record_departments rd where rd.department_id = p_dept
                         and not exists (select 1 from os_record_departments o where o.record_id = rd.record_id and o.department_id <> p_dept)),
    'records_shared', (select count(*) from os_record_departments rd where rd.department_id = p_dept
                         and exists (select 1 from os_record_departments o where o.record_id = rd.record_id and o.department_id <> p_dept)),
    'categories',     (select count(*) from os_categories where department_id = p_dept),
    'members',        (select count(*) from os_department_members where department_id = p_dept),
    'social',         (select count(*) from os_social_accounts where department_id = p_dept) + (select count(*) from os_social_watch where department_id = p_dept),
    'files',          (select count(*) from os_file_links where department_id = p_dept),
    'mentions',       (select count(*) from os_records where data::text like '%' || id_txt || '%'),
    'ideas',          ideas);
end $$;

create or replace function public.os_department_purge(p_dept uuid, p_name text) returns jsonb language plpgsql security definer set search_path = public as $$
declare d os_departments; p jsonb; gone int := 0; ideas int := 0; rid uuid;
begin
  if os_role() is distinct from 'owner' then raise exception 'حذف الأقسام لمالك النظام فقط' using errcode = '42501'; end if;
  select * into d from os_departments where id = p_dept;
  if d.id is null then raise exception 'القسم غير موجود' using errcode = '22023'; end if;
  if btrim(coalesce(p_name, '')) <> btrim(d.name) then raise exception 'اكتب اسم القسم كما هو للتأكيد' using errcode = '22023'; end if;
  p := os_department_delete_preview(p_dept);

  -- records that live only in this department (their tasks, comments, links and history follow by cascade)
  -- one at a time: the records' own delete triggers update related rows
  for rid in select rd.record_id from os_record_departments rd where rd.department_id = p_dept
      and not exists (select 1 from os_record_departments o where o.record_id = rd.record_id and o.department_id <> p_dept) loop
    delete from os_records where id = rid;
    if found then gone := gone + 1; end if;
  end loop;

  delete from os_social_accounts where department_id = p_dept;
  delete from os_social_watch where department_id = p_dept;
  delete from os_file_links where department_id = p_dept;
  if to_regclass('public.ideas') is not null then
    execute 'delete from public.ideas where department_id = $1' using p_dept;
    get diagnostics ideas = row_count;
  end if;

  -- categories: another department's category under one of ours becomes top-level, then ours go
  update os_categories set parent_id = null
    where department_id <> p_dept and parent_id in (select id from os_categories where department_id = p_dept);
  update os_categories set parent_id = null where department_id = p_dept;
  delete from os_categories where department_id = p_dept;

  insert into os_activity (actor_id, action, department_id, detail)
    values (os_me(), 'purge_department', null, jsonb_build_object('department', d.name, 'department_id', d.id, 'counts', p,
            'deleted_records', gone, 'deleted_ideas', ideas));
  delete from os_departments where id = p_dept;
  return p || jsonb_build_object('deleted_records', gone, 'deleted_ideas', ideas);
end $$;

revoke all on function public.os_department_delete_preview(uuid), public.os_department_purge(uuid, text) from public, anon;
grant execute on function public.os_department_delete_preview(uuid), public.os_department_purge(uuid, text) to authenticated;

notify pgrst, 'reload schema';
