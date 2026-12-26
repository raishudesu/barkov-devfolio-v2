-- Restrict SELECT on storage.objects to admin only for all buckets
-- Public bucket URLs still work regardless of RLS; this only prevents listing

DROP POLICY IF EXISTS "Public read blog-headers" ON storage.objects;
CREATE POLICY "Admin read blog-headers" ON storage.objects
  FOR SELECT
  USING (bucket_id = 'blog-headers' AND auth.uid() = 'c39d2e26-131f-4742-a64a-ca1ba80df447'::uuid);

DROP POLICY IF EXISTS "Public read gallery-images" ON storage.objects;
CREATE POLICY "Admin read gallery-images" ON storage.objects
  FOR SELECT
  USING (bucket_id = 'gallery-images' AND auth.uid() = 'c39d2e26-131f-4742-a64a-ca1ba80df447'::uuid);
