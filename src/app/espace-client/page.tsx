import Link from "next/link";
import ClientNav from "@/components/ClientNav";
import { requireRole } from "@/lib/guard";
import { formatFCFA, statusLabel } from "@/lib/catalog";

export const dynamic = "force-dynamic";
export const metadata = { title: "Mes dossiers" };

export default async function ClientHome() {
  const { profile, supabase } = await requireRole(["client", "admin"], "/espace-client");
  const { data: cases } = await supabase
    .from("cases").select("id, number, service_name, status, amount_fcfa, created_at")
    .eq("client_id", profile.id).order("created_at", { ascending: false });
  const { data: notifs } = await supabase
    .from("notifications").select("id, title, body").eq("user_id", profile.id).eq("read", false).limit(3);

  return (
    <div className="container-x py-8">
      <h1 className="text-3xl">Bonjour {profile.first_name}</h1>
      <ClientNav />
      {notifs?.map((n) => (<p key={n.id} className="mb-2 rounded-xl bg-emerald-50 p-3 text-sm"><strong>{n.title}</strong> {n.body}</p>))}
      <div className="mb-4 flex items-center justify-between"><h2 className="text-2xl">Mes dossiers</h2><Link href="/espace-client/nouveau-dossier" className="btn-primary !min-h-[44px]">Nouveau dossier</Link></div>
      {!cases?.length ? (
        <p className="card text-slate-600">Aucun dossier pour le moment.</p>
      ) : (
        <ul className="grid gap-3">
          {cases.map((c) => (
            <li key={c.id} className="card flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-gold-600">{c.number}</p>
                <p className="font-semibold">{c.service_name}</p>
                <p className="text-sm text-slate-500">{formatFCFA(c.amount_fcfa)} · {new Date(c.created_at).toLocaleDateString("fr-FR")}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-mist px-3 py-1 text-xs font-semibold text-forest">{statusLabel(c.status)}</span>
                {c.status === "awaiting_payment" && <Link className="btn-primary !min-h-[40px] !px-4 !py-2" href={`/paiement/${c.id}`}>Payer</Link>}
                <Link className="btn-outline !min-h-[40px] !px-4 !py-2" href={`/suivi/${c.id}`}>Suivre</Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
