import { supabase } from "@/integrations/supabase/client";

export interface DocumentRow {
  id: string;
  title: string;
  description: string | null;
  file_path: string;
  file_size: number | null;
  created_at: string;
}

export async function listDocuments(): Promise<DocumentRow[]> {
  const { data, error } = await supabase
    .from("documents")
    .select("id,title,description,file_path,file_size,created_at")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function getDownloadUrl(path: string): Promise<string> {
  const { data, error } = await supabase.storage
    .from("documents")
    .createSignedUrl(path, 60 * 60);
  if (error) throw error;
  return data.signedUrl;
}

export async function uploadDocument(opts: {
  title: string;
  description?: string;
  file: File;
  userId: string;
}) {
  const safeName = opts.file.name.replace(/[^a-zA-Z0-9.\-_]/g, "_");
  const path = `${Date.now()}-${safeName}`;
  const { error: upErr } = await supabase.storage
    .from("documents")
    .upload(path, opts.file, { contentType: "application/pdf" });
  if (upErr) throw upErr;
  const { error: insErr } = await supabase.from("documents").insert({
    title: opts.title,
    description: opts.description ?? null,
    file_path: path,
    file_size: opts.file.size,
    uploaded_by: opts.userId,
  });
  if (insErr) {
    await supabase.storage.from("documents").remove([path]);
    throw insErr;
  }
}

export async function deleteDocument(doc: DocumentRow) {
  await supabase.storage.from("documents").remove([doc.file_path]);
  const { error } = await supabase.from("documents").delete().eq("id", doc.id);
  if (error) throw error;
}

export function formatBytes(bytes: number | null): string {
  if (!bytes) return "";
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(0)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}
