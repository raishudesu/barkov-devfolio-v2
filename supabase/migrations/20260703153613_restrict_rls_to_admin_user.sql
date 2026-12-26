-- Restrict all write policies to the specific admin user ID
-- Admin user: c39d2e26-131f-4742-a64a-ca1ba80df447

-- PROFILE
DROP POLICY IF EXISTS "Authenticated write access for profile" ON public.profile;
CREATE POLICY "Admin write access for profile" ON public.profile
  FOR ALL
  USING (auth.uid() = 'c39d2e26-131f-4742-a64a-ca1ba80df447'::uuid)
  WITH CHECK (auth.uid() = 'c39d2e26-131f-4742-a64a-ca1ba80df447'::uuid);

-- TECH_STACK
DROP POLICY IF EXISTS "Authenticated write access for tech_stack" ON public.tech_stack;
CREATE POLICY "Admin write access for tech_stack" ON public.tech_stack
  FOR ALL
  USING (auth.uid() = 'c39d2e26-131f-4742-a64a-ca1ba80df447'::uuid)
  WITH CHECK (auth.uid() = 'c39d2e26-131f-4742-a64a-ca1ba80df447'::uuid);

-- PROJECTS
DROP POLICY IF EXISTS "Authenticated write access for projects" ON public.projects;
CREATE POLICY "Admin write access for projects" ON public.projects
  FOR ALL
  USING (auth.uid() = 'c39d2e26-131f-4742-a64a-ca1ba80df447'::uuid)
  WITH CHECK (auth.uid() = 'c39d2e26-131f-4742-a64a-ca1ba80df447'::uuid);

-- EXPERIENCE
DROP POLICY IF EXISTS "Authenticated write access for experience" ON public.experience;
CREATE POLICY "Admin write access for experience" ON public.experience
  FOR ALL
  USING (auth.uid() = 'c39d2e26-131f-4742-a64a-ca1ba80df447'::uuid)
  WITH CHECK (auth.uid() = 'c39d2e26-131f-4742-a64a-ca1ba80df447'::uuid);

-- SOCIALS
DROP POLICY IF EXISTS "Authenticated write access for socials" ON public.socials;
CREATE POLICY "Admin write access for socials" ON public.socials
  FOR ALL
  USING (auth.uid() = 'c39d2e26-131f-4742-a64a-ca1ba80df447'::uuid)
  WITH CHECK (auth.uid() = 'c39d2e26-131f-4742-a64a-ca1ba80df447'::uuid);

-- BLOGS
DROP POLICY IF EXISTS "Auth insert blogs" ON public.blogs;
DROP POLICY IF EXISTS "Auth update blogs" ON public.blogs;
DROP POLICY IF EXISTS "Auth delete blogs" ON public.blogs;
DROP POLICY IF EXISTS "Auth read all blogs" ON public.blogs;

CREATE POLICY "Admin insert blogs" ON public.blogs
  FOR INSERT
  WITH CHECK (auth.uid() = 'c39d2e26-131f-4742-a64a-ca1ba80df447'::uuid);

CREATE POLICY "Admin update blogs" ON public.blogs
  FOR UPDATE
  USING (auth.uid() = 'c39d2e26-131f-4742-a64a-ca1ba80df447'::uuid)
  WITH CHECK (auth.uid() = 'c39d2e26-131f-4742-a64a-ca1ba80df447'::uuid);

CREATE POLICY "Admin delete blogs" ON public.blogs
  FOR DELETE
  USING (auth.uid() = 'c39d2e26-131f-4742-a64a-ca1ba80df447'::uuid);

CREATE POLICY "Admin read all blogs" ON public.blogs
  FOR SELECT
  USING (auth.uid() = 'c39d2e26-131f-4742-a64a-ca1ba80df447'::uuid);

-- GALLERY
DROP POLICY IF EXISTS "Auth insert gallery" ON public.gallery;
DROP POLICY IF EXISTS "Auth update gallery" ON public.gallery;
DROP POLICY IF EXISTS "Auth delete gallery" ON public.gallery;
DROP POLICY IF EXISTS "Auth read all gallery" ON public.gallery;

CREATE POLICY "Admin insert gallery" ON public.gallery
  FOR INSERT
  WITH CHECK (auth.uid() = 'c39d2e26-131f-4742-a64a-ca1ba80df447'::uuid);

CREATE POLICY "Admin update gallery" ON public.gallery
  FOR UPDATE
  USING (auth.uid() = 'c39d2e26-131f-4742-a64a-ca1ba80df447'::uuid)
  WITH CHECK (auth.uid() = 'c39d2e26-131f-4742-a64a-ca1ba80df447'::uuid);

CREATE POLICY "Admin delete gallery" ON public.gallery
  FOR DELETE
  USING (auth.uid() = 'c39d2e26-131f-4742-a64a-ca1ba80df447'::uuid);

CREATE POLICY "Admin read all gallery" ON public.gallery
  FOR SELECT
  USING (auth.uid() = 'c39d2e26-131f-4742-a64a-ca1ba80df447'::uuid);

-- INQUIRIES
-- Keep "Anyone can submit inquiries" for public submissions
DROP POLICY IF EXISTS "Auth read inquiries" ON public.inquiries;
DROP POLICY IF EXISTS "Auth delete inquiries" ON public.inquiries;

CREATE POLICY "Admin read inquiries" ON public.inquiries
  FOR SELECT
  USING (auth.uid() = 'c39d2e26-131f-4742-a64a-ca1ba80df447'::uuid);

CREATE POLICY "Admin delete inquiries" ON public.inquiries
  FOR DELETE
  USING (auth.uid() = 'c39d2e26-131f-4742-a64a-ca1ba80df447'::uuid);
