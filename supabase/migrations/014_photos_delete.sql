-- 014: member profile photos, and permanent record delete.
-- A photo is a small square image made in the browser (WebP/JPEG/PNG as a data URL), never an outside link.
-- Each person can set only their own photo (the existing "os_members update" policy); team managers can set anyone's.
-- NOT VALID: rows already saved are left as they are; every new or changed photo is checked.
alter table public.os_members drop constraint if exists os_members_avatar_chk;
alter table public.os_members add constraint os_members_avatar_chk
  check (avatar_url = '' or (avatar_url ~ '^data:image/(webp|jpeg|png);base64,' and length(avatar_url) < 300000)) not valid;

-- Permanent record delete (owner and system admin only: the existing "os_records delete" policy).
-- Links, comments, file links, notifications and department rows already go with the record (on delete cascade).
-- This adds: a "deleted" entry in the activity log, removing the record from every reference field of other records,
-- and keeping the old log entries of a deleted record visible only to people who could see its department.
create or replace function public.os_records_before_delete() returns trigger language plpgsql security definer set search_path = public as $$
declare k text; dep uuid := (select department_id from os_record_departments where record_id = old.id limit 1);
begin
  update os_activity set detail = detail || jsonb_build_object('gone', true), department_id = coalesce(department_id, dep) where record_id = old.id;
  perform os_log(old.id, 'delete', jsonb_build_object('code', old.code, 'gone', true));
  for k in select distinct key from os_fields where kind in ('product', 'company', 'record') loop
    update os_records set data = jsonb_set(data, array[k], coalesce((select jsonb_agg(e) from jsonb_array_elements(data -> k) e where e <> to_jsonb(old.id::text)), '[]'::jsonb))
      where id <> old.id and jsonb_typeof(data -> k) = 'array' and data -> k @> jsonb_build_array(old.id::text);
    update os_records set data = data - k where id <> old.id and data ->> k = old.id::text;
  end loop;
  return old;
end $$;
drop trigger if exists os_records_before_delete on public.os_records;
create trigger os_records_before_delete before delete on public.os_records for each row execute function public.os_records_before_delete();

drop policy if exists "os_activity read" on public.os_activity;
create policy "os_activity read" on public.os_activity for select to authenticated using (
  os_is_member() and case
    when record_id is not null then os_record_visible(record_id)
    when detail ? 'gone' then os_can('view_all_departments') or (department_id is not null and os_dept_visible(department_id))
    else true end);

notify pgrst, 'reload schema';
