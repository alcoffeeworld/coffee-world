-- 017 · Business Network
-- One company table stays the single source. This adds the kind of relationship we have with a company
-- (customer / supplier / partner, any combination) and one simple stage per relationship.
-- Safe to run more than once.

-- 1) fields on the company type (editable and archivable from Settings → Fields like any other)
insert into public.os_fields (type_key, key, label, kind, options, config, in_table, sensitive, sort)
select * from (values
 ('company','relations','نوع العلاقة','multiselect','["عميل","مورد","شريك"]'::jsonb,'{}'::jsonb,true,false,1),
 ('company','sector','القطاع','text','[]'::jsonb,'{}'::jsonb,true,false,2),
 ('company','customer_stage','مرحلة العميل','select','["محتمل","تواصل","تفاوض","عميل حالي","متوقف"]'::jsonb,'{}'::jsonb,false,false,3),
 ('company','supplier_stage','مرحلة المورد','select','["مكتشف","تواصل","تقييم","معتمد","متوقف"]'::jsonb,'{}'::jsonb,false,false,4),
 ('company','partner_stage','مرحلة الشريك','select','["محتمل","تواصل","اتفاق","شريك نشط","متوقف"]'::jsonb,'{}'::jsonb,false,false,5)
) v(type_key, key, label, kind, options, config, in_table, sensitive, sort)
where not exists (select 1 from public.os_fields f where f.type_key = v.type_key and f.category_id is null and f.key = v.key);

-- 2) page name
update public.os_types set name_plural = 'العلاقات التجارية' where key = 'company' and name_plural = 'الشركات والموردون';

-- 3) first guess of the relationship from the existing «أدوار الشركة», only where it is clear.
--    Ambiguous roles (مستورد، موزع، تاجر، محمصة) are left for the team to decide.
update public.os_records r
set data = r.data || jsonb_build_object('relations', z.rel)
from (
  select id, (
    select coalesce(jsonb_agg(distinct x), '[]'::jsonb) from (
      select case
        when e in ('عميل محتمل', 'مقهى') then 'عميل'
        when e in ('مصنع', 'مورد', 'مصدر', 'مزرعة') then 'مورد'
        when e in ('شركة شحن', 'شركة فحص', 'شريك تجاري', 'وكيل') then 'شريك'
      end x
      from jsonb_array_elements_text(case when jsonb_typeof(data->'roles') = 'array' then data->'roles' else '[]'::jsonb end) e
    ) s where x is not null
  ) rel
  from public.os_records
  where type_key = 'company' and not (data ? 'relations')
) z
where r.id = z.id and jsonb_array_length(z.rel) > 0;

notify pgrst, 'reload schema';
