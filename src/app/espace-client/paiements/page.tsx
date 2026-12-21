import ClientNav from "@/components/ClientNav";
import { requireRole } from "@/lib/guard";
import { formatFCFA } from "@/lib/catalog";

export const dynamic = "force-dynamic";
export const metadata = { title: "Mes paiements" };

export default async function Payments() {
  const { profile, supabase } = await requireRole(["client", "admin"], "/espace-client/paiements");
  const { data } = await supabase
    .from("payments").select("id, amount_fcfa, status, method, receipt_no, created_at, cases!inner(number, client_id)")
    .eq("cases.client_id", profile.id).order("created_at", { ascending: false });
  const label: Record<string, string> = { pending: "En attente", succeeded: "Confirmé", failed: "Échoué", refunded: "Remboursé" };
  return (
    <div className="container-x py-8">
      <h1 className="text-3xl">Mes paiements</h1><ClientNav />
      {!data?.length ? <p className="card text-slate-600">Aucun paiement.</p> : (
        <ul className="grid gap-2">
          {data.map((p: any) => (
            <li key={p.id} className="card flex flex-wrap items-center justify-between gap-2 !p-3 text-sm">
              <span><strong>{p.cases?.number}</strong> · {p.method ?? "—"} · {new Date(p.created_at).toLocaleDateString("fr-FR")}</span>
              <span>{formatFCFA(p.amount_fcfa)} · <em>{label[p.status]}</em>{p.receipt_no ? ` · Reçu ${p.receipt_no}` : ""}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
