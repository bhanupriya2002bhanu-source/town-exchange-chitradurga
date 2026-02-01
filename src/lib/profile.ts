import { supabase } from "./supabaseClient";
import type { Profile } from "./types";

export async function getMyProfile(): Promise<Profile | null> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, phone, city, role, verified_farmer")
    .eq("id", user.id)
    .single();

  if (error) return null;
  return data as Profile;
}
