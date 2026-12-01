-- عالم القهوة: database schema for Supabase.
-- Run once in Supabase > SQL Editor > New query > paste > Run.
-- Before running, the admin email below is alcoffeeworld@gmail.com; change it if you log in with another address.

create extension if not exists pgcrypto;

-- Who may use the admin dashboard
create table if not exists public.admins (
  email text primary key
);
alter table public.admins enable row level security;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where email = lower(coalesce(auth.jwt() ->> 'email', '')));
$$;

-- News and stories
create table if not exists public.news (
  id           uuid primary key default gen_random_uuid(),
  title        text not null check (char_length(title) between 3 and 200),
  category     text not null default 'أخبار',
  excerpt      text not null default '' check (char_length(excerpt) <= 400),
  body         text not null default '',
  cover_url    text,
  cover_alt    text,
  author       text,
  status       text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz not null default now(),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index if not exists news_published_idx on public.news (status, published_at desc);

create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;
drop trigger if exists news_touch on public.news;
create trigger news_touch before update on public.news for each row execute function public.touch_updated_at();

alter table public.news enable row level security;
drop policy if exists "news: public reads published" on public.news;
create policy "news: public reads published" on public.news for select
  using ((status = 'published' and published_at <= now()) or public.is_admin());
drop policy if exists "news: admins write" on public.news;
create policy "news: admins write" on public.news for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Contact form messages (visitors can send, only admins can read)
create table if not exists public.messages (
  id         uuid primary key default gen_random_uuid(),
  purpose    text not null check (purpose in ('supply', 'export', 'content')),
  name       text not null check (char_length(name) between 1 and 120),
  contact    text not null check (char_length(contact) between 3 and 160),
  via        text not null default 'email',
  details    jsonb not null default '{}'::jsonb,
  notes      text check (char_length(notes) <= 4000),
  is_read    boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.messages enable row level security;
drop policy if exists "messages: anyone can send" on public.messages;
create policy "messages: anyone can send" on public.messages for insert to anon, authenticated
  with check (is_read = false);
drop policy if exists "messages: admins read" on public.messages;
create policy "messages: admins read" on public.messages for select to authenticated using (public.is_admin());
drop policy if exists "messages: admins update" on public.messages;
create policy "messages: admins update" on public.messages for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "messages: admins delete" on public.messages;
create policy "messages: admins delete" on public.messages for delete to authenticated using (public.is_admin());

-- Image storage for news covers and inline images
insert into storage.buckets (id, name, public) values ('news', 'news', true) on conflict (id) do nothing;
drop policy if exists "news images: public read" on storage.objects;
create policy "news images: public read" on storage.objects for select using (bucket_id = 'news');
drop policy if exists "news images: admins upload" on storage.objects;
create policy "news images: admins upload" on storage.objects for insert to authenticated with check (bucket_id = 'news' and public.is_admin());
drop policy if exists "news images: admins update" on storage.objects;
create policy "news images: admins update" on storage.objects for update to authenticated using (bucket_id = 'news' and public.is_admin());
drop policy if exists "news images: admins delete" on storage.objects;
create policy "news images: admins delete" on storage.objects for delete to authenticated using (bucket_id = 'news' and public.is_admin());

-- Table access for the website (newer Supabase projects don't grant this automatically)
grant usage on schema public to anon, authenticated;
grant select on public.news to anon, authenticated;
grant insert, update, delete on public.news to authenticated;
grant insert on public.messages to anon, authenticated;
grant select, update, delete on public.messages to authenticated;
grant execute on function public.is_admin() to anon, authenticated;

-- The admin account (CHANGE THIS EMAIL, lowercase)
insert into public.admins (email) values ('alcoffeeworld@gmail.com') on conflict do nothing;

-- Starter stories (the three that were on the homepage). Edit or delete them from the dashboard.
insert into public.news (title, category, excerpt, body, cover_url, cover_alt, status, published_at)
select * from (values
  ('كيف تغيّر المعالجة طعم البن قبل ما يدخل المحمصة؟', 'من المنشأ',
   'مغسول، طبيعي، أو عسلي: قرار يُتخذ في المزرعة ويظهر في الكوب.',
   'مغسول، طبيعي، أو عسلي: قرار يُتخذ في المزرعة ويظهر في الكوب.',
   'assets/photography/origin-processing.webp', 'ثمار بن على أسرّة التجفيف', 'published', now() - interval '10 days'),
  ('كيف تفوّقت سويسرا على إيطاليا في قيمة صادرات القهوة المحمّصة؟', 'من السوق',
   'حسب بيانات OEC لعام 2024، صدّرت سويسرا قهوة محمّصة بـ 3.58 مليار دولار مقابل 2.53 مليار لإيطاليا، مع أن إيطاليا تتقدّم بالكمية.',
   'حسب بيانات OEC لعام 2024، صدّرت سويسرا قهوة محمّصة بـ 3.58 مليار دولار مقابل 2.53 مليار لإيطاليا، مع أن إيطاليا تتقدّم بالكمية. السر في الكبسولات والقيمة اللي تنضاف بعد التحميص.',
   'assets/photography/market-roasted.webp', 'تعبئة البن المحمص للتصدير', 'published', now() - interval '12 days'),
  ('كيف تتحوّل قهوة اليوم إلى سبب يخلي العميل يرجع؟', 'من داخل المقهى',
   'تفصيلة صغيرة في تجربة الطلب، وكيف تتحوّل إلى عادة.',
   'تفصيلة صغيرة في تجربة الطلب، وكيف تتحوّل إلى عادة.',
   'assets/photography/cafe-order.webp', 'عميل يطلب قهوته في المقهى', 'published', now() - interval '15 days')
) as v(title, category, excerpt, body, cover_url, cover_alt, status, published_at)
where not exists (select 1 from public.news);


create table if not exists public.categories (
  name       text primary key check (char_length(name) between 1 and 40),
  sort       int  not null default 0,
  created_at timestamptz not null default now()
);
alter table public.categories enable row level security;
drop policy if exists "categories: public read" on public.categories;
create policy "categories: public read" on public.categories for select using (true);
drop policy if exists "categories: admins write" on public.categories;
create policy "categories: admins write" on public.categories for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
grant select on public.categories to anon, authenticated;
grant insert, update, delete on public.categories to authenticated;

-- start with the categories already used by existing news
insert into public.categories (name, sort)
select distinct category, 0 from public.news on conflict do nothing;
insert into public.categories (name, sort) values ('أخبار', 0) on conflict do nothing;

create table if not exists public.replies (
  id         uuid primary key default gen_random_uuid(),
  message_id uuid not null references public.messages(id) on delete cascade,
  body       text not null check (char_length(body) between 1 and 5000),
  channel    text not null check (channel in ('email', 'whatsapp', 'phone', 'note')),
  status     text not null default 'sent' check (status in ('sent', 'opened')),
  created_at timestamptz not null default now()
);
create index if not exists replies_message_idx on public.replies (message_id, created_at);
alter table public.replies enable row level security;
drop policy if exists "replies: admins only" on public.replies;
create policy "replies: admins only" on public.replies for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
grant select, insert, update, delete on public.replies to authenticated;

alter table public.messages add column if not exists replied_at timestamptz;
