-- 015: Markets hub.
-- Built on what already exists: a market is a "market" record (country, status, owner, departments);
-- the work a department does in a market is a "workstream" record linked to that market
-- (department, owner, status, products), and tasks / requests / supply requests already link to workstreams.
-- This adds only: a "why this market and our goals" field on markets, a "nature of work" field and a
-- "planned" status on workstreams. Settings only: no records are created.

insert into public.os_fields (type_key, key, label, kind, options, config, in_table, sensitive, sort)
select * from (values
 ('market', 'purpose', 'لماذا هذا السوق وما أهدافنا', 'longtext', '[]'::jsonb, '{}'::jsonb, false, false, -1),
 ('workstream', 'work_nature', 'طبيعة العمل', 'select',
   '["دراسة السوق","البيع والعملاء","المصانع والتوريد","المعدات والآلات","التوزيع والشراكات","المعارض والتسويق","أخرى"]'::jsonb, '{}'::jsonb, true, false, -1)
) v(type_key, key, label, kind, options, config, in_table, sensitive, sort)
where not exists (select 1 from public.os_fields f where f.type_key = v.type_key and f.key = v.key and f.category_id is null);

insert into public.os_statuses (type_key, name, color, sort, base)
select 'workstream', 'مخطط', '#7aa7ad', -1, 'draft'
where not exists (select 1 from public.os_statuses where type_key = 'workstream' and name = 'مخطط');

notify pgrst, 'reload schema';
