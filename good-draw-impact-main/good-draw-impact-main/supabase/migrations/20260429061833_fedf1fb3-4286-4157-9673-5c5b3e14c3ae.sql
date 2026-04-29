INSERT INTO storage.buckets (id, name, public) VALUES ('proofs', 'proofs', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "proofs_public_read" ON storage.objects FOR SELECT USING (bucket_id = 'proofs');
CREATE POLICY "proofs_user_upload" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'proofs' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "proofs_user_update" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'proofs' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "proofs_admin_all" ON storage.objects FOR ALL TO authenticated
  USING (bucket_id = 'proofs' AND public.has_role(auth.uid(), 'admin'))
  WITH CHECK (bucket_id = 'proofs' AND public.has_role(auth.uid(), 'admin'));