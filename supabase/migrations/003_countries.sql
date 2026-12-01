-- عالم القهوة: coffee map data in the database, kept fresh automatically from USDA.
-- Run once in Supabase > SQL Editor (safe to run again; existing rows are kept).

create table if not exists public.countries (
  id          text primary key,              -- ISO 3166 numeric code (matches the map shapes)
  iso3        text not null unique,          -- ISO alpha-3, used to match USDA data
  ar          text not null,
  en          text not null,
  aliases     text not null default '',
  region      text not null default '',
  bags        numeric,                       -- production, million 60-kg bags
  season      text,                          -- e.g. 2025/26
  source      text,
  bags_locked boolean not null default false,-- true = keep my manual number, skip automatic updates
  species     text not null default '',
  harvest_text text not null default '',
  process     text not null default '',
  areas       text[] not null default '{}',
  crops       text[] not null default '{}',
  notes       text[] not null default '{}',
  fact        text not null default '',
  harvest     jsonb,                         -- {"main":[months], "second":[months]}
  updated_at  timestamptz not null default now()
);
alter table public.countries enable row level security;
drop policy if exists "countries: public read" on public.countries;
create policy "countries: public read" on public.countries for select using (true);
drop policy if exists "countries: admins write" on public.countries;
create policy "countries: admins write" on public.countries for all to authenticated using (public.is_admin()) with check (public.is_admin());
grant select on public.countries to anon, authenticated;
grant insert, update, delete on public.countries to authenticated;
drop trigger if exists countries_touch on public.countries;
create trigger countries_touch before update on public.countries for each row execute function public.touch_updated_at();

create table if not exists public.data_meta (
  key        text primary key,
  value      jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.data_meta enable row level security;
drop policy if exists "data_meta: public read" on public.data_meta;
create policy "data_meta: public read" on public.data_meta for select using (true);
drop policy if exists "data_meta: admins write" on public.data_meta;
create policy "data_meta: admins write" on public.data_meta for all to authenticated using (public.is_admin()) with check (public.is_admin());
grant select on public.data_meta to anon, authenticated;
grant insert, update, delete on public.data_meta to authenticated;

insert into public.countries (id, iso3, ar, en, aliases, region, bags, season, source, species, harvest_text, process, areas, crops, notes, fact, harvest) values
  ('076','BRA','البرازيل','Brazil','brasil','أمريكا الجنوبية',65.3,'2024/25','USDA (عبر مصادر ثانوية)','أرابيكا وروبوستا (كونيلون)','مايو إلى سبتمبر','طبيعية وشبه مغسولة',array['ميناس جيرايس','ساو باولو','إسبيريتو سانتو','باهيا']::text[],array['بوربون','موندو نوفو','كاتواي']::text[],array['شوكولاتة','مكسرات','كراميل']::text[],'أكبر منتج ومصدّر للبن في العالم، ومزارعه الواسعة تسمح بالحصاد الآلي في مناطق كثيرة.','{"main": [5, 6, 7, 8, 9], "second": []}'::jsonb),
  ('704','VNM','فيتنام','Vietnam','viet nam','آسيا',29,'2024/25','USDA (عبر مصادر ثانوية)','روبوستا غالبًا، وقليل من الأرابيكا','أكتوبر إلى يناير','طبيعية غالبًا',array['المرتفعات الوسطى','داك لاك','لام دونغ','سون لا']::text[],array['روبوستا','كاتيمور']::text[],array['قوام ثقيل','كاكاو','مرارة واضحة']::text[],'أكبر منتج للروبوستا في العالم، وهي أساس القهوة الفيتنامية بالحليب المكثّف.','{"main": [10, 11, 12, 1], "second": []}'::jsonb),
  ('170','COL','كولومبيا','Colombia','','أمريكا الجنوبية',14.8,'2024/25','USDA (عبر مصادر ثانوية)','أرابيكا','رئيسي أكتوبر إلى يناير، وثانوي أبريل إلى يونيو','مغسولة',array['هويلا','أنتيوكيا','كالداس','نارينيو','كاوكا']::text[],array['كاستيو','كاتورا','تيبيكا','كولومبيا']::text[],array['كراميل','فواكه حمراء','حموضة متوازنة']::text[],'منطقة «محور القهوة» في كولومبيا مدرجة في قائمة اليونسكو للتراث العالمي.','{"main": [10, 11, 12, 1], "second": [4, 5, 6]}'::jsonb),
  ('231','ETH','إثيوبيا','Ethiopia','الحبشة','أفريقيا',11.1,'2024/25','USDA (عبر مصادر ثانوية)','أرابيكا','أكتوبر إلى يناير','مغسولة وطبيعية',array['يرغاتشيفي','سيدامو','غوجي','هرر','ليمو']::text[],array['سلالات محلية (هيرلوم)']::text[],array['ياسمين وزهور','توت','حمضيات']::text[],'الموطن الأصلي لنبتة الأرابيكا، ويُستهلك جزء كبير من إنتاجها داخل البلد في مراسم القهوة.','{"main": [10, 11, 12, 1], "second": []}'::jsonb),
  ('360','IDN','إندونيسيا','Indonesia','سومطرة جاوة','آسيا',10.7,'2024/25','USDA (عبر مصادر ثانوية)','روبوستا غالبًا وأرابيكا','يختلف حسب الجزيرة','التقشير الرطب (جيلينغ باساه)',array['سومطرة','جاوة','سولاويسي','بالي']::text[],array['روبوستا','تيم تيم','أتيانغ']::text[],array['ترابي','أعشاب','قوام ثقيل']::text[],'طريقة التقشير الرطب تعطي قهوة سومطرة طابعها الترابي المعروف.',null),
  ('800','UGA','أوغندا','Uganda','','أفريقيا',6.7,'2024/25','USDA (عبر مصادر ثانوية)','روبوستا غالبًا، وأرابيكا من جبل إلغون','أكتوبر إلى فبراير، ومحصول ثانوي','طبيعية ومغسولة',array['حوض بحيرة فيكتوريا','جبل إلغون','رونزوري']::text[],array['روبوستا','SL14','SL28']::text[],array['شوكولاتة داكنة','قوام','توابل']::text[],'الروبوستا تنمو برّيًا في غاباتها، والقهوة من أهم صادراتها.','{"main": [10, 11, 12, 1, 2], "second": []}'::jsonb),
  ('356','IND','الهند','India','','آسيا',6.2,'2024/25','USDA (عبر مصادر ثانوية)','روبوستا وأرابيكا','نوفمبر إلى فبراير','مغسولة وطبيعية، ومونسون مالابار',array['كارناتاكا','كيرالا','تاميل نادو']::text[],array['S795','كاتورا','روبوستا']::text[],array['توابل','شوكولاتة','حموضة منخفضة']::text[],'تُزرع غالبًا تحت ظل الأشجار بجانب التوابل، و«مونسون مالابار» يُعرّض للرياح الموسمية.','{"main": [11, 12, 1, 2], "second": []}'::jsonb),
  ('340','HND','هندوراس','Honduras','الهندوراس','أمريكا الوسطى',5,'2024/25','USDA (عبر مصادر ثانوية)','أرابيكا','نوفمبر إلى أبريل','مغسولة',array['كوبان','أوباتاكا','مونتيسيلوس','ماركالا']::text[],array['كاتواي','ليمبيرا','بارايينيما']::text[],array['كراميل','فواكه استوائية','حلاوة']::text[],'أكبر منتج للقهوة في أمريكا الوسطى.','{"main": [11, 12, 1, 2, 3, 4], "second": []}'::jsonb),
  ('604','PER','البيرو','Peru','بيرو','أمريكا الجنوبية',3.7,'2024/25','USDA (عبر مصادر ثانوية)','أرابيكا','مايو إلى سبتمبر','مغسولة',array['كاخامركا','خونين','سان مارتين','كوسكو']::text[],array['تيبيكا','كاتورا','بوربون']::text[],array['مكسرات','ناعم','حموضة خفيفة']::text[],'من أكبر مصدّري القهوة العضوية في العالم.','{"main": [5, 6, 7, 8, 9], "second": []}'::jsonb),
  ('484','MEX','المكسيك','Mexico','','أمريكا الشمالية',null,null,null,'أرابيكا غالبًا','نوفمبر إلى مارس','مغسولة',array['تشياباس','فيراكروز','أواكساكا','بويبلا']::text[],array['تيبيكا','بوربون','كاتورا']::text[],array['شوكولاتة','مكسرات','خفيف']::text[],'تشياباس على حدود غواتيمالا أكبر ولاية منتجة فيها.','{"main": [11, 12, 1, 2, 3], "second": []}'::jsonb),
  ('320','GTM','غواتيمالا','Guatemala','','أمريكا الوسطى',null,null,null,'أرابيكا','ديسمبر إلى مارس','مغسولة',array['أنتيغوا','هويهويتينانغو','أتيتلان','كوبان']::text[],array['بوربون','كاتورا','كاتواي']::text[],array['شوكولاتة','توابل','حموضة مشرقة']::text[],'التربة البركانية في أنتيغوا وأتيتلان من أسباب شهرة قهوتها.','{"main": [12, 1, 2, 3], "second": []}'::jsonb),
  ('558','NIC','نيكاراغوا','Nicaragua','','أمريكا الوسطى',null,null,null,'أرابيكا','نوفمبر إلى مارس','مغسولة',array['جينوتيغا','ماتاغالبا','نويفا سيغوفيا']::text[],array['كاتورا','بوربون','ماراغوجيبي']::text[],array['كاكاو','فواكه','حلاوة']::text[],'معظم القهوة تُزرع في مرتفعات الشمال تحت الظل.','{"main": [11, 12, 1, 2, 3], "second": []}'::jsonb),
  ('404','KEN','كينيا','Kenya','','أفريقيا',null,null,null,'أرابيكا','رئيسي أكتوبر إلى ديسمبر، وثانوي يونيو إلى أغسطس','مغسولة',array['نييري','كيريناغا','كيامبو','مورانغا']::text[],array['SL28','SL34','روورو 11','باتيان']::text[],array['كشمش أسود','حمضيات','حموضة عالية']::text[],'تُصنَّف حبوبها بالأحرف حسب الحجم مثل AA وAB.','{"main": [10, 11, 12], "second": [6, 7, 8]}'::jsonb),
  ('887','YEM','اليمن','Yemen','موكا مخا','آسيا (شبه الجزيرة العربية)',null,null,null,'أرابيكا','أكتوبر إلى ديسمبر','طبيعية، وتجفيف على الأسطح',array['حراز','بني مطر','حيمة','يافع']::text[],array['سلالات يمنية محلية']::text[],array['فواكه مجففة','نبيذي','توابل']::text[],'ميناء المخا أعطى اسمه لكلمة «موكا»، ومنه انتشرت تجارة القهوة إلى العالم.','{"main": [10, 11, 12], "second": []}'::jsonb),
  ('682','SAU','السعودية','Saudi Arabia','جازان خولاني','آسيا (شبه الجزيرة العربية)',null,null,null,'أرابيكا (البن الخولاني)','الخريف والشتاء','طبيعية',array['جازان','عسير','الباحة']::text[],array['الخولاني']::text[],array['فواكه','توابل','حلاوة']::text[],'معارف وممارسات زراعة البن الخولاني مدرجة في قائمة اليونسكو للتراث غير المادي.',null),
  ('188','CRI','كوستاريكا','Costa Rica','','أمريكا الوسطى',null,null,null,'أرابيكا','نوفمبر إلى مارس','مغسولة وعسلية',array['تاراسو','الوادي الأوسط','الوادي الغربي']::text[],array['كاتورا','كاتواي','فيلا سارتشي']::text[],array['عسل','حمضيات','نظيف']::text[],'من أشهر الدول في المعالجة العسلية بدرجاتها.','{"main": [11, 12, 1, 2, 3], "second": []}'::jsonb),
  ('834','TZA','تنزانيا','Tanzania','','أفريقيا',null,null,null,'أرابيكا وروبوستا','يوليو إلى ديسمبر','مغسولة',array['كليمنجارو','أروشا','مبيا']::text[],array['بوربون','كينت','N39']::text[],array['فواكه','حمضيات','قوام متوسط']::text[],'مشهورة بحبوب «البيبري» المستديرة.','{"main": [7, 8, 9, 10, 11, 12], "second": []}'::jsonb),
  ('646','RWA','رواندا','Rwanda','','أفريقيا',null,null,null,'أرابيكا','مارس إلى يوليو','مغسولة',array['نياماشيكي','هوي','روتسيرو']::text[],array['بوربون']::text[],array['فواكه حمراء','شاي','زهور']::text[],'تنتشر فيها محطات غسيل صغيرة تخدم مزارعين صغارًا.','{"main": [3, 4, 5, 6, 7], "second": []}'::jsonb),
  ('108','BDI','بوروندي','Burundi','','أفريقيا',null,null,null,'أرابيكا','مارس إلى يوليو','مغسولة وطبيعية',array['كايانزا','نغوزي','موينغا']::text[],array['بوربون']::text[],array['توت','حمضيات','حلاوة']::text[],'معظم إنتاجها من مزارع عائلية صغيرة جدًا.','{"main": [3, 4, 5, 6, 7], "second": []}'::jsonb),
  ('591','PAN','بنما','Panama','','أمريكا الوسطى',null,null,null,'أرابيكا','ديسمبر إلى مارس','مغسولة وطبيعية',array['بوكيتي','فولكان','رينيسيمينتو']::text[],array['جيشا','كاتورا','تيبيكا']::text[],array['ياسمين','برغموت','فواكه استوائية']::text[],'قهوة جيشا من بوكيتي من أغلى أنواع القهوة في المزادات.','{"main": [12, 1, 2, 3], "second": []}'::jsonb),
  ('222','SLV','السلفادور','El Salvador','','أمريكا الوسطى',null,null,null,'أرابيكا','نوفمبر إلى مارس','مغسولة وعسلية',array['أباناكا-إيلاماتيبيك','ألوتيبيك-ميتابان']::text[],array['بوربون','باكاس','باكامارا']::text[],array['كراميل','شوكولاتة','حلاوة']::text[],'سلالة باكامارا هجين طُوّر فيها.','{"main": [11, 12, 1, 2, 3], "second": []}'::jsonb),
  ('598','PNG','بابوا غينيا الجديدة','Papua New Guinea','png','أوقيانوسيا',null,null,null,'أرابيكا','أبريل إلى سبتمبر','مغسولة',array['المرتفعات الشرقية','المرتفعات الغربية','جيواكا']::text[],array['تيبيكا','بوربون','أروشا']::text[],array['فواكه','أعشاب','حموضة متوسطة']::text[],'معظم القهوة تأتي من حدائق منزلية صغيرة في المرتفعات.','{"main": [4, 5, 6, 7, 8, 9], "second": []}'::jsonb),
  ('156','CHN','الصين','China','يونان','آسيا',null,null,null,'أرابيكا غالبًا','نوفمبر إلى مارس','مغسولة وطبيعية',array['يونان (بوير، باوشان)']::text[],array['كاتيمور']::text[],array['مكسرات','حلاوة','قوام خفيف']::text[],'يونان تنتج الغالبية العظمى من قهوة الصين.','{"main": [11, 12, 1, 2, 3], "second": []}'::jsonb),
  ('384','CIV','ساحل العاج','Côte d''Ivoire','كوت ديفوار ivory coast','أفريقيا',null,null,null,'روبوستا','نوفمبر إلى مارس','طبيعية',array['الجنوب الغربي','الوسط الغربي']::text[],array['روبوستا']::text[],array['قوام ثقيل','مرارة','ترابي']::text[],'كانت من أكبر منتجي الروبوستا في أفريقيا.','{"main": [11, 12, 1, 2, 3], "second": []}'::jsonb),
  ('388','JAM','جامايكا','Jamaica','بلو ماونتن','الكاريبي',null,null,null,'أرابيكا','سبتمبر إلى مارس','مغسولة',array['جبال بلو ماونتن']::text[],array['تيبيكا']::text[],array['ناعم','حلاوة','مرارة خفيفة']::text[],'اسم «جامايكا بلو ماونتن» محمي ولا يُطلق إلا على قهوة من تلك الجبال.','{"main": [9, 10, 11, 12, 1, 2, 3], "second": []}'::jsonb)
on conflict (id) do nothing;
