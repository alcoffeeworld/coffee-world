-- Coffee OS · 027 · Content calendar inside the media department (تقويم المحتوى)
-- The media department's tab «تقويم المحتوى» works on the site's one content plan (public.ideas),
-- the same idea bank and calendar the admin dashboard uses: nothing is copied.
-- 022 lets the content department's managers read, add and update ideas; this adds delete,
-- so they can clear an idea from the bank. Everyone else still cannot touch the table.
-- Run once in the SQL editor after 026 (safe to run again).

do $$ begin
  if to_regclass('public.ideas') is not null then
    drop policy if exists "ideas: media managers delete" on public.ideas;
    create policy "ideas: media managers delete" on public.ideas for delete to authenticated using (public.os_social_any());
  end if;
end $$;

notify pgrst, 'reload schema';
