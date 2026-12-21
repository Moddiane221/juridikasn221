import Link from "next/link";
import ClientNav from "@/components/ClientNav";
import { requireRole } from "@/lib/guard";

export const dynamic = "force-dynamic";
export const metadata = { title: "Mes messages" };

export default async function Messages() {
  const { profile, supabase } = await requireRole(["client", "admin"], "/espace-client/messages");
  const { data } = await supabase
    .from("case_messages").select("id, body, created_at, case_id, cases!inner(number, client_id)")
    .eq("cases.client_id", profile.id).neq("author_id", profile.id).order("created_at", { ascending: false }).limit(30);
  return (
    <div className="container-x py-8">
      <h1 className="text-3xl">Mes messages</h1><ClientNav />
      {!data?.length ? <p className="card text-slate-600">Aucun message reçu.</p> : (
        <ul className="grid gap-2">
          {data.map((m: any) => (
            <li key={m.id} className="card !p-3 text-sm">
              <Link href={`/suivi/${m.case_id}`} className="font-semibold text-emerald-700 underline">{m.cases?.number}</Link>
              <p className="mt-1">{m.body}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
