
CREATE TABLE public.exhibitions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  year integer NOT NULL UNIQUE,
  title text NOT NULL,
  description text,
  cover_path text,
  created_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid
);
GRANT SELECT ON public.exhibitions TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.exhibitions TO authenticated;
GRANT ALL ON public.exhibitions TO service_role;
ALTER TABLE public.exhibitions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view exhibitions" ON public.exhibitions FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins insert exhibitions" ON public.exhibitions FOR INSERT TO authenticated WITH CHECK (has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins update exhibitions" ON public.exhibitions FOR UPDATE TO authenticated USING (has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins delete exhibitions" ON public.exhibitions FOR DELETE TO authenticated USING (has_role(auth.uid(), 'admin'));

CREATE TABLE public.exhibition_photos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  exhibition_id uuid NOT NULL REFERENCES public.exhibitions(id) ON DELETE CASCADE,
  file_path text NOT NULL,
  caption text,
  created_at timestamptz NOT NULL DEFAULT now(),
  uploaded_by uuid
);
CREATE INDEX exhibition_photos_exhibition_id_idx ON public.exhibition_photos(exhibition_id);
GRANT SELECT ON public.exhibition_photos TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.exhibition_photos TO authenticated;
GRANT ALL ON public.exhibition_photos TO service_role;
ALTER TABLE public.exhibition_photos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view photos" ON public.exhibition_photos FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins insert photos" ON public.exhibition_photos FOR INSERT TO authenticated WITH CHECK (has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins delete photos" ON public.exhibition_photos FOR DELETE TO authenticated USING (has_role(auth.uid(), 'admin'));
