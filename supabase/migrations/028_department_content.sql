-- Coffee OS · 028 · A content calendar in every department (تقويم المحتوى لكل قسم)
-- Each department's media side gets its own idea bank and calendar. They all live in the one
-- content plan (public.ideas), each idea tagged with its department: nothing is copied.
--   · a department's managers see and edit their department's ideas only
--   · the content department's managers (Media & Growth) see every department's ideas, to coordinate
--   · the admin dashboard keeps seeing everything, as before
-- Ideas that existed before this belong to the content department. Ideas added from the admin
-- dashboard (no department given) go there too. A saved post turned into an idea goes into the
-- bank of the department that saved it.
-- Run once in the SQL editor after 027 (safe to run again).

-- ───────────── 1. each idea belongs to a department ─────────────
alter table public.ideas add column if not exists department_id uuid references public.os_departments(id) on delete set null;
create index if not exists ideas_dept_idx on public.ideas (department_id, scheduled_at);

create or replace function public.os_content_dept() returns uuid language sql stable security definer set search_path = public as
$$ select id from os_departments where 'content' = any(modules) and archived_at is null order by created_at limit 1 $$;
grant execute on function public.os_content_dept() to authenticated;

update public.ideas set department_id = public.os_content_dept() where department_id is null;

create or replace function public.ideas_default_dept() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.department_id is null then new.department_id := os_content_dept(); end if;
  return new;
end $$;
drop trigger if exists ideas_default_dept on public.ideas;
create trigger ideas_default_dept before insert on public.ideas for each row execute function public.ideas_default_dept();

-- ───────────── 2. who can reach which ideas ─────────────
create or replace function public.os_idea_can(d uuid) returns boolean language sql stable security definer set search_path = public as
$$ select os_social_any() or (d is not null and os_social_can(d)) $$;
grant execute on function public.os_idea_can(uuid) to authenticated;

drop policy if exists "ideas: media managers read" on public.ideas;
drop policy if exists "ideas: media managers add" on public.ideas;
drop policy if exists "ideas: media managers update" on public.ideas;
drop policy if exists "ideas: media managers delete" on public.ideas;
drop policy if exists "ideas: department managers read" on public.ideas;
drop policy if exists "ideas: department managers add" on public.ideas;
drop policy if exists "ideas: department managers update" on public.ideas;
drop policy if exists "ideas: department managers delete" on public.ideas;
create policy "ideas: department managers read" on public.ideas for select to authenticated using (public.os_idea_can(department_id));
create policy "ideas: department managers add" on public.ideas for insert to authenticated with check (department_id is not null and public.os_idea_can(department_id));
create policy "ideas: department managers update" on public.ideas for update to authenticated using (public.os_idea_can(department_id)) with check (department_id is not null and public.os_idea_can(department_id));
create policy "ideas: department managers delete" on public.ideas for delete to authenticated using (public.os_idea_can(department_id));
-- "ideas: admins only" (004) stays: the admin dashboard keeps full access.

-- ───────────── 3. a saved post becomes an idea in its own department's bank ─────────────
create or replace function public.os_social_to_idea(p_post uuid, p_when timestamptz default null)
returns uuid language plpgsql security definer set search_path = public as $$
declare p os_social_posts; a os_social_accounts; who text; new_id uuid;
begin
  if to_regclass('public.ideas') is null then raise exception 'خطة المحتوى غير موجودة' using errcode = 'P0002'; end if;
  select * into p from os_social_posts where id = p_post;
  if not found then raise exception 'المنشور غير موجود' using errcode = 'P0002'; end if;
  select * into a from os_social_accounts where id = p.account_id;
  if not os_social_can(a.department_id) then raise exception 'غير مسموح' using errcode = '42501'; end if;
  if p.idea_id is not null then return p.idea_id; end if;
  select coalesce(w.name, '') into who from os_social_watch w where w.id = a.watch_id;
  who := coalesce(nullif(who, ''), a.handle, '');
  insert into ideas (title, goal, stage, platforms, refs, angle, research, format, scheduled_at, department_id)
    values (left(coalesce(nullif(p.title, ''), 'فكرة من ' || who), 200), 'محتوى', 'فكرة',
            case when a.platform is null or a.platform = 'other' then '{}'::text[] else array[a.platform] end,
            case when p.url is null then '{}'::text[] else array[p.url] end,
            coalesce(p.note, ''),
            concat_ws(E'\n', nullif(p.note, ''), case when p.url is not null then 'المرجع: ' || p.url end,
                      case when who <> '' then 'المصدر: ' || who end),
            coalesce(p.format, ''), p_when, a.department_id)
    returning id into new_id;
  update os_social_posts set idea_id = new_id where id = p_post;
  return new_id;
end $$;
revoke all on function public.os_social_to_idea(uuid, timestamptz) from public, anon;
grant execute on function public.os_social_to_idea(uuid, timestamptz) to authenticated;

notify pgrst, 'reload schema';
