-- Coffee OS · 011 · email invitations
-- When a team member is invited by email, the os-invite Edge Function records when and how often.
-- Only the function (service role, no signed-in user) may write these two columns.

alter table public.os_members add column if not exists invited_at   timestamptz;
alter table public.os_members add column if not exists invite_count int not null default 0;

create or replace function public.os_members_invite_guard() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return new; end if;  -- service role (the Edge Function)
  if new.invited_at is distinct from old.invited_at or new.invite_count is distinct from old.invite_count then
    raise exception 'بيانات الدعوة تُحدَّث من خدمة الدعوات فقط' using errcode = '42501';
  end if;
  return new;
end $$;
drop trigger if exists os_members_invite_guard on public.os_members;
create trigger os_members_invite_guard before update on public.os_members for each row execute function public.os_members_invite_guard();

create or replace function public.os_members_invite_insert() returns trigger language plpgsql as $$
begin
  if auth.uid() is not null then new.invited_at := null; new.invite_count := 0; end if;
  return new;
end $$;
drop trigger if exists os_members_invite_insert on public.os_members;
create trigger os_members_invite_insert before insert on public.os_members for each row execute function public.os_members_invite_insert();
