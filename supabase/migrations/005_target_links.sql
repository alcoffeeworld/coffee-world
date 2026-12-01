-- عالم القهوة: contact links, social accounts and logo for organisations (run once in SQL Editor)
alter table public.targets add column if not exists email    text  not null default '';
alter table public.targets add column if not exists whatsapp text  not null default '';
alter table public.targets add column if not exists logo_url text  not null default '';
alter table public.targets add column if not exists socials  jsonb not null default '{}'::jsonb;

-- carry over the old fields
update public.targets set socials = jsonb_build_object('instagram', instagram)
  where instagram <> '' and not (socials ? 'instagram');
update public.targets set email = contact where email = '' and contact like '%@%';
update public.targets set whatsapp = contact where whatsapp = '' and contact <> '' and contact not like '%@%';

notify pgrst, 'reload schema';
