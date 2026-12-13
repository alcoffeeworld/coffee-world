-- 016: one inbox for the request forms of all three sites (coffee, packaging, hospitality).
-- The forms already write into public.messages; this adds what the team needs to work them
-- inside Coffee OS: which site a request came from, its status, who follows it, a note,
-- and the record it was turned into. Additive and safe to run again.

alter table public.messages add column if not exists site text;
alter table public.messages add column if not exists lead_status text not null default 'new';
alter table public.messages add column if not exists assigned_to uuid references public.os_members(id) on delete set null;
alter table public.messages add column if not exists lead_note text;
alter table public.messages add column if not exists converted_record uuid references public.os_records(id) on delete set null;
alter table public.messages add column if not exists updated_at timestamptz;

do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'messages_lead_status_chk') then
    alter table public.messages add constraint messages_lead_status_chk check (lead_status in ('new', 'working', 'done', 'rejected'));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'messages_lead_note_chk') then
    alter table public.messages add constraint messages_lead_note_chk check (lead_note is null or char_length(lead_note) <= 4000);
  end if;
end $$;

-- which site sent it: the packaging and hospitality forms tag their rows; everything else is the coffee site
create or replace function public.messages_site_of(d jsonb) returns text language sql immutable as $$
  select case
    when d ->> 'kind' = 'packaging' or d ->> 'source' = 'packaging-landing' then 'packaging'
    when d ->> 'kind' = 'hospitality' or d ->> 'source' = 'hospitality-landing' then 'hospitality'
    else 'coffee' end
$$;
update public.messages set site = public.messages_site_of(details) where site is null;
create index if not exists messages_inbox_idx on public.messages (site, lead_status, created_at desc);

-- a new request always starts clean, whoever sends it; the site tag is set here, not by the form
create or replace function public.messages_before_insert() returns trigger language plpgsql as $$
begin
  new.site := public.messages_site_of(new.details);
  new.lead_status := 'new'; new.assigned_to := null; new.lead_note := null; new.converted_record := null; new.updated_at := null;
  return new;
end $$;
drop trigger if exists messages_before_insert on public.messages;
create trigger messages_before_insert before insert on public.messages for each row execute function public.messages_before_insert();

-- the team works a request (status, owner, note, conversion) but never rewrites what the customer sent
create or replace function public.messages_before_update() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then
    new.purpose := old.purpose; new.name := old.name; new.contact := old.contact; new.via := old.via;
    new.details := old.details; new.notes := old.notes; new.created_at := old.created_at;
  end if;
  new.site := old.site;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists messages_before_update on public.messages;
create trigger messages_before_update before update on public.messages for each row execute function public.messages_before_update();

-- new permission: «الطلبات الواردة» (owner and admin by default; the owner can grant it to other roles)
update public.os_roles set perms = perms || jsonb_build_object('view_leads', key in ('owner', 'admin'))
where not (perms ? 'view_leads');

-- read and work requests: holders of the permission see all; a member sees the ones assigned to them
drop policy if exists "messages: os read" on public.messages;
create policy "messages: os read" on public.messages for select to authenticated
  using (public.os_can('view_leads') or (assigned_to is not null and assigned_to = public.os_me()));
drop policy if exists "messages: os update" on public.messages;
create policy "messages: os update" on public.messages for update to authenticated
  using (public.os_can('view_leads') or (assigned_to is not null and assigned_to = public.os_me()))
  with check (public.os_can('view_leads') or (assigned_to is not null and assigned_to = public.os_me()));

notify pgrst, 'reload schema';
