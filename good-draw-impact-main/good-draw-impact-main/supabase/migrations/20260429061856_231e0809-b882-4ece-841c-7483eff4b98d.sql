DROP POLICY IF EXISTS "proofs_public_read" ON storage.objects;
CREATE POLICY "proofs_owner_or_admin_read" ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id = 'proofs' AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR public.has_role(auth.uid(), 'admin')
    )
  );

UPDATE storage.buckets SET public = false WHERE id = 'proofs';