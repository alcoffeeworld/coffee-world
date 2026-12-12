-- ═══════════════════════════════════════════════════════════════════════
-- Coffee OS: internal business operating system (run once in SQL Editor)
-- An engine, not content: departments, categories, record types, fields,
-- statuses and views are all data. Permissions are enforced here, in RLS.
-- ═══════════════════════════════════════════════════════════════════════
create extension if not exists pgcrypto;
create extension if not exists pg_trgm;
set search_path = public, extensions;

-- ───────────── workspace, roles, members ─────────────
create table if not exists public.os_workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now()
);
insert into public.os_workspaces (id, name) values ('00000000-0000-0000-0000-000000000001', 'Coffee OS') on conflict do nothing;

create table if not exists public.os_roles (
  key   text primary key,
  name  text not null,
  sort  int  not null default 0,
  perms jsonb not null default '{}'::jsonb
);
insert into public.os_roles (key, name, sort, perms) values
 ('owner',   'المالك',        0, '{"view_all_departments":true,"create":true,"edit":true,"archive":true,"manage_fields":true,"manage_categories":true,"view_costs":true,"approve":true,"manage_team":true,"export":true,"manage_settings":true}'),
 ('admin',   'مدير النظام',   1, '{"view_all_departments":true,"create":true,"edit":true,"archive":true,"manage_fields":true,"manage_categories":true,"view_costs":true,"approve":true,"manage_team":true,"export":true,"manage_settings":true}'),
 ('manager', 'مدير قسم',      2, '{"view_all_departments":false,"create":true,"edit":true,"archive":true,"manage_fields":false,"manage_categories":true,"view_costs":true,"approve":true,"manage_team":false,"export":true,"manage_settings":false}'),
 ('member',  'عضو فريق',      3, '{"view_all_departments":false,"create":true,"edit":true,"archive":false,"manage_fields":false,"manage_categories":false,"view_costs":false,"approve":false,"manage_team":false,"export":false,"manage_settings":false}'),
 ('viewer',  'مشاهد',         4, '{"view_all_departments":false,"create":false,"edit":false,"archive":false,"manage_fields":false,"manage_categories":false,"view_costs":false,"approve":false,"manage_team":false,"export":false,"manage_settings":false}')
on conflict (key) do nothing;

create table if not exists public.os_members (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid unique references auth.users(id) on delete set null,
  email      text not null unique,
  name       text not null default '',
  title      text not null default '',
  role       text not null default 'member' references public.os_roles(key) on update cascade,
  avatar_url text not null default '',
  active     boolean not null default true,
  created_at timestamptz not null default now()
);

-- the existing site admin becomes the owner
insert into public.os_members (user_id, email, name, role)
select id, email, 'المالك', 'owner' from auth.users where lower(email) = 'alcoffeeworld@gmail.com'
on conflict (email) do update set role = 'owner', user_id = excluded.user_id;

-- ───────────── permission helpers (definer: they read past RLS) ─────────────
create or replace function public.os_me() returns uuid language sql stable security definer set search_path = public as
$$ select id from os_members where user_id = auth.uid() and active $$;

create or replace function public.os_role() returns text language sql stable security definer set search_path = public as
$$ select role from os_members where user_id = auth.uid() and active $$;

create or replace function public.os_is_member() returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from os_members where user_id = auth.uid() and active) $$;

create or replace function public.os_can(p text) returns boolean language sql stable security definer set search_path = public as
$$ select coalesce((select case when m.role = 'owner' then true else coalesce((r.perms ->> p)::boolean, false) end
                    from os_members m join os_roles r on r.key = m.role
                    where m.user_id = auth.uid() and m.active), false) $$;

-- link a signed-in user to the member row an admin created for their email;
-- the very first signed-in user of an empty system becomes its owner
create or replace function public.os_link_me() returns public.os_members language plpgsql security definer set search_path = public as $$
declare m os_members; em text := lower(coalesce(auth.jwt() ->> 'email', ''));
begin
  if auth.uid() is null then return null; end if;
  select * into m from os_members where user_id = auth.uid();
  if found then return m; end if;
  update os_members set user_id = auth.uid() where lower(email) = em and user_id is null returning * into m;
  if found then return m; end if;
  if not exists (select 1 from os_members) and em <> '' then
    insert into os_members (user_id, email, name, role) values (auth.uid(), em, split_part(em, '@', 1), 'owner') returning * into m;
    return m;
  end if;
  return null;
end $$;

-- ───────────── departments ─────────────
create table if not exists public.os_departments (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(name) between 1 and 80),
  name_en     text not null default '',
  icon        text not null default 'grid',
  color       text not null default '#23382c',
  description text not null default '',
  lead_id     uuid references public.os_members(id) on delete set null,
  access      text not null default 'all' check (access in ('all', 'team')),
  sort        int  not null default 0,
  archived_at timestamptz,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create table if not exists public.os_department_members (
  department_id uuid not null references public.os_departments(id) on delete cascade,
  member_id     uuid not null references public.os_members(id) on delete cascade,
  role          text not null default 'member' check (role in ('manager', 'member', 'viewer')),
  primary key (department_id, member_id)
);
insert into public.os_departments (name, name_en, icon, color, description, sort)
select * from (values
 ('المحاصيل والقهوة',        'Coffee & Trading',       'bean',    '#5b3a29', 'محاصيل البن الخضراء والمحمصة وتجارتها', 0),
 ('المعدات والآلات',         'Equipment & Machinery',  'machine', '#2f4858', 'ماكينات القهوة والطواحين ومعدات المقاهي', 1),
 ('خطوط الإنتاج والتصنيع',   'Industrial Production',  'factory', '#4a5a3c', 'خطوط التحميص والتعبئة والتصنيع', 2),
 ('الديكور والأثاث',         'Interiors & Furniture',  'sofa',    '#8a5a44', 'تصميم المساحات والأثاث والتشطيبات', 3),
 ('تأسيس وتشغيل المقاهي',    'Business & Operations',  'store',   '#23382c', 'دراسات التأسيس والتشغيل والإدارة', 4),
 ('الإعلام والمحتوى والنمو', 'Media & Growth',         'spark',   '#b84732', 'المحتوى والتسويق والنمو', 5)
) v(name, name_en, icon, color, description, sort)
where not exists (select 1 from public.os_departments);

create or replace function public.os_dept_visible(d uuid) returns boolean language sql stable security definer set search_path = public as
$$ select os_can('view_all_departments')
       or exists (select 1 from os_departments where id = d and access = 'all')
       or exists (select 1 from os_department_members where department_id = d and member_id = os_me()) $$;

create or replace function public.os_dept_manager(d uuid) returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from os_department_members where department_id = d and member_id = os_me() and role = 'manager')
       or exists (select 1 from os_departments where id = d and lead_id = os_me()) $$;

-- ───────────── record types and their statuses ─────────────
create table if not exists public.os_types (
  key          text primary key check (key ~ '^[a-z][a-z0-9_]{1,30}$'),
  name         text not null,
  name_plural  text not null,
  icon         text not null default 'doc',
  prefix       text not null check (prefix ~ '^[A-Z]{2,5}$'),
  sort         int  not null default 0,
  has_category boolean not null default false,
  is_system    boolean not null default false,
  archived_at  timestamptz
);
insert into public.os_types (key, name, name_plural, icon, prefix, sort, has_category, is_system) values
 ('product',   'منتج أو خدمة', 'المنتجات والخدمات',  'box',     'PRD', 0,  true,  true),
 ('company',   'شركة',         'الشركات والموردون',   'building','CMP', 1,  false, true),
 ('contact',   'جهة اتصال',    'جهات الاتصال',        'user',    'CNT', 2,  false, true),
 ('market',    'سوق',          'الأسواق',             'globe',   'MKT', 3,  false, true),
 ('source',    'مصدر بحث',     'مصادر البحث',         'link',    'SRC', 4,  false, true),
 ('sourcing',  'طلب توريد',    'طلبات التوريد',       'route',   'SRQ', 5,  true,  true),
 ('quotation', 'عرض سعر',      'عروض الأسعار',        'receipt', 'QUO', 6,  false, true),
 ('sample',    'عينة',         'العينات',             'flask',   'SMP', 7,  false, true),
 ('request',   'طلب داخلي',    'الطلبات الداخلية',    'swap',    'REQ', 8,  false, true),
 ('task',      'مهمة',         'المهام',              'check',   'TSK', 9,  false, true),
 ('note',      'ملاحظة',       'الملاحظات',           'note',    'NTE', 10, false, true)
on conflict (key) do nothing;

create table if not exists public.os_counters (type_key text primary key references public.os_types(key) on update cascade on delete cascade, n int not null default 0);

create table if not exists public.os_statuses (
  id             uuid primary key default gen_random_uuid(),
  type_key       text not null references public.os_types(key) on update cascade on delete cascade,
  name           text not null,
  color          text not null default '#8a8273',
  sort           int  not null default 0,
  is_closed      boolean not null default false,
  needs_approval boolean not null default false,
  archived_at    timestamptz
);
insert into public.os_statuses (type_key, name, color, sort, is_closed, needs_approval)
select * from (values
 ('product','مكتشف','#9a8f7c',0,false,false),('product','قيد البحث','#6b8ca3',1,false,false),('product','قيد التحقق','#c08a3e',2,false,false),('product','قيد التقييم','#8a6fb0',3,false,false),('product','معتمد','#3f7a52',4,false,true),('product','غير مناسب','#b84732',5,true,false),('product','مؤرشف','#6f6f6f',6,true,false),
 ('company','مكتشف','#9a8f7c',0,false,false),('company','تم التواصل','#6b8ca3',1,false,false),('company','قيد التحقق','#c08a3e',2,false,false),('company','مؤهل','#5b8f6a',3,false,false),('company','شريك معتمد','#3f7a52',4,false,true),('company','غير مناسب','#b84732',5,true,false),
 ('contact','نشط','#3f7a52',0,false,false),('contact','غير نشط','#9a8f7c',1,true,false),
 ('market','قيد الدراسة','#c08a3e',0,false,false),('market','نشط','#3f7a52',1,false,false),('market','غير مناسب','#b84732',2,true,false),
 ('source','جديد','#9a8f7c',0,false,false),('source','موثوق','#3f7a52',1,false,false),('source','بحاجة لمراجعة','#c08a3e',2,false,false),('source','غير مفيد','#b84732',3,true,false),
 ('sourcing','طلب جديد','#9a8f7c',0,false,false),('sourcing','البحث عن الموردين','#6b8ca3',1,false,false),('sourcing','التواصل','#5a7fa8',2,false,false),('sourcing','طلب عروض الأسعار','#7a6fb0',3,false,false),('sourcing','استلام العروض','#8a6fb0',4,false,false),('sourcing','المقارنة والتفاوض','#a3688f',5,false,false),('sourcing','طلب العينات','#c08a3e',6,false,false),('sourcing','التقييم الفني والتجاري','#b8873a',7,false,false),('sourcing','الاعتماد','#5b8f6a',8,false,true),('sourcing','الشراء أو التعاقد','#4a8060',9,false,true),('sourcing','الفحص والشحن','#3f7a72',10,false,false),('sourcing','الاستلام والإغلاق','#3f7a52',11,true,false),
 ('quotation','مستلم','#6b8ca3',0,false,false),('quotation','قيد المراجعة','#c08a3e',1,false,false),('quotation','مختار','#3f7a52',2,false,true),('quotation','مرفوض','#b84732',3,true,false),('quotation','منتهي الصلاحية','#6f6f6f',4,true,false),
 ('sample','مطلوبة','#9a8f7c',0,false,false),('sample','بالطريق','#6b8ca3',1,false,false),('sample','مستلمة','#c08a3e',2,false,false),('sample','مقبولة','#3f7a52',3,true,true),('sample','مرفوضة','#b84732',4,true,false),
 ('request','جديد','#9a8f7c',0,false,false),('request','تم التعيين','#6b8ca3',1,false,false),('request','قيد التنفيذ','#5a7fa8',2,false,false),('request','قيد المراجعة','#c08a3e',3,false,false),('request','تم التسليم','#8a6fb0',4,false,false),('request','معتمد','#3f7a52',5,false,true),('request','مغلق','#6f6f6f',6,true,false),
 ('task','جديد','#9a8f7c',0,false,false),('task','قيد التنفيذ','#5a7fa8',1,false,false),('task','بانتظار طرف خارجي','#c08a3e',2,false,false),('task','بانتظار قسم آخر','#b8873a',3,false,false),('task','قيد المراجعة','#8a6fb0',4,false,false),('task','مكتمل','#3f7a52',5,true,false),('task','ملغى','#6f6f6f',6,true,false),
 ('note','مسودة','#9a8f7c',0,false,false),('note','منشورة','#3f7a52',1,false,false)
) v(type_key, name, color, sort, is_closed, needs_approval)
where not exists (select 1 from public.os_statuses);

-- ───────────── category engine ─────────────
create table if not exists public.os_categories (
  id            uuid primary key default gen_random_uuid(),
  department_id uuid not null references public.os_departments(id) on delete restrict,
  parent_id     uuid references public.os_categories(id) on delete restrict,
  name          text not null check (char_length(name) between 1 and 120),
  name_en       text not null default '',
  icon          text not null default 'folder',
  description   text not null default '',
  image_url     text not null default '',
  sort          int  not null default 0,
  archived_at   timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index if not exists os_categories_parent on public.os_categories(parent_id);

-- no circles in the tree; a child always lives in its parent's department
create or replace function public.os_categories_guard() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.parent_id is not null then
    if new.parent_id = new.id or exists (
      with recursive up as (select id, parent_id from os_categories where id = new.parent_id
                            union all select c.id, c.parent_id from os_categories c join up on c.id = up.parent_id)
      select 1 from up where id = new.id) then
      raise exception 'لا يمكن نقل التصنيف داخل أحد فروعه' using errcode = '23514';
    end if;
    select department_id into new.department_id from os_categories where id = new.parent_id;
  end if;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists os_categories_guard on public.os_categories;
create trigger os_categories_guard before insert or update on public.os_categories for each row execute function public.os_categories_guard();

-- moving a branch to another department carries its whole subtree
create or replace function public.os_categories_cascade() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.department_id is distinct from old.department_id then
    update os_categories set department_id = new.department_id where parent_id = new.id and department_id is distinct from new.department_id;
  end if;
  if new.parent_id is distinct from old.parent_id or (new.department_id is distinct from old.department_id and new.parent_id is null) then
    insert into os_activity (actor_id, action, department_id, detail)
    values (os_me(), 'move_category', new.department_id, jsonb_build_object('category', new.name, 'category_id', new.id, 'from_parent', old.parent_id, 'to_parent', new.parent_id, 'from_department', old.department_id, 'to_department', new.department_id));
  end if;
  return new;
end $$;

-- ───────────── field engine ─────────────
create table if not exists public.os_fields (
  id            uuid primary key default gen_random_uuid(),
  type_key      text not null references public.os_types(key) on update cascade on delete cascade,
  category_id   uuid references public.os_categories(id) on delete cascade,
  key           text not null check (key ~ '^[a-z][a-z0-9_]{0,40}$'),
  label         text not null,
  description   text not null default '',
  kind          text not null check (kind in ('text','longtext','int','decimal','money','percent','unit','date','datetime','select','multiselect','bool','url','email','phone','country','city','images','files','user','product','company','record','department')),
  options       jsonb not null default '[]'::jsonb,
  config        jsonb not null default '{}'::jsonb,
  default_value jsonb,
  required      boolean not null default false,
  in_table      boolean not null default false,
  filterable    boolean not null default true,
  unit          text not null default '',
  sensitive     boolean not null default false,
  sort          int not null default 0,
  archived_at   timestamptz,
  created_at    timestamptz not null default now()
);
create unique index if not exists os_fields_key on public.os_fields (type_key, coalesce(category_id, '00000000-0000-0000-0000-000000000000'::uuid), key);

-- base fields per type: editable and archivable like any other field
insert into public.os_fields (type_key, key, label, kind, options, config, in_table, sensitive, sort)
select * from (values
 ('product','brand','العلامة التجارية','text','[]'::jsonb,'{}'::jsonb,true,false,0),
 ('product','model','الموديل','text','[]','{}',true,false,1),
 ('product','record_kind','نوع السجل','select','["منتج مادي","آلة","محصول","مادة خام","خط إنتاج","قطعة غيار","خدمة","حل تجاري","فكرة منتج مستقبلي"]','{}',true,false,2),
 ('product','origin_country','بلد المنشأ','country','[]','{}',true,false,3),
 ('product','description','الوصف','longtext','[]','{}',false,false,4),
 ('product','source_links','روابط المصادر','url','[]','{"multi":true}',false,false,5),
 ('product','images','الصور','images','[]','{}',false,false,6),

 ('company','legal_name','الاسم القانوني','text','[]','{}',false,false,0),
 ('company','local_name','الاسم باللغة المحلية','text','[]','{}',false,false,1),
 ('company','roles','أدوار الشركة','multiselect','["مصنع","مورد","مصدر","مستورد","موزع","وكيل","تاجر","مزرعة","محمصة","مقهى","شركة شحن","شركة فحص","شريك تجاري","عميل محتمل"]','{}',true,false,2),
 ('company','country','الدولة','country','[]','{}',true,false,3),
 ('company','city','المدينة','city','[]','{}',true,false,4),
 ('company','address','العنوان','text','[]','{}',false,false,5),
 ('company','website','الموقع الإلكتروني','url','[]','{}',false,false,6),
 ('company','founded_year','سنة التأسيس','int','[]','{}',false,false,7),
 ('company','registration_no','رقم التسجيل التجاري','text','[]','{}',false,false,8),
 ('company','verification','حالة التحقق','select','["غير متحقق","قيد التحقق","متحقق جزئيًا","متحقق"]','{}',true,false,9),
 ('company','verification_sources','مصادر التحقق','url','[]','{"multi":true}',false,false,10),
 ('company','first_contact','تاريخ أول تواصل','date','[]','{}',false,false,11),
 ('company','last_contact','آخر تواصل','date','[]','{}',true,false,12),
 ('company','next_followup','موعد المتابعة القادمة','date','[]','{}',true,false,13),
 ('company','rating','تقييم التعامل','select','["ممتاز","جيد","مقبول","ضعيف"]','{}',false,false,14),
 ('company','notes','ملاحظات','longtext','[]','{}',false,false,15),
 ('company','logo','الشعار','images','[]','{}',false,false,16),

 ('contact','company','الشركة','company','[]','{}',true,false,0),
 ('contact','job_title','المسمى الوظيفي','text','[]','{}',true,false,1),
 ('contact','email','البريد الإلكتروني','email','[]','{}',true,false,2),
 ('contact','phone','الهاتف','phone','[]','{}',false,false,3),
 ('contact','whatsapp','واتساب','phone','[]','{}',false,false,4),
 ('contact','wechat_id','WeChat ID','text','[]','{}',false,false,5),
 ('contact','wechat_qr','WeChat QR','images','[]','{}',false,false,6),
 ('contact','linkedin','LinkedIn','url','[]','{}',false,false,7),
 ('contact','language','اللغة','select','["العربية","الإنجليزية","الصينية","أخرى"]','{}',false,false,8),
 ('contact','notes','ملاحظات التواصل','longtext','[]','{}',false,false,9),

 ('market','market_kind','نوع السوق','select','["دولة","مدينة","منطقة صناعية","سوق متخصص","معرض تجاري","تجمع صناعي"]','{}',true,false,0),
 ('market','country','الدولة','country','[]','{}',true,false,1),
 ('market','city','المدينة','city','[]','{}',true,false,2),
 ('market','specialty','التخصص','text','[]','{}',true,false,3),
 ('market','notes','ملاحظات','longtext','[]','{}',false,false,4),

 ('source','url','الرابط','url','[]','{}',true,false,0),
 ('source','source_kind','نوع المصدر','select','["منصة تجارية","موقع مصنع","دليل شركات","معرض","مصدر حكومي","تقرير سوقي","مصدر إخباري","حساب تجاري","رابط منتج"]','{}',true,false,1),
 ('source','country','الدولة','country','[]','{}',true,false,2),
 ('source','language','اللغة','select','["العربية","الإنجليزية","الصينية","أخرى"]','{}',false,false,3),
 ('source','specialty','التخصص','text','[]','{}',false,false,4),
 ('source','usage','وصف الاستخدام','longtext','[]','{}',false,false,5),
 ('source','last_review','تاريخ آخر مراجعة','date','[]','{}',true,false,6),

 ('sourcing','sourcing_kind','نوع التوريد','select','["توريد استكشافي","توريد حسب الطلب","تطوير وتصنيع منتج"]','{}',true,false,0),
 ('sourcing','product','المنتج','product','[]','{}',true,false,1),
 ('sourcing','need','وصف الاحتياج','longtext','[]','{}',false,false,2),
 ('sourcing','specs','المواصفات المطلوبة','longtext','[]','{}',false,false,3),
 ('sourcing','quantity','الكمية','unit','[]','{}',true,false,4),
 ('sourcing','deadline_note','ملاحظات التوقيت','text','[]','{}',false,false,5),
 ('sourcing','target_market','السوق المستهدف','record','[]','{"target":"market"}',false,false,6),
 ('sourcing','budget','الميزانية التقديرية','money','[]','{"currency":"USD"}',false,true,7),
 ('sourcing','suppliers','الموردون المحتملون','company','[]','{"multi":true}',false,false,8),

 ('quotation','supplier','المورد','company','[]','{}',true,false,0),
 ('quotation','product','المنتج','product','[]','{}',true,false,1),
 ('quotation','sourcing','طلب التوريد','record','[]','{"target":"sourcing"}',false,false,2),
 ('quotation','model','الموديل','text','[]','{}',false,false,3),
 ('quotation','specs','المواصفات','longtext','[]','{}',false,false,4),
 ('quotation','quantity','الكمية','unit','[]','{}',true,false,5),
 ('quotation','moq','الحد الأدنى للطلب MOQ','decimal','[]','{}',true,false,6),
 ('quotation','unit_price','سعر الوحدة','money','[]','{"currency":"USD"}',true,true,7),
 ('quotation','total_price','إجمالي السعر','money','[]','{"currency":"USD"}',true,true,8),
 ('quotation','payment_terms','شروط الدفع','text','[]','{}',false,false,9),
 ('quotation','incoterm','Incoterms','select','["EXW","FCA","FAS","FOB","CFR","CIF","CPT","CIP","DAP","DPU","DDP"]','{}',true,false,10),
 ('quotation','incoterm_place','مكان التسليم المحدد','text','[]','{}',false,false,11),
 ('quotation','lead_time','مدة التصنيع (يوم)','int','[]','{}',true,false,12),
 ('quotation','valid_until','صلاحية العرض حتى','date','[]','{}',true,false,13),
 ('quotation','warranty','الضمان','text','[]','{}',false,false,14),
 ('quotation','customizable','قابل للتخصيص','bool','[]','{}',false,false,15),
 ('quotation','sample_cost','تكلفة العينة','money','[]','{"currency":"USD"}',false,true,16),
 ('quotation','shipping_cost','تكلفة الشحن','money','[]','{"currency":"USD"}',false,true,17),
 ('quotation','quote_date','تاريخ العرض','date','[]','{}',false,false,18),
 ('quotation','notes','ملاحظات','longtext','[]','{}',false,false,19),

 ('sample','supplier','المورد','company','[]','{}',true,false,0),
 ('sample','product','المنتج','product','[]','{}',true,false,1),
 ('sample','sourcing','طلب التوريد','record','[]','{"target":"sourcing"}',false,false,2),
 ('sample','requested_on','تاريخ الطلب','date','[]','{}',true,false,3),
 ('sample','received_on','تاريخ الاستلام','date','[]','{}',true,false,4),
 ('sample','cost','التكلفة','money','[]','{"currency":"USD"}',false,true,5),
 ('sample','result','نتيجة التقييم','longtext','[]','{}',false,false,6),

 ('request','from_department','القسم المرسل','department','[]','{}',true,false,0),
 ('request','to_department','القسم المستلم','department','[]','{}',true,false,1),
 ('request','requester','مقدم الطلب','user','[]','{}',true,false,2),
 ('request','description','وصف المطلوب','longtext','[]','{}',false,false,3),
 ('request','deliverables','المخرجات المطلوبة','longtext','[]','{}',false,false,4),
 ('request','result','نتيجة التنفيذ','longtext','[]','{}',false,false,5),

 ('task','description','الوصف','longtext','[]','{}',false,false,0),
 ('task','participants','المشاركون','user','[]','{"multi":true}',false,false,1),
 ('task','reviewer','المراجع','user','[]','{}',false,false,2),
 ('task','deliverables','المخرجات المطلوبة','longtext','[]','{}',false,false,3),

 ('note','body','النص','longtext','[]','{}',false,false,0)
) v(type_key, key, label, kind, options, config, in_table, sensitive, sort)
where not exists (select 1 from public.os_fields);

-- ───────────── records: one table, many types ─────────────
create table if not exists public.os_records (
  id           uuid primary key default gen_random_uuid(),
  workspace_id uuid not null default '00000000-0000-0000-0000-000000000001' references public.os_workspaces(id),
  type_key     text not null references public.os_types(key) on update cascade,
  code         text unique,
  title        text not null check (char_length(title) between 1 and 300),
  title_en     text not null default '',
  title_zh     text not null default '',
  status_id    uuid references public.os_statuses(id) on delete set null,
  owner_id     uuid references public.os_members(id) on delete set null,
  category_id  uuid references public.os_categories(id) on delete set null,
  priority     smallint not null default 2 check (priority between 1 and 4),
  start_at     timestamptz,
  due_at       timestamptz,
  image_url    text not null default '',
  data         jsonb not null default '{}'::jsonb,
  tags         text[] not null default '{}',
  search       text not null default '',
  archived_at  timestamptz,
  created_by   uuid references public.os_members(id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index if not exists os_records_type on public.os_records(type_key, archived_at);
create index if not exists os_records_owner on public.os_records(owner_id);
create index if not exists os_records_due on public.os_records(due_at);
create index if not exists os_records_search on public.os_records using gin (search gin_trgm_ops);

create table if not exists public.os_record_departments (
  record_id     uuid not null references public.os_records(id) on delete cascade,
  department_id uuid not null references public.os_departments(id) on delete cascade,
  primary key (record_id, department_id)
);
create index if not exists os_record_departments_dept on public.os_record_departments(department_id);

-- prices and costs live apart, readable only with the view_costs permission
create table if not exists public.os_record_secure (
  record_id  uuid primary key references public.os_records(id) on delete cascade,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.os_links (
  id         uuid primary key default gen_random_uuid(),
  from_id    uuid not null references public.os_records(id) on delete cascade,
  to_id      uuid not null references public.os_records(id) on delete cascade,
  kind       text not null default 'related' check (kind ~ '^[a-z_]{2,30}$'),
  created_by uuid references public.os_members(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (from_id, to_id, kind),
  check (from_id <> to_id)
);
create index if not exists os_links_to on public.os_links(to_id);

create table if not exists public.os_comments (
  id          uuid primary key default gen_random_uuid(),
  record_id   uuid not null references public.os_records(id) on delete cascade,
  author_id   uuid references public.os_members(id) on delete set null,
  kind        text not null default 'comment' check (kind in ('comment','call','email','whatsapp','wechat','meeting','note')),
  body        text not null check (char_length(body) between 1 and 20000),
  happened_at timestamptz not null default now(),
  created_at  timestamptz not null default now()
);
create index if not exists os_comments_record on public.os_comments(record_id);

create table if not exists public.os_files (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  path        text not null,
  mime        text not null default '',
  size        bigint not null default 0,
  kind        text not null default 'أخرى',
  version     int not null default 1,
  prev_id     uuid references public.os_files(id) on delete set null,
  tags        text[] not null default '{}',
  uploaded_by uuid references public.os_members(id) on delete set null,
  archived_at timestamptz,
  created_at  timestamptz not null default now()
);
create table if not exists public.os_file_links (
  id            uuid primary key default gen_random_uuid(),
  file_id       uuid not null references public.os_files(id) on delete cascade,
  record_id     uuid references public.os_records(id) on delete cascade,
  department_id uuid references public.os_departments(id) on delete cascade,
  created_at    timestamptz not null default now(),
  check (record_id is not null or department_id is not null)
);
create index if not exists os_file_links_record on public.os_file_links(record_id);

create table if not exists public.os_views (
  id            uuid primary key default gen_random_uuid(),
  type_key      text not null references public.os_types(key) on update cascade on delete cascade,
  department_id uuid references public.os_departments(id) on delete cascade,
  name          text not null,
  layout        text not null default 'table' check (layout in ('table','list','gallery','kanban','calendar','tree')),
  config        jsonb not null default '{}'::jsonb,
  owner_id      uuid references public.os_members(id) on delete cascade,
  shared        boolean not null default false,
  sort          int not null default 0,
  created_at    timestamptz not null default now()
);

create table if not exists public.os_activity (
  id            bigserial primary key,
  record_id     uuid references public.os_records(id) on delete set null,
  record_title  text not null default '',
  type_key      text,
  department_id uuid,
  actor_id      uuid,
  action        text not null,
  detail        jsonb not null default '{}'::jsonb,
  created_at    timestamptz not null default now()
);
create index if not exists os_activity_record on public.os_activity(record_id, created_at desc);
create index if not exists os_activity_time on public.os_activity(created_at desc);

create table if not exists public.os_notifications (
  id         uuid primary key default gen_random_uuid(),
  member_id  uuid not null references public.os_members(id) on delete cascade,
  kind       text not null,
  record_id  uuid references public.os_records(id) on delete cascade,
  title      text not null default '',
  body       text not null default '',
  read_at    timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists os_notifications_member on public.os_notifications(member_id, read_at);

drop trigger if exists os_categories_cascade on public.os_categories;
create trigger os_categories_cascade after update on public.os_categories for each row execute function public.os_categories_cascade();

-- ───────────── record visibility ─────────────
create or replace function public.os_record_visible(rid uuid) returns boolean language sql stable security definer set search_path = public as $$
  select os_is_member() and (
    os_can('view_all_departments')
    or exists (select 1 from os_records r where r.id = rid and (r.owner_id = os_me() or r.created_by = os_me()))
    or not exists (select 1 from os_record_departments where record_id = rid)
    or exists (select 1 from os_record_departments rd where rd.record_id = rid and os_dept_visible(rd.department_id)))
$$;

-- ───────────── record triggers: code, search, guards, activity, notifications ─────────────
create or replace function public.os_records_before() returns trigger language plpgsql security definer set search_path = public as $$
declare n int; pfx text; closed_needs boolean;
begin
  if tg_op = 'INSERT' then
    if new.code is null then
      insert into os_counters (type_key, n) values (new.type_key, 1)
        on conflict (type_key) do update set n = os_counters.n + 1 returning os_counters.n into n;
      select prefix into pfx from os_types where key = new.type_key;
      new.code := pfx || '-' || lpad(n::text, 4, '0');
    end if;
    if new.created_by is null then new.created_by := os_me(); end if;
  else
    new.code := old.code; new.created_by := old.created_by; new.created_at := old.created_at; new.type_key := old.type_key;
    if (new.archived_at is distinct from old.archived_at) and not os_can('archive') and old.created_by is distinct from os_me() and auth.uid() is not null then
      raise exception 'لا تملك صلاحية الأرشفة' using errcode = '42501';
    end if;
  end if;
  if new.status_id is not null and (tg_op = 'INSERT' or new.status_id is distinct from old.status_id) and auth.uid() is not null then
    select needs_approval into closed_needs from os_statuses where id = new.status_id;
    if coalesce(closed_needs, false) and not os_can('approve') then
      raise exception 'هذه الحالة تحتاج صلاحية الاعتماد' using errcode = '42501';
    end if;
  end if;
  new.search := lower(concat_ws(' ', new.code, new.title, new.title_en, new.title_zh, new.data::text, array_to_string(new.tags, ' ')));
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists os_records_before on public.os_records;
create trigger os_records_before before insert or update on public.os_records for each row execute function public.os_records_before();

create or replace function public.os_log(rid uuid, act text, det jsonb) returns void language plpgsql security definer set search_path = public as $$
declare r os_records;
begin
  select * into r from os_records where id = rid;
  insert into os_activity (record_id, record_title, type_key, department_id, actor_id, action, detail)
  values (rid, coalesce(r.title, ''), r.type_key, (select department_id from os_record_departments where record_id = rid limit 1), os_me(), act, coalesce(det, '{}'::jsonb));
end $$;

create or replace function public.os_records_after() returns trigger language plpgsql security definer set search_path = public as $$
declare ks text[];
begin
  if tg_op = 'INSERT' then
    perform os_log(new.id, 'create', jsonb_build_object('code', new.code));
  else
    if new.status_id is distinct from old.status_id then
      perform os_log(new.id, 'status', jsonb_build_object('from', (select name from os_statuses where id = old.status_id), 'to', (select name from os_statuses where id = new.status_id),
        'approval', coalesce((select needs_approval from os_statuses where id = new.status_id), false)));
    end if;
    if new.owner_id is distinct from old.owner_id then
      perform os_log(new.id, 'owner', jsonb_build_object('from', (select name from os_members where id = old.owner_id), 'to', (select name from os_members where id = new.owner_id)));
    end if;
    if new.category_id is distinct from old.category_id then
      perform os_log(new.id, 'move', jsonb_build_object('from', (select name from os_categories where id = old.category_id), 'to', (select name from os_categories where id = new.category_id)));
    end if;
    if new.archived_at is distinct from old.archived_at then
      perform os_log(new.id, case when new.archived_at is null then 'restore' else 'archive' end, '{}'::jsonb);
    end if;
    select array_agg(k) into ks from (
      select key k from jsonb_each(new.data) n where n.value is distinct from (old.data -> n.key)
      union select key from jsonb_each(old.data) o where not new.data ? o.key) d;
    if ks is not null or new.title is distinct from old.title or new.title_en is distinct from old.title_en or new.title_zh is distinct from old.title_zh
       or new.priority is distinct from old.priority or new.due_at is distinct from old.due_at or new.start_at is distinct from old.start_at or new.tags is distinct from old.tags then
      perform os_log(new.id, 'update', jsonb_build_object('fields', coalesce(to_jsonb(ks), '[]'::jsonb)));
    end if;
  end if;
  if new.owner_id is not null and (tg_op = 'INSERT' or new.owner_id is distinct from old.owner_id) and new.owner_id is distinct from os_me() then
    insert into os_notifications (member_id, kind, record_id, title, body)
    values (new.owner_id, 'assigned', new.id, new.title, 'تم تعيينك مسؤولًا عن ' || new.code);
  end if;
  return new;
end $$;
drop trigger if exists os_records_after on public.os_records;
create trigger os_records_after after insert or update on public.os_records for each row execute function public.os_records_after();

create or replace function public.os_secure_after() returns trigger language plpgsql security definer set search_path = public as $$
declare ks text[];
begin
  if tg_op = 'UPDATE' then
    select array_agg(k) into ks from (select key k from jsonb_each(new.data) n where n.value is distinct from (old.data -> n.key)) d;
    if ks is null then return new; end if;
  else
    select array_agg(key) into ks from jsonb_each(new.data);
    if ks is null then return new; end if;
  end if;
  perform os_log(new.record_id, 'update_costs', jsonb_build_object('fields', to_jsonb(ks)));   -- keys only, never the values
  return new;
end $$;
drop trigger if exists os_secure_after on public.os_record_secure;
create trigger os_secure_after after insert or update on public.os_record_secure for each row execute function public.os_secure_after();

-- task dependencies may not loop back on themselves
create or replace function public.os_links_guard() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.kind in ('depends_on', 'subtask') and exists (
    with recursive chain as (select to_id from os_links where from_id = new.to_id and kind = new.kind
                             union select l.to_id from os_links l join chain c on l.from_id = c.to_id and l.kind = new.kind)
    select 1 from chain where to_id = new.from_id) then
    raise exception 'هذا الربط يصنع حلقة مغلقة' using errcode = '23514';
  end if;
  if new.created_by is null then new.created_by := os_me(); end if;
  return new;
end $$;
drop trigger if exists os_links_guard on public.os_links;
create trigger os_links_guard before insert on public.os_links for each row execute function public.os_links_guard();

create or replace function public.os_links_log() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    perform os_log(new.from_id, 'link', jsonb_build_object('kind', new.kind, 'to', (select title from os_records where id = new.to_id), 'to_id', new.to_id));
    return new;
  end if;
  if exists (select 1 from os_records where id = old.from_id) then
    perform os_log(old.from_id, 'unlink', jsonb_build_object('kind', old.kind, 'to', (select title from os_records where id = old.to_id), 'to_id', old.to_id));
  end if;
  return old;
end $$;
drop trigger if exists os_links_log on public.os_links;
create trigger os_links_log after insert or delete on public.os_links for each row execute function public.os_links_log();

create or replace function public.os_file_links_log() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.record_id is not null then
    perform os_log(new.record_id, 'file', jsonb_build_object('file', (select name from os_files where id = new.file_id)));
  end if;
  return new;
end $$;
drop trigger if exists os_file_links_log on public.os_file_links;
create trigger os_file_links_log after insert on public.os_file_links for each row execute function public.os_file_links_log();

create or replace function public.os_comments_after() returns trigger language plpgsql security definer set search_path = public as $$
declare r os_records;
begin
  select * into r from os_records where id = new.record_id;
  if r.owner_id is not null and r.owner_id is distinct from new.author_id then
    insert into os_notifications (member_id, kind, record_id, title, body) values (r.owner_id, 'comment', r.id, r.title, left(new.body, 160));
  end if;
  return new;
end $$;
drop trigger if exists os_comments_after on public.os_comments;
create trigger os_comments_after after insert on public.os_comments for each row execute function public.os_comments_after();

-- members cannot raise their own role or switch themselves back on
create or replace function public.os_members_guard() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return new; end if;
  -- binding a pending invitation to the signed-in user who owns that email
  if old.user_id is null and new.user_id = auth.uid() and lower(old.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
     and new.role = old.role and new.active = old.active and new.email = old.email then return new; end if;
  if (new.role is distinct from old.role or new.active is distinct from old.active or new.email is distinct from old.email or new.user_id is distinct from old.user_id) and not os_can('manage_team') then
    raise exception 'لا تملك صلاحية إدارة الفريق' using errcode = '42501';
  end if;
  if (new.role = 'owner' or old.role = 'owner') and new.role is distinct from old.role and os_role() <> 'owner' then
    raise exception 'دور المالك يغيّره المالك فقط' using errcode = '42501';
  end if;
  return new;
end $$;
drop trigger if exists os_members_guard on public.os_members;
create trigger os_members_guard before update on public.os_members for each row execute function public.os_members_guard();

create or replace function public.os_touch() returns trigger language plpgsql as $$ begin new.updated_at := now(); return new; end $$;
drop trigger if exists os_departments_touch on public.os_departments;
create trigger os_departments_touch before update on public.os_departments for each row execute function public.os_touch();

-- ───────────── row level security ─────────────
alter table public.os_workspaces         enable row level security;
alter table public.os_roles              enable row level security;
alter table public.os_members            enable row level security;
alter table public.os_departments        enable row level security;
alter table public.os_department_members enable row level security;
alter table public.os_types              enable row level security;
alter table public.os_counters           enable row level security;
alter table public.os_statuses           enable row level security;
alter table public.os_categories         enable row level security;
alter table public.os_fields             enable row level security;
alter table public.os_records            enable row level security;
alter table public.os_record_departments enable row level security;
alter table public.os_record_secure      enable row level security;
alter table public.os_links              enable row level security;
alter table public.os_comments           enable row level security;
alter table public.os_files              enable row level security;
alter table public.os_file_links         enable row level security;
alter table public.os_views              enable row level security;
alter table public.os_activity           enable row level security;
alter table public.os_notifications      enable row level security;

do $$ declare t text; begin
  foreach t in array array['os_workspaces','os_roles','os_members','os_departments','os_department_members','os_types','os_statuses','os_categories','os_fields','os_records','os_record_departments','os_record_secure','os_links','os_comments','os_files','os_file_links','os_views','os_activity','os_notifications'] loop
    execute format('drop policy if exists "%1$s read" on public.%1$I', t);
    execute format('drop policy if exists "%1$s insert" on public.%1$I', t);
    execute format('drop policy if exists "%1$s update" on public.%1$I', t);
    execute format('drop policy if exists "%1$s delete" on public.%1$I', t);
  end loop;
end $$;

create policy "os_workspaces read" on public.os_workspaces for select to authenticated using (os_is_member());
create policy "os_workspaces update" on public.os_workspaces for update to authenticated using (os_can('manage_settings'));

create policy "os_roles read" on public.os_roles for select to authenticated using (os_is_member());
create policy "os_roles update" on public.os_roles for update to authenticated using (os_role() = 'owner') with check (os_role() = 'owner');

create policy "os_members read" on public.os_members for select to authenticated using (os_is_member());
create policy "os_members insert" on public.os_members for insert to authenticated with check (os_can('manage_team') and (role <> 'owner' or os_role() = 'owner'));
create policy "os_members update" on public.os_members for update to authenticated using (os_can('manage_team') or user_id = auth.uid());
create policy "os_members delete" on public.os_members for delete to authenticated using (os_can('manage_team') and role <> 'owner');

create policy "os_departments read" on public.os_departments for select to authenticated using (os_is_member() and os_dept_visible(id));
create policy "os_departments insert" on public.os_departments for insert to authenticated with check (os_can('manage_settings'));
create policy "os_departments update" on public.os_departments for update to authenticated using (os_can('manage_settings') or os_dept_manager(id));
create policy "os_departments delete" on public.os_departments for delete to authenticated using (os_role() = 'owner');

create policy "os_department_members read" on public.os_department_members for select to authenticated using (os_is_member());
create policy "os_department_members insert" on public.os_department_members for insert to authenticated with check (os_can('manage_team') or os_can('manage_settings') or os_dept_manager(department_id));
create policy "os_department_members update" on public.os_department_members for update to authenticated using (os_can('manage_team') or os_can('manage_settings') or os_dept_manager(department_id));
create policy "os_department_members delete" on public.os_department_members for delete to authenticated using (os_can('manage_team') or os_can('manage_settings') or os_dept_manager(department_id));

create policy "os_types read" on public.os_types for select to authenticated using (os_is_member());
create policy "os_types insert" on public.os_types for insert to authenticated with check (os_can('manage_settings'));
create policy "os_types update" on public.os_types for update to authenticated using (os_can('manage_settings'));

create policy "os_statuses read" on public.os_statuses for select to authenticated using (os_is_member());
create policy "os_statuses insert" on public.os_statuses for insert to authenticated with check (os_can('manage_settings'));
create policy "os_statuses update" on public.os_statuses for update to authenticated using (os_can('manage_settings'));
create policy "os_statuses delete" on public.os_statuses for delete to authenticated using (os_can('manage_settings'));

create policy "os_categories read" on public.os_categories for select to authenticated using (os_is_member() and os_dept_visible(department_id));
create policy "os_categories insert" on public.os_categories for insert to authenticated with check (os_can('manage_categories'));
create policy "os_categories update" on public.os_categories for update to authenticated using (os_can('manage_categories'));

create policy "os_fields read" on public.os_fields for select to authenticated using (os_is_member());
create policy "os_fields insert" on public.os_fields for insert to authenticated with check (os_can('manage_fields'));
create policy "os_fields update" on public.os_fields for update to authenticated using (os_can('manage_fields'));

create policy "os_records read" on public.os_records for select to authenticated using (os_record_visible(id));
create policy "os_records insert" on public.os_records for insert to authenticated with check (os_can('create'));
create policy "os_records update" on public.os_records for update to authenticated using (os_record_visible(id) and (os_can('edit') or owner_id = os_me() or created_by = os_me()));
create policy "os_records delete" on public.os_records for delete to authenticated using (os_role() in ('owner', 'admin'));

create policy "os_record_departments read" on public.os_record_departments for select to authenticated using (os_is_member());
create policy "os_record_departments insert" on public.os_record_departments for insert to authenticated with check (os_can('create') or os_can('edit'));
create policy "os_record_departments delete" on public.os_record_departments for delete to authenticated using (os_can('edit'));

create policy "os_record_secure read" on public.os_record_secure for select to authenticated using (os_can('view_costs') and os_record_visible(record_id));
create policy "os_record_secure insert" on public.os_record_secure for insert to authenticated with check (os_can('view_costs'));
create policy "os_record_secure update" on public.os_record_secure for update to authenticated using (os_can('view_costs') and os_record_visible(record_id));

create policy "os_links read" on public.os_links for select to authenticated using (os_record_visible(from_id) and os_record_visible(to_id));
create policy "os_links insert" on public.os_links for insert to authenticated with check (os_can('create') or os_can('edit'));
create policy "os_links delete" on public.os_links for delete to authenticated using (os_can('edit') or created_by = os_me());

create policy "os_comments read" on public.os_comments for select to authenticated using (os_record_visible(record_id));
create policy "os_comments insert" on public.os_comments for insert to authenticated with check (os_record_visible(record_id) and author_id = os_me());
create policy "os_comments update" on public.os_comments for update to authenticated using (author_id = os_me());
create policy "os_comments delete" on public.os_comments for delete to authenticated using (author_id = os_me() or os_role() in ('owner', 'admin'));

create policy "os_files read" on public.os_files for select to authenticated using (os_is_member());
create policy "os_files insert" on public.os_files for insert to authenticated with check (os_can('create'));
create policy "os_files update" on public.os_files for update to authenticated using (os_can('edit') or uploaded_by = os_me());

create policy "os_file_links read" on public.os_file_links for select to authenticated using (os_is_member() and (record_id is null or os_record_visible(record_id)));
create policy "os_file_links insert" on public.os_file_links for insert to authenticated with check (os_can('create') or os_can('edit'));
create policy "os_file_links delete" on public.os_file_links for delete to authenticated using (os_can('edit'));

create policy "os_views read" on public.os_views for select to authenticated using (os_is_member() and (shared or owner_id = os_me()));
create policy "os_views insert" on public.os_views for insert to authenticated with check (os_is_member() and owner_id = os_me());
create policy "os_views update" on public.os_views for update to authenticated using (owner_id = os_me() or (shared and os_can('manage_settings')));
create policy "os_views delete" on public.os_views for delete to authenticated using (owner_id = os_me() or (shared and os_can('manage_settings')));

create policy "os_activity read" on public.os_activity for select to authenticated using (os_is_member() and (record_id is null or os_record_visible(record_id)));

create policy "os_notifications read" on public.os_notifications for select to authenticated using (member_id = os_me());
create policy "os_notifications update" on public.os_notifications for update to authenticated using (member_id = os_me());

-- table privileges (RLS above decides which rows)
revoke all on public.os_workspaces, public.os_roles, public.os_members, public.os_departments, public.os_department_members, public.os_types, public.os_counters,
  public.os_statuses, public.os_categories, public.os_fields, public.os_records, public.os_record_departments, public.os_record_secure, public.os_links,
  public.os_comments, public.os_files, public.os_file_links, public.os_views, public.os_activity, public.os_notifications from anon;
grant select, insert, update, delete on public.os_workspaces, public.os_roles, public.os_members, public.os_departments, public.os_department_members, public.os_types,
  public.os_statuses, public.os_categories, public.os_fields, public.os_records, public.os_record_departments, public.os_record_secure, public.os_links,
  public.os_comments, public.os_files, public.os_file_links, public.os_views, public.os_notifications to authenticated;
grant select on public.os_activity to authenticated;
grant usage, select on sequence public.os_activity_id_seq to authenticated;
grant execute on function public.os_link_me(), public.os_can(text), public.os_me(), public.os_role(), public.os_is_member() to authenticated;

-- ───────────── private file storage ─────────────
insert into storage.buckets (id, name, public) values ('os-files', 'os-files', false) on conflict (id) do nothing;
drop policy if exists "os files: members read" on storage.objects;
create policy "os files: members read" on storage.objects for select to authenticated using (bucket_id = 'os-files' and public.os_is_member());
drop policy if exists "os files: members upload" on storage.objects;
create policy "os files: members upload" on storage.objects for insert to authenticated with check (bucket_id = 'os-files' and public.os_can('create'));
drop policy if exists "os files: editors delete" on storage.objects;
create policy "os files: editors delete" on storage.objects for delete to authenticated using (bucket_id = 'os-files' and public.os_can('archive'));

notify pgrst, 'reload schema';
