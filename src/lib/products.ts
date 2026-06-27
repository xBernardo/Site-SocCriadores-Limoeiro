import { supabase } from "@/integrations/supabase/client";

export interface ProductRow {
  id: string;
  name: string;
  slug: string;
  short_description: string | null;
  description: string | null;
  category: string | null;
  indication: string | null;
  presentations: string | null;
  image_path: string | null;
  active: boolean;
  created_at: string;
}

const BUCKET = "products";

export function slugify(text: string): string {
  return text
    .toString()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export async function listProducts(): Promise<ProductRow[]> {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("active", true)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as ProductRow[];
}

export async function getProductBySlug(slug: string): Promise<ProductRow | null> {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw error;
  return (data as ProductRow) ?? null;
}

export async function getProductImageUrl(path: string): Promise<string> {
  const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(path, 60 * 60);
  if (error) throw error;
  return data.signedUrl;
}

export async function createProduct(opts: {
  name: string;
  shortDescription?: string;
  description?: string;
  category?: string;
  indication?: string;
  presentations?: string;
  image?: File | null;
  userId: string;
}): Promise<ProductRow> {
  const baseSlug = slugify(opts.name);
  const slug = `${baseSlug}-${Date.now().toString(36)}`;

  let image_path: string | null = null;
  if (opts.image) {
    const safe = opts.image.name.replace(/[^a-zA-Z0-9.\-_]/g, "_");
    const path = `${slug}/${Date.now()}-${safe}`;
    const { error: upErr } = await supabase.storage.from(BUCKET).upload(path, opts.image, {
      contentType: opts.image.type || "image/jpeg",
    });
    if (upErr) throw upErr;
    image_path = path;
  }

  const { data, error } = await supabase
    .from("products")
    .insert({
      name: opts.name,
      slug,
      short_description: opts.shortDescription ?? null,
      description: opts.description ?? null,
      category: opts.category ?? null,
      indication: opts.indication ?? null,
      presentations: opts.presentations ?? null,
      image_path,
      created_by: opts.userId,
    })
    .select("*")
    .single();
  if (error) {
    if (image_path) await supabase.storage.from(BUCKET).remove([image_path]);
    throw error;
  }
  return data as ProductRow;
}

export async function deleteProduct(product: ProductRow) {
  if (product.image_path) {
    await supabase.storage.from(BUCKET).remove([product.image_path]);
  }
  const { error } = await supabase.from("products").delete().eq("id", product.id);
  if (error) throw error;
}
