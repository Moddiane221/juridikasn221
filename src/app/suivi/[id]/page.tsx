import Link from "next/link";
import { notFound } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/guard";
import { createClient } from "@/lib/supabase/server";
import { CASE_STATUSES, formatFCFA, statusLabel } from "@/lib/catalog";

export const dynamic = "force-dynamic";
export const metadata = { title: "Suivi de dossier" };

const ALLOWED = ["application/pdf", "image/jpeg", "image/png", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];

async function sendMessage(formData: FormData) {
  "use server";
  const id = String(formData.get("case_id"));
  const body = String(formData.get("body") ?? "").trim();
  if (!body) return;
  const supabase = createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return;
  await supabase.from("case_messages").insert({ case_id: id, author_id: data.user.id, body: body.slice(0, 5000) });
  revalidatePath(`/suivi/${id}`);
}

async function uploadDoc(formData: FormData) {
  "use server";
  const id = String(formData.get("case_id"));
  const final = formData.get("is_final") === "1";
  const file = formData.get("file") as File | null;
  if (!file || !file.size || file.size > 10 * 1024 * 1024 || !ALLOWED.includes(file.type)) return;
  const supabase = createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return;
  const path = `${id}/${Date.now()}-${file.name.replace(/[^\w.\-]+/g, "_")}`;
  const up = await supabase.storage.from("case-documents").upload(path, file, { contentType: file.type });
  if (up.error) return;
  await supabase.from("case_documents").insert({ case_id: id, uploaded_by: data.user.id, storage_path: path, file_name: file.name, mime_type: file.type, is_final: final });
  revalidatePath(`/suivi/${id}`);
}

async function proStatus(formData: FormData) {
  "use server";
  const id = String(formData.get("case_id"));
  await createClient().rpc("pro_set_status", { cid: id, new_status: String(formData.get("status")) });
  revalidatePath(`/suivi/${id}`);
}

export default async function Tracking({ params }: { params: { id: string } }) {
  const { profile, supabase } = await requireRole(["client", "juriste", "avocat", "admin"], `/suivi/${params.id}`);
  const { data: c } = await supabase.from("cases").select("*").eq("id", params.id).single();
  if (!c) notFound(); // RLS hides cases the user cannot access
  const [{ data: msgs }, { data: docs }, { data: pay }] = await Promise.all([
    supabase.from("case_messages").select("id, body, author_id, created_at, profiles(first_name, role)").eq("case_id", c.id).order("created_at"),
    supabase.from("case_documents").select("id, file_name, is_final, uploaded_by, created_at").eq("case_id", c.id).order("created_at"),
    supabase.from("payments").select("receipt_no, status").eq("case_id", c.id).eq("status", "succeeded").limit(1),
  ]);
  const isPro = profile.role === "juriste" || profile.role === "avocat";
  const idx = CASE_STATUSES.findIndex(([k]) => k === c.status);

  return (
    <div className="container-x max-w-3xl py-8">
      <p className="text-xs font-bold text-gold-600">Dossier {c.number}</p>
      <h1 className="text-3xl">{c.service_name}</h1>
      <p className="text-sm text-slate-500">{formatFCFA(c.amount_fcfa)}{pay?.[0]?.receipt_no ? ` · Reçu ${pay[0].receipt_no}` : ""}</p>

      <ol className="mt-5 grid gap-1 text-sm sm:grid-cols-2">
        {CASE_STATUSES.map(([k, l], i) => (
          <li key={k} className={`rounded-lg px-3 py-2 ${i < idx ? "bg-emerald-50 text-emerald-800" : i === idx ? "bg-gold font-bold text-forest-900" : "bg-mist text-slate-400"}`}>{i + 1}. {l}</li>
        ))}
      </ol>

      {c.status === "awaiting_payment" && profile.role === "client" && <Link href={`/paiement/${c.id}`} className="btn-primary mt-4">Payer pour ouvrir le dossier</Link>}

      {isPro && (
        <form action={proStatus} className="card mt-5 flex flex-wrap items-center gap-2">
          <input type="hidden" name="case_id" value={c.id} />
          <span className="text-sm font-semibold">Faire évoluer le statut :</span>
          <select name="status" className="input !min-h-[44px] w-auto"><option value="in_progress">En cours de traitement</option><option value="docs_requested">Documents complémentaires demandés</option><option value="awaiting_validation">En attente de validation</option></select>
          <button className="btn-green !min-h-[44px]">Appliquer</button>
        </form>
      )}

      <section className="card mt-5"><h2 className="text-xl">Description</h2><p className="mt-2 whitespace-pre-wrap text-sm">{c.description}</p></section>

      <section className="card mt-5">
        <h2 className="text-xl">Documents</h2>
        <ul className="mt-2 space-y-1 text-sm">
          {docs?.map((d) => (<li key={d.id} className="flex justify-between"><span>{d.is_final ? "✅ Final · " : "📎 "}{d.file_name}</span><a className="font-semibold text-emerald-700 underline" href={`/api/documents/${d.id}`}>Télécharger</a></li>))}
          {!docs?.length && <li className="text-slate-500">Aucun document.</li>}
        </ul>
        {c.status !== "awaiting_payment" && c.status !== "draft" && (
          <form action={uploadDoc} className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
            <input type="hidden" name="case_id" value={c.id} />
            <input type="file" name="file" required accept=".pdf,.jpg,.jpeg,.png,.docx" className="input !p-2" />
            {isPro && <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="is_final" value="1" className="h-5 w-5" />Document final</label>}
            <button className="btn-outline !min-h-[44px]">Envoyer</button>
          </form>
        )}
      </section>

      <section className="card mt-5">
        <h2 className="text-xl">Échanges</h2>
        <ul className="mt-2 space-y-2">
          {msgs?.map((m: any) => (
            <li key={m.id} className={`rounded-xl p-3 text-sm ${m.author_id === profile.id ? "bg-emerald-50" : "bg-mist"}`}>
              <p className="text-xs font-semibold text-slate-500">{m.author_id === profile.id ? "Vous" : m.profiles?.role === "client" ? "Client" : "Professionnel"} · {new Date(m.created_at).toLocaleString("fr-FR")}</p>
              <p className="mt-1 whitespace-pre-wrap">{m.body}</p>
            </li>
          ))}
          {!msgs?.length && <li className="text-sm text-slate-500">Aucun message.</li>}
        </ul>
        <form action={sendMessage} className="mt-3 space-y-2">
          <input type="hidden" name="case_id" value={c.id} />
          <textarea name="body" required maxLength={5000} className="input min-h-[90px]" placeholder={isPro ? "Question ou commentaire pour le client…" : "Votre message…"} />
          <button className="btn-green w-full sm:w-auto">Envoyer</button>
        </form>
      </section>
      <p className="mt-4 text-xs text-slate-500">Statut actuel : {statusLabel(c.status)}</p>
    </div>
  );
}
