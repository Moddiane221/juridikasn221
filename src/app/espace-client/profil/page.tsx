import ClientNav from "@/components/ClientNav";
import { requireRole } from "@/lib/guard";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const metadata = { title: "Mon profil" };

async function save(formData: FormData) {
  "use server";
  const supabase = createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return;
  await supabase.from("profiles").update({
    first_name: String(formData.get("first_name") ?? ""), last_name: String(formData.get("last_name") ?? ""),
    phone: String(formData.get("phone") ?? ""), address: String(formData.get("address") ?? ""), city: String(formData.get("city") ?? ""),
  }).eq("id", data.user.id);
  revalidatePath("/espace-client/profil");
}

export default async function Profile() {
  const { profile } = await requireRole(["client", "admin"], "/espace-client/profil");
  return (
    <div className="container-x max-w-xl py-8">
      <h1 className="text-3xl">Mon profil</h1><ClientNav />
      <form action={save} className="card space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="label" htmlFor="fn">Prénom</label><input id="fn" name="first_name" className="input" defaultValue={profile.first_name} required /></div>
          <div><label className="label" htmlFor="ln">Nom</label><input id="ln" name="last_name" className="input" defaultValue={profile.last_name} required /></div>
        </div>
        <div><label className="label" htmlFor="ph">Téléphone</label><input id="ph" name="phone" className="input" defaultValue={profile.phone ?? ""} /></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="label" htmlFor="ad">Adresse</label><input id="ad" name="address" className="input" defaultValue={profile.address ?? ""} /></div>
          <div><label className="label" htmlFor="ci">Ville</label><input id="ci" name="city" className="input" defaultValue={profile.city ?? ""} /></div>
        </div>
        <button className="btn-green w-full">Enregistrer</button>
      </form>
    </div>
  );
}
