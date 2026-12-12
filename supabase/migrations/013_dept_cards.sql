-- Coffee OS · 013 · department cards: last sign-in per member, and a picture per department
-- os_link_me() runs every time someone opens Coffee OS; it now also stamps last_seen_at
-- (at most once every 5 minutes). Nobody can set this column directly.

alter table public.os_members add column if not exists last_seen_at timestamptz;

create or replace function public.os_link_me() returns public.os_members language plpgsql security definer set search_path = public as $$
declare m os_members; em text := lower(coalesce(auth.jwt() ->> 'email', ''));
begin
  if auth.uid() is null then return null; end if;
  perform set_config('os.system', '1', true);
  select * into m from os_members where user_id = auth.uid();
  if found then
    if m.active and (m.last_seen_at is null or m.last_seen_at < now() - interval '5 minutes') then
      update os_members set last_seen_at = now() where id = m.id returning * into m;
    end if;
    return m;
  end if;
  update os_members set user_id = auth.uid(), last_seen_at = now() where lower(email) = em and user_id is null returning * into m;
  if found then return m; end if;
  if not exists (select 1 from os_members) and em <> '' then
    insert into os_members (user_id, email, name, role, last_seen_at) values (auth.uid(), em, split_part(em, '@', 1), 'owner', now()) returning * into m;
    return m;
  end if;
  return null;
end $$;

create or replace function public.os_members_seen_guard() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or os_is_system() then return new; end if;
  if new.last_seen_at is distinct from old.last_seen_at then
    raise exception 'آخر دخول يسجّله النظام فقط' using errcode = '42501';
  end if;
  return new;
end $$;
drop trigger if exists os_members_seen_guard on public.os_members;
create trigger os_members_seen_guard before update on public.os_members for each row execute function public.os_members_seen_guard();

-- a department's picture: a small square image (resized in the browser, about 10–30 KB) kept with the
-- department row, so it follows the same access rules. Empty = use the department's icon.
alter table public.os_departments add column if not exists avatar text;
alter table public.os_departments drop constraint if exists os_departments_avatar_chk;
alter table public.os_departments add constraint os_departments_avatar_chk
  check (avatar is null or (avatar ~ '^data:image/(webp|jpeg|png);base64,' and length(avatar) < 300000));
