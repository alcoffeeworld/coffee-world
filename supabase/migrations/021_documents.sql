-- Coffee OS · 021 · Documents: expiry dates, a short note, and files private like the work they belong to
--
-- 1) os_files.expires_at / note: certificates, contracts and licences have an end date; the documents page
--    lists what has expired or ends within 30 days so someone renews it in time.
-- 2) Privacy: until now every member could read every file (name and content). A file now follows what it
--    is linked to: you see it if you uploaded it, if it is linked to a record or department you can see,
--    or if it is not linked to anything yet (general files). Owner/admins (view_all_departments) see all.
--    The same rule guards the storage bucket, so a private file cannot be downloaded by URL either.
-- Safe to run more than once.

alter table public.os_files add column if not exists expires_at date;
alter table public.os_files add column if not exists note text not null default '';
create index if not exists os_files_expires on public.os_files(expires_at) where expires_at is not null;
create index if not exists os_file_links_file on public.os_file_links(file_id);

create or replace function public.os_file_visible(fid uuid) returns boolean language sql stable security definer set search_path = public as $$
  select os_is_member() and (
    os_can('view_all_departments')
    or exists (select 1 from os_files f where f.id = fid and f.uploaded_by = os_me())
    or not exists (select 1 from os_file_links l where l.file_id = fid)
    or exists (select 1 from os_file_links l where l.file_id = fid and l.record_id is not null and os_record_visible(l.record_id))
    or exists (select 1 from os_file_links l where l.file_id = fid and l.department_id is not null and os_dept_visible(l.department_id)))
$$;

drop policy if exists "os_files read" on public.os_files;
create policy "os_files read" on public.os_files for select to authenticated using (os_file_visible(id));
drop policy if exists "os_files update" on public.os_files;
create policy "os_files update" on public.os_files for update to authenticated using ((os_can('edit') or uploaded_by = os_me()) and os_file_visible(id));

drop policy if exists "os_file_links read" on public.os_file_links;
create policy "os_file_links read" on public.os_file_links for select to authenticated
  using (os_is_member() and (record_id is null or os_record_visible(record_id)) and (department_id is null or os_dept_visible(department_id)));

drop policy if exists "os files: members read" on storage.objects;
create policy "os files: members read" on storage.objects for select to authenticated
  using (bucket_id = 'os-files' and exists (select 1 from public.os_files f where f.path = storage.objects.name and public.os_file_visible(f.id)));

notify pgrst, 'reload schema';
