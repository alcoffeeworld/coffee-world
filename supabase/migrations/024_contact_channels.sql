-- Coffee OS · 024 · Official contact channels (قنوات التواصل الرسمية)
-- Email, WhatsApp and website wherever something is added, shown as icons so every official way
-- to reach a company, a person or a department is visible at a glance.
--   · companies: official email and WhatsApp next to the existing website field
--     (contacts already have email, phone and WhatsApp)
--   · departments: their own official email, WhatsApp and website
-- Run once in the SQL editor (safe to run again).

-- 1) company fields (editable and archivable from Settings → Fields like any other)
insert into public.os_fields (type_key, key, label, kind, options, config, in_table, sensitive, sort)
select * from (values
 ('company','email','البريد الرسمي','email','[]'::jsonb,'{}'::jsonb,false,false,6),
 ('company','whatsapp','واتساب','phone','[]'::jsonb,'{}'::jsonb,false,false,6)
) v(type_key, key, label, kind, options, config, in_table, sensitive, sort)
where not exists (select 1 from public.os_fields f where f.type_key = v.type_key and f.category_id is null and f.key = v.key);

-- 2) a department's own official channels: {"email": "...", "whatsapp": "...", "website": "..."}
alter table public.os_departments add column if not exists channels jsonb not null default '{}'::jsonb;
alter table public.os_departments drop constraint if exists os_departments_channels_obj;
alter table public.os_departments add constraint os_departments_channels_obj check (jsonb_typeof(channels) = 'object');

notify pgrst, 'reload schema';
