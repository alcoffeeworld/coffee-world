-- 018 · Sourcing hub
-- A supply request can say who it is for: a customer from «العلاقات التجارية».
-- Safe to run more than once. Statuses, quotations and samples are unchanged.

insert into public.os_fields (type_key, key, label, kind, options, config, in_table, sensitive, sort)
select 'sourcing', 'customer', 'العميل', 'company', '[]'::jsonb, '{}'::jsonb, true, false, 1
where not exists (select 1 from public.os_fields f where f.type_key = 'sourcing' and f.category_id is null and f.key = 'customer');

-- requests converted from the website inbox before this field existed: take the customer from their link
update public.os_records s
set data = s.data || jsonb_build_object('customer', l.to_id)
from public.os_links l
join public.os_records c on c.id = l.to_id and c.type_key = 'company'
where s.type_key = 'sourcing' and l.from_id = s.id and l.kind = 'related'
  and 'من الموقع' = any(s.tags) and not (s.data ? 'customer');

notify pgrst, 'reload schema';
