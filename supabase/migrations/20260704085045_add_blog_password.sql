-- Add password column for unpublished blog access
alter table public.blogs add column password text;

-- Allow public to read all blogs (app handles visibility/password gating)
drop policy if exists "Public read published blogs" on public.blogs;
create policy "Public read blogs"
  on public.blogs for select
  using (true);
