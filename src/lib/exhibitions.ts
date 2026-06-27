import { supabase } from "@/integrations/supabase/client";

export interface ExhibitionRow {
  id: string;
  year: number;
  title: string;
  description: string | null;
  cover_path: string | null;
  created_at: string;
}

export interface ExhibitionPhotoRow {
  id: string;
  exhibition_id: string;
  file_path: string;
  caption: string | null;
  created_at: string;
}

const BUCKET = "exhibitions";

export async function listExhibitions(): Promise<ExhibitionRow[]> {
  const { data, error } = await supabase
    .from("exhibitions")
    .select("id,year,title,description,cover_path,created_at")
    .order("year", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function getExhibitionByYear(year: number): Promise<ExhibitionRow | null> {
  const { data, error } = await supabase
    .from("exhibitions")
    .select("id,year,title,description,cover_path,created_at")
    .eq("year", year)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function listPhotos(exhibitionId: string): Promise<ExhibitionPhotoRow[]> {
  const { data, error } = await supabase
    .from("exhibition_photos")
    .select("id,exhibition_id,file_path,caption,created_at")
    .eq("exhibition_id", exhibitionId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function getPhotoUrl(path: string): Promise<string> {
  const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(path, 60 * 60);
  if (error) throw error;
  return data.signedUrl;
}

export async function createExhibition(opts: {
  year: number;
  title: string;
  description?: string;
  userId: string;
}) {
  const { error } = await supabase.from("exhibitions").insert({
    year: opts.year,
    title: opts.title,
    description: opts.description ?? null,
    created_by: opts.userId,
  });
  if (error) throw error;
}

export async function deleteExhibition(id: string) {
  // list and remove all photos in storage
  const photos = await listPhotos(id);
  if (photos.length) {
    await supabase.storage.from(BUCKET).remove(photos.map((p) => p.file_path));
  }
  const { error } = await supabase.from("exhibitions").delete().eq("id", id);
  if (error) throw error;
}

export async function uploadPhoto(opts: {
  exhibitionId: string;
  file: File;
  caption?: string;
  userId: string;
}) {
  const safe = opts.file.name.replace(/[^a-zA-Z0-9.\-_]/g, "_");
  const path = `${opts.exhibitionId}/${Date.now()}-${safe}`;
  const { error: upErr } = await supabase.storage.from(BUCKET).upload(path, opts.file, {
    contentType: opts.file.type || "image/jpeg",
  });
  if (upErr) throw upErr;
  const { error: insErr } = await supabase.from("exhibition_photos").insert({
    exhibition_id: opts.exhibitionId,
    file_path: path,
    caption: opts.caption ?? null,
    uploaded_by: opts.userId,
  });
  if (insErr) {
    await supabase.storage.from(BUCKET).remove([path]);
    throw insErr;
  }
}

export async function deletePhoto(photo: ExhibitionPhotoRow) {
  await supabase.storage.from(BUCKET).remove([photo.file_path]);
  const { error } = await supabase.from("exhibition_photos").delete().eq("id", photo.id);
  if (error) throw error;
}
