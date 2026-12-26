-- Revoke EXECUTE on rls_auto_enable from anon and authenticated
REVOKE EXECUTE ON FUNCTION public.rls_auto_enable() FROM anon, authenticated;

-- Tighten storage bucket policies to admin user only for write operations
-- STORAGE: blog-headers
DROP POLICY IF EXISTS "Auth upload blog-headers" ON storage.objects;
CREATE POLICY "Admin upload blog-headers" ON storage.objects
  FOR INSERT
  WITH CHECK (bucket_id = 'blog-headers' AND auth.uid() = 'c39d2e26-131f-4742-a64a-ca1ba80df447'::uuid);

DROP POLICY IF EXISTS "Auth delete blog-headers" ON storage.objects;
CREATE POLICY "Admin delete blog-headers" ON storage.objects
  FOR DELETE
  USING (bucket_id = 'blog-headers' AND auth.uid() = 'c39d2e26-131f-4742-a64a-ca1ba80df447'::uuid);

-- STORAGE: gallery-images
DROP POLICY IF EXISTS "Auth upload gallery-images" ON storage.objects;
CREATE POLICY "Admin upload gallery-images" ON storage.objects
  FOR INSERT
  WITH CHECK (bucket_id = 'gallery-images' AND auth.uid() = 'c39d2e26-131f-4742-a64a-ca1ba80df447'::uuid);

DROP POLICY IF EXISTS "Auth delete gallery-images" ON storage.objects;
CREATE POLICY "Admin delete gallery-images" ON storage.objects
  FOR DELETE
  USING (bucket_id = 'gallery-images' AND auth.uid() = 'c39d2e26-131f-4742-a64a-ca1ba80df447'::uuid);

-- Keep public read for both buckets (images need to be publicly accessible on the site)
-- No changes to "Public read blog-headers" and "Public read gallery-images";
