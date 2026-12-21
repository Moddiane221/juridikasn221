import ClientNav from "@/components/ClientNav";
import { requireRole } from "@/lib/guard";
import { formatFCFA, FEES_NOTICE } from "@/lib/catalog";

export const dynamic = "force-dynamic";
export const metadata = { title: "Mes factures" };

export default async function Invoices() {
  const { profile, supabase } = await requireRole(["client", "admin"], "/espace-client/factures");
  const { data } = await supabase
    .from("payments").select("id, amount_fcfa, receipt_no, confirmed_at, cases!inner(number, service_name, client_id)")
    .eq("status", "succeeded").eq("cases.client_id", profile.id).order("confirmed_at", { ascending: false });
  return (
    <div className="container-x py-8">
      <h1 className="text-3xl">Mes factures</h1><ClientNav />
      {!data?.length ? <p className="card text-slate-600">Aucune facture. Elles apparaissent après confirmation d&apos;un paiement.</p> : (
        <ul className="grid gap-3">
          {data.map((p: any) => (
            <li key={p.id} className="card text-sm">
              <p className="font-bold text-forest">Reçu {p.receipt_no}</p>
              <p>{p.cases?.service_name} · Dossier {p.cases?.number}</p>
              <p>{formatFCFA(p.amount_fcfa)} · payé le {p.confirmed_at ? new Date(p.confirmed_at).toLocaleDateString("fr-FR") : "—"}</p>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-4 text-xs text-slate-500">{FEES_NOTICE}</p>
    </div>
  );
}
