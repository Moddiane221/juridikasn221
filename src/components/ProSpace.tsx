import Link from "next/link";
import { requireRole } from "@/lib/guard";
import { statusLabel } from "@/lib/catalog";

export default async function ProSpace({ kind }: { kind: "juriste" | "avocat" }) {
  const path = kind === "avocat" ? "/espace-avocat" : "/espace-juriste";
  const { profile, supabase } = await requireRole([kind, "admin"], path);
  const { data: pro } = await supabase.from("professionals").select("*").eq("profile_id", profile.id).maybeSingle();
  const { data: cases } = await supabase
    .from("cases").select("id, number, service_name, status, urgent, created_at")
    .eq("assigned_to", profile.id).order("created_at", { ascending: false });
  const active = cases?.filter((c) => !["done", "archived"].includes(c.status)) ?? [];
  const history = cases?.filter((c) => ["done", "archived"].includes(c.status)) ?? [];

  return (
    <div className="container-x py-8">
      <h1 className="text-3xl">Espace {kind === "avocat" ? "avocat" : "juriste"}</h1>
      <p className="mt-1 text-sm text-slate-600">{profile.first_name} {profile.last_name} · profil {pro?.status === "approved" ? "validé ✅" : "en attente de validation"}</p>

      <h2 className="mt-6 text-2xl">Dossiers affectés ({active.length})</h2>
      <ul className="mt-3 grid gap-3">
        {active.map((c) => (
          <li key={c.id} className="card flex flex-wrap items-center justify-between gap-2">
            <div><p className="text-xs font-bold text-gold-600">{c.number}{c.urgent ? " · URGENT" : ""}</p><p className="font-semibold">{c.service_name}</p></div>
            <div className="flex items-center gap-2"><span className="rounded-full bg-mist px-3 py-1 text-xs font-semibold">{statusLabel(c.status)}</span><Link className="btn-green !min-h-[40px] !px-4 !py-2" href={`/suivi/${c.id}`}>Ouvrir</Link></div>
          </li>
        ))}
        {!active.length && <li className="card text-slate-600">Aucun dossier en cours.</li>}
      </ul>

      <h2 className="mt-8 text-2xl">Historique de traitement</h2>
      <ul className="mt-3 grid gap-2 text-sm">
        {history.map((c) => (<li key={c.id} className="card !p-3"><Link className="font-semibold underline" href={`/suivi/${c.id}`}>{c.number}</Link> · {c.service_name} · {statusLabel(c.status)}</li>))}
        {!history.length && <li className="text-slate-500">Aucun dossier terminé.</li>}
      </ul>
      <Link href="/professionnels/candidature" className="btn-outline mt-8">Modifier mon profil professionnel</Link>
    </div>
  );
}
