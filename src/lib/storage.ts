import { supabase } from "./supabaseClient";

export async function uploadImages(files: File[], folder: string): Promise<string[]> {
  if (!files.length) return [];
  const urls: string[] = [];

  for (const file of files) {
    const clean = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const path = `${folder}/${Date.now()}_${Math.random().toString(16).slice(2)}_${clean}`;

    const { error } = await supabase.storage.from("uploads").upload(path, file, {
      cacheControl: "3600",
      upsert: false
    });
    if (error) throw error;

    const { data } = supabase.storage.from("uploads").getPublicUrl(path);
    urls.push(data.publicUrl);
  }
  return urls;
}
