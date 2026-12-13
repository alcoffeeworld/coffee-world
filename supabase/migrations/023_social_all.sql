-- Coffee OS · 023 · A media side in every department (الإعلام داخل كل قسم)
-- 022 turned the social workspace on for the media department only. Every department now gets
-- its own media side: the same tabs and flow, with its own accounts, competitors, numbers and
-- saved posts (all rows already belong to one department). New departments get it too, and
-- people with settings access can still turn it off for a department.
-- The site's content plan (ideas + calendar) stays with the media department: other departments'
-- managers only send suggestions into it, through a checked function, and cannot read or edit it.
-- Run once in the SQL editor after 022 (safe to run again).

-- ───────────── 1. on for every department ─────────────
alter table public.os_departments alter column modules set default '{social}';
update public.os_departments set modules = array_append(modules, 'social')
  where not ('social' = any(modules));

-- the department that owns the site's content plan
update public.os_departments set modules = array_append(modules, 'content')
  where name_en = 'Media & Growth' and not ('content' = any(modules));

-- ───────────── 2. content plan access: the content department's managers only ─────────────
create or replace function public.os_social_any() returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from os_departments where 'content' = any(modules) and archived_at is null and os_social_can(id)) $$;

-- any department manager can turn a saved post into a suggestion in the content plan
create or replace function public.os_social_to_idea(p_post uuid, p_when timestamptz default null)
returns uuid language plpgsql security definer set search_path = public as $$
declare p os_social_posts; a os_social_accounts; who text; dname text; new_id uuid;
begin
  if to_regclass('public.ideas') is null then raise exception 'خطة المحتوى غير موجودة' using errcode = 'P0002'; end if;
  select * into p from os_social_posts where id = p_post;
  if not found then raise exception 'المنشور غير موجود' using errcode = 'P0002'; end if;
  select * into a from os_social_accounts where id = p.account_id;
  if not os_social_can(a.department_id) then raise exception 'غير مسموح' using errcode = '42501'; end if;
  if p.idea_id is not null then return p.idea_id; end if;
  select coalesce(w.name, '') into who from os_social_watch w where w.id = a.watch_id;
  select name into dname from os_departments where id = a.department_id;
  who := coalesce(nullif(who, ''), a.handle, '');
  execute 'insert into public.ideas (title, goal, stage, platforms, refs, angle, research, format, scheduled_at)
           values ($1, $2, $3, $4, $5, $6, $7, $8, $9) returning id'
    into new_id
    using left(coalesce(nullif(p.title, ''), 'فكرة من ' || who), 200), 'محتوى', 'فكرة',
          case when a.platform is null or a.platform = 'other' then '{}'::text[] else array[a.platform] end,
          case when p.url is null then '{}'::text[] else array[p.url] end,
          coalesce(p.note, ''),
          concat_ws(E'\n', nullif(p.note, ''), case when p.url is not null then 'المرجع: ' || p.url end,
                    case when who <> '' then 'المصدر: ' || who end, 'مقترح من قسم: ' || dname),
          coalesce(p.format, ''), p_when;
  update os_social_posts set idea_id = new_id where id = p_post;
  return new_id;
end $$;
revoke all on function public.os_social_to_idea(uuid, timestamptz) from public, anon;
grant execute on function public.os_social_to_idea(uuid, timestamptz) to authenticated;

notify pgrst, 'reload schema';
