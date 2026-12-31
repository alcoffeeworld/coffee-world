-- Coffee OS · 026 · Deleting a department for good (owner only)
-- Nothing the department holds is lost by accident: its records, categories, social accounts and the
-- links other records make to it move to a department the owner picks. Records that also belong to
-- another department simply lose this one. Members are only removed from it (never added elsewhere,
-- so nobody gains access to a private department). Run once in the SQL editor (safe to run again).

-- what deleting would touch
create or replace function public.os_department_delete_preview(p_dept uuid) returns jsonb language plpgsql stable security definer set search_path = public as $$
declare d os_departments; id_txt text := p_dept::text;
begin
  if os_role() is distinct from 'owner' then raise exception 'حذف الأقسام لمالك النظام فقط' using errcode = '42501'; end if;
  select * into d from os_departments where id = p_dept;
  if d.id is null then raise exception 'القسم غير موجود' using errcode = '22023'; end if;
  return jsonb_build_object(
    'records_only',   (select count(*) from os_record_departments rd where rd.department_id = p_dept
                         and not exists (select 1 from os_record_departments o where o.record_id = rd.record_id and o.department_id <> p_dept)),
    'records_shared', (select count(*) from os_record_departments rd where rd.department_id = p_dept
                         and exists (select 1 from os_record_departments o where o.record_id = rd.record_id and o.department_id <> p_dept)),
    'categories',     (select count(*) from os_categories where department_id = p_dept),
    'members',        (select count(*) from os_department_members where department_id = p_dept),
    'social',         (select count(*) from os_social_accounts where department_id = p_dept) + (select count(*) from os_social_watch where department_id = p_dept),
    'files',          (select count(*) from os_file_links where department_id = p_dept),
    'mentions',       (select count(*) from os_records where data::text like '%' || id_txt || '%'));
end $$;

-- p_move_to is required whenever something would otherwise be lost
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

  if p_move_to is not null then
    -- records that live only here move; shared ones just lose this department (below, by cascade)
    insert into os_record_departments (record_id, department_id)
      select rd.record_id, p_move_to from os_record_departments rd
      where rd.department_id = p_dept and not exists (select 1 from os_record_departments o where o.record_id = rd.record_id and o.department_id <> p_dept)
      on conflict do nothing;
    get diagnostics moved = row_count;
    -- top-level categories move (their branches follow by the existing cascade)
    update os_categories set department_id = p_move_to where department_id = p_dept and parent_id is null;
    update os_categories set department_id = p_move_to where department_id = p_dept;
    -- other records pointing at this department (request routing, department fields)
    update os_records set data = replace(data::text, id_txt, p_move_to::text)::jsonb where data::text like '%' || id_txt || '%';
    update os_file_links set department_id = p_move_to where department_id = p_dept;
    update os_social_watch w set department_id = p_move_to where w.department_id = p_dept
      and not exists (select 1 from os_social_watch x where x.department_id = p_move_to and x.company_id = w.company_id);
    update os_social_accounts a set department_id = p_move_to where a.department_id = p_dept
      and (a.watch_id is null or exists (select 1 from os_social_watch w where w.id = a.watch_id and w.department_id = p_move_to));
  end if;

  insert into os_activity (actor_id, action, department_id, detail)
    values (os_me(), 'delete_department', p_move_to, jsonb_build_object('department', d.name, 'department_id', d.id, 'moved_to', p_move_to, 'counts', p));
  delete from os_departments where id = p_dept;
  return p || jsonb_build_object('moved_records', moved);
end $$;

revoke all on function public.os_department_delete_preview(uuid), public.os_department_delete(uuid, uuid) from public, anon;
grant execute on function public.os_department_delete_preview(uuid), public.os_department_delete(uuid, uuid) to authenticated;

notify pgrst, 'reload schema';
