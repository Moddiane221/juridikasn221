import Link from "next/link";
import { getApprovedProfessionals } from "@/lib/data";
import { categoryBySlug } from "@/lib/catalog";

export const metadata = { title: "Nos professionnels" };
export const dynamic = "force-dynamic";

export default async function Pros() {
  const pros = await getApprovedProfessionals();
  return (
    <div className="container-x py-10">
      <h1 className="text-4xl font-bold">Nos professionnels</h1>
      <p className="mt-2 max-w-2xl text-slate-600">Juristes, conseillers juridiques et avocats partenaires. Chaque profil est vérifié (qualifications et habilitations) avant activation.</p>
      {pros.length === 0 ? (
        <p className="card mt-8 text-slate-600">Le réseau de professionnels est en cours de constitution. Vous êtes juriste ou avocat ? Rejoignez-nous.</p>
      ) : (
        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {pros.map((p: any) => (
            <div key={p.profile_id} className="card">
              <p className="text-xs font-bold uppercase tracking-wider text-gold-600">{p.kind === "avocat" ? "Avocat" : "Juriste"}</p>
              <h2 className="text-xl">{p.profiles?.first_name} {p.profiles?.last_name}</h2>
              <p className="text-sm text-slate-500">{p.title}{p.profiles?.city ? ` · ${p.profiles.city}` : ""}</p>
              <p className="mt-2 line-clamp-3 text-sm">{p.bio}</p>
              <p className="mt-3 flex flex-wrap gap-1">{p.specialties?.map((s: string) => <span key={s} className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs text-emerald-700">{categoryBySlug(s)?.name ?? s}</span>)}</p>
            </div>
          ))}
        </div>
      )}
      <Link href="/professionnels/candidature" className="btn-outline mt-8">Rejoindre le réseau</Link>
    </div>
  );
}
