-- Apply only after the site version that calls get_blog_post() is deployed:
-- older versions read protected rows directly and would show "Post not found".
drop policy "Public read published blogs" on public.blogs;
create policy "Public read published blogs" on public.blogs
  for select to anon, authenticated
  using (published and password is null);
