-- Coffee OS · 012 · departments are private to their members
-- Each person sees only the departments they belong to (and the work inside them).
-- The owner and system admins (view_all_departments) still see everything.
-- A department can still be opened to everyone from its settings: «الوصول ← مرئي لكل الأعضاء».

alter table public.os_departments alter column access set default 'team';
update public.os_departments set access = 'team' where access = 'all';

-- Department names stay readable by every member (needed to send an internal request to another
-- department, or to see which department a piece of work belongs to). What stays private is the
-- work: records, plans and pages are still filtered by os_dept_visible(), which now only passes
-- for the department's own members (or for departments set to «مرئي لكل الأعضاء»).
drop policy if exists "os_departments read" on public.os_departments;
create policy "os_departments read" on public.os_departments for select to authenticated using (os_is_member());
