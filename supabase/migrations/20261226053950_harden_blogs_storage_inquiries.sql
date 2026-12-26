-- Drafts must not be readable through the API.
drop policy "Public read blogs" on public.blogs;
create policy "Public read published blogs" on public.blogs
  for select to anon, authenticated
  using (published);

-- Checks the post password in the database, so neither it nor locked content reaches the browser.
-- SECURITY DEFINER is needed because visitors cannot read protected rows themselves.
create function public.get_blog_post(p_slug text, p_password text default null)
returns table (title text, content text, header_image text, created_at timestamptz, locked boolean)
language sql stable security definer set search_path = ''
as $$
  select b.title,
    case when a.ok then b.content end,
    case when a.ok then b.header_image end,
    b.created_at,
    not a.ok
  from public.blogs b
  cross join lateral (
    select b.password is null or b.password is not distinct from p_password as ok
  ) a
  where b.slug = p_slug and (b.published or b.password is not null);
$$;
revoke execute on function public.get_blog_post(text, text) from public;
grant execute on function public.get_blog_post(text, text) to anon, authenticated;

-- Anyone can submit an inquiry, so bound its size.
alter table public.inquiries
  add constraint inquiries_name_length check (char_length(name) between 1 and 200),
  add constraint inquiries_email_length check (char_length(email) between 3 and 320),
  add constraint inquiries_message_length check (char_length(message) between 1 and 10000);

-- Match the other buckets: only the admin can list, upload or delete. Public URLs keep working.
drop policy "Public read project-images" on storage.objects;
drop policy "Auth upload project-images" on storage.objects;
drop policy "Auth delete project-images" on storage.objects;
drop policy "Public read avatars" on storage.objects;
drop policy "Auth upload avatars" on storage.objects;
drop policy "Auth delete avatars" on storage.objects;

create policy "Admin read project-images and avatars" on storage.objects
  for select to authenticated
  using (bucket_id in ('project-images', 'avatars') and (select auth.uid()) = 'c39d2e26-131f-4742-a64a-ca1ba80df447'::uuid);
create policy "Admin upload project-images and avatars" on storage.objects
  for insert to authenticated
  with check (bucket_id in ('project-images', 'avatars') and (select auth.uid()) = 'c39d2e26-131f-4742-a64a-ca1ba80df447'::uuid);
create policy "Admin delete project-images and avatars" on storage.objects
  for delete to authenticated
  using (bucket_id in ('project-images', 'avatars') and (select auth.uid()) = 'c39d2e26-131f-4742-a64a-ca1ba80df447'::uuid);
