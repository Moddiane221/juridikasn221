import { TARIFFS, type Tariff } from "./catalog";
import { createClient, hasSupabase } from "./supabase/server";

/** Tariffs from the database (editable by the admin); falls back to the preloaded catalogue. */
export async function getTariffs(): Promise<Tariff[]> {
  if (!hasSupabase()) return TARIFFS;
  try {
    const { data, error } = await createClient()
      .from("tariffs").select("*").eq("active", true).order("sort_order");
    if (error || !data?.length) return TARIFFS;
    return data.map((t) => ({
      id: t.id, group: t.grp, label: t.label, price: t.price_fcfa, from: t.price_from, categories: t.categories,
    }));
  } catch {
    return TARIFFS;
  }
}

export async function getApprovedProfessionals() {
  if (!hasSupabase()) return [];
  try {
    const { data } = await createClient()
      .from("professionals")
      .select("profile_id, kind, title, bio, specialties, profiles(first_name, last_name, city)")
      .eq("status", "approved");
    return data ?? [];
  } catch {
    return [];
  }
}
