
CREATE POLICY "Public read exhibitions bucket" ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id = 'exhibitions');
CREATE POLICY "Admins upload exhibitions bucket" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'exhibitions' AND has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins delete exhibitions bucket" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'exhibitions' AND has_role(auth.uid(), 'admin'));
