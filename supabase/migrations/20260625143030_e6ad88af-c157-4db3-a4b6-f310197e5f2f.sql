
-- 1. user_roles: admin-only write policies
CREATE POLICY "Admins manage roles - insert"
ON public.user_roles FOR INSERT TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE POLICY "Admins manage roles - update"
ON public.user_roles FOR UPDATE TO authenticated
USING (public.has_role(auth.uid(), 'admin'::public.app_role))
WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE POLICY "Admins manage roles - delete"
ON public.user_roles FOR DELETE TO authenticated
USING (public.has_role(auth.uid(), 'admin'::public.app_role));

-- 2. Storage UPDATE policies (admin only) for each bucket
CREATE POLICY "Admins update documents files"
ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'documents' AND public.has_role(auth.uid(), 'admin'::public.app_role))
WITH CHECK (bucket_id = 'documents' AND public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE POLICY "Admins update exhibitions files"
ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'exhibitions' AND public.has_role(auth.uid(), 'admin'::public.app_role))
WITH CHECK (bucket_id = 'exhibitions' AND public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE POLICY "Admins update products files"
ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'products' AND public.has_role(auth.uid(), 'admin'::public.app_role))
WITH CHECK (bucket_id = 'products' AND public.has_role(auth.uid(), 'admin'::public.app_role));
