import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/guard";
import { CATEGORIES } from "@/lib/catalog";

export const dynamic = "force-dynamic";
export const metadata = { title: "Profil professionnel" };

async function save(formData: FormData) {
  "use server";
  const supabase = createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return;
  const kind = formData.get("kind") === "avocat" ? "avocat" : "juriste";
  const row = {
    kind, title: String(formData.get("title") ?? ""), bio: String(formData.get("bio") ?? ""),
    qualifications: String(formData.get("qualifications") ?? ""), bar_or_licence_number: String(formData.get("licence") ?? ""),
    specialties: formData.getAll("specialties").map(String),
  };
  const { data: existing } = await supabase.from("professionals").select("profile_id").eq("profile_id", data.user.id).maybeSingle();
  if (existing) await supabase.from("professionals").update(row).eq("profile_id", data.user.id);
  else await supabase.from("professionals").insert({ profile_id: data.user.id, ...row, status: "pending" });
  revalidatePath("/professionnels/candidature");
  redirect("/professionnels/candidature?ok=1");
}

export default async function Apply({ searchParams }: { searchParams: { ok?: string } }) {
  const { profile, supabase } = await requireRole(["client", "juriste", "avocat"], "/professionnels/candidature");
  const { data: pro } = await supabase.from("professionals").select("*").eq("profile_id", profile.id).maybeSingle();
  return (
    <div className="container-x max-w-2xl py-10">
      <h1 className="text-3xl">Profil professionnel</h1>
      <p className="mt-2 text-sm text-slate-600">Votre profil est examiné par l&apos;administration (qualifications et habilitations) avant activation. Statut : <strong>{pro?.status ?? "non soumis"}</strong>.</p>
      {searchParams.ok && <p role="status" className="mt-3 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">Profil enregistré.</p>}
      <form action={save} className="card mt-5 space-y-4">
        <div><label className="label" htmlFor="kind">Profession</label><select id="kind" name="kind" className="input" defaultValue={pro?.kind ?? "juriste"}><option value="juriste">Juriste / conseiller juridique</option><option value="avocat">Avocat</option></select></div>
        <div><label className="label" htmlFor="title">Titre</label><input id="title" name="title" className="input" defaultValue={pro?.title ?? ""} required /></div>
        <div><label className="label" htmlFor="licence">N° d&apos;inscription au Barreau / habilitation</label><input id="licence" name="licence" className="input" defaultValue={pro?.bar_or_licence_number ?? ""} required /></div>
        <div><label className="label" htmlFor="qualifications">Qualifications et diplômes</label><textarea id="qualifications" name="qualifications" className="input min-h-[100px]" defaultValue={pro?.qualifications ?? ""} required /></div>
        <div><label className="label" htmlFor="bio">Présentation</label><textarea id="bio" name="bio" className="input min-h-[100px]" defaultValue={pro?.bio ?? ""} /></div>
        <fieldset><legend className="label">Domaines de spécialisation</legend>
          <div className="grid gap-2 sm:grid-cols-2">{CATEGORIES.map((c) => (<label key={c.slug} className="flex items-center gap-2 text-sm"><input type="checkbox" name="specialties" value={c.slug} defaultChecked={pro?.specialties?.includes(c.slug)} className="h-5 w-5" />{c.name}</label>))}</div>
        </fieldset>
        <button className="btn-green w-full">Enregistrer</button>
      </form>
    </div>
  );
}
