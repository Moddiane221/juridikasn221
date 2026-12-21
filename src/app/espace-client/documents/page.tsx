import Link from "next/link";
import ClientNav from "@/components/ClientNav";
import { requireRole } from "@/lib/guard";

export const dynamic = "force-dynamic";
export const metadata = { title: "Mes documents" };

export default async function Docs() {
  const { profile, supabase } = await requireRole(["client", "admin"], "/espace-client/documents");
  const { data } = await supabase
    .from("case_documents").select("id, file_name, is_final, created_at, case_id, cases!inner(number, client_id)")
    .eq("cases.client_id", profile.id).order("created_at", { ascending: false });
  return (
    <div className="container-x py-8">
      <h1 className="text-3xl">Mes documents</h1><ClientNav />
      {!data?.length ? <p className="card text-slate-600">Aucun document.</p> : (
        <ul className="grid gap-2">
          {data.map((d: any) => (
            <li key={d.id} className="card flex items-center justify-between !p-3 text-sm">
              <span>{d.is_final ? "✅ " : "📎 "}{d.file_name} <span className="text-slate-500">· {d.cases?.number}</span></span>
              <Link className="font-semibold text-emerald-700 underline" href={`/api/documents/${d.id}`}>Télécharger</Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
