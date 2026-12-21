import { redirect } from "next/navigation";
import { getSessionProfile, hasSupabase } from "./supabase/server";

type Role = "client" | "juriste" | "avocat" | "admin";

/** Server-side guard for protected pages. Returns the client bound to the user (RLS applies). */
export async function requireRole(roles: Role[], next: string) {
  if (!hasSupabase()) redirect("/connexion?erreur=configuration");
  const { user, profile, supabase } = await getSessionProfile();
  if (!user || !profile || !supabase) redirect(`/connexion?next=${encodeURIComponent(next)}`);
  if (!roles.includes(profile.role)) redirect("/");
  return { user, profile, supabase: supabase! };
}
