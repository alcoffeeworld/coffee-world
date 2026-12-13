-- 019 · Customer offers («عرضنا للعميل»)
-- Closes the loop: customer request → sourcing → supplier offer + landed cost → our offer to the customer.
-- Same record engine as everything else (departments, permissions, audit). Prices are protected fields:
-- only people with «رؤية الأسعار والتكاليف» can read or write them.
-- Safe to run more than once.
set search_path = public, extensions;

insert into public.os_types (key, name, name_plural, icon, prefix, sort, has_category, is_system) values
 ('offer', 'عرض للعميل', 'عروضنا للعملاء', 'doc', 'OFR', 16, false, true)
on conflict (key) do nothing;

insert into public.os_statuses (type_key, name, color, sort, base)
select * from (values
 ('offer', 'مسودة',          '#9a8f7c', 0, 'draft'),
 ('offer', 'مُرسل',          '#5a7fa8', 1, 'waiting'),
 ('offer', 'قيد التفاوض',    '#c08a3e', 2, 'in_progress'),
 ('offer', 'مقبول',          '#3f7a52', 3, 'completed'),
 ('offer', 'مرفوض',          '#b84732', 4, 'cancelled'),
 ('offer', 'منتهي الصلاحية', '#6f6f6f', 5, 'cancelled')
) v(type_key, name, color, sort, base)
where not exists (select 1 from public.os_statuses s where s.type_key = v.type_key);

insert into public.os_fields (type_key, key, label, kind, options, config, in_table, sensitive, sort)
select * from (values
 ('offer', 'customer',       'العميل',                 'company', '[]'::jsonb, '{}'::jsonb, true,  false, 0),
 ('offer', 'sourcing',       'طلب التوريد',            'record',  '[]', '{"target":"sourcing"}', false, false, 1),
 ('offer', 'product',        'المنتج',                 'product', '[]', '{}', true,  false, 2),
 ('offer', 'quantity',       'الكمية',                 'unit',    '[]', '{}', true,  false, 3),
 ('offer', 'unit_price',     'سعر البيع للوحدة',        'money',   '[]', '{"currency":"USD"}', true,  true,  4),
 ('offer', 'cost_unit',      'التكلفة الواصلة للوحدة',  'money',   '[]', '{"currency":"USD"}', false, true,  5),
 ('offer', 'incoterm',       'Incoterms',              'select',  '["EXW","FCA","FAS","FOB","CFR","CIF","CPT","CIP","DAP","DPU","DDP"]', '{}', true, false, 6),
 ('offer', 'incoterm_place', 'مكان التسليم',            'text',    '[]', '{}', false, false, 7),
 ('offer', 'payment_terms',  'شروط الدفع',             'text',    '[]', '{}', false, false, 8),
 ('offer', 'lead_time',      'مدة التسليم (يوم)',       'int',     '[]', '{}', true,  false, 9),
 ('offer', 'valid_until',    'صلاحية العرض حتى',        'date',    '[]', '{}', true,  false, 10),
 ('offer', 'sent_on',        'تاريخ الإرسال',           'date',    '[]', '{}', false, false, 11),
 ('offer', 'notes',          'ملاحظات للعميل',          'longtext','[]', '{}', false, false, 12)
) v(type_key, key, label, kind, options, config, in_table, sensitive, sort)
where not exists (select 1 from public.os_fields f where f.type_key = v.type_key and f.category_id is null and f.key = v.key);

notify pgrst, 'reload schema';
