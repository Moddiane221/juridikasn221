import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/guard";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { CASE_STATUSES, formatFCFA, statusLabel } from "@/lib/catalog";

export const dynamic = "force-dynamic";
export const metadata = { title: "Administration" };

async function admin() {
  const supabase = createClient();
  const { data } = await supabase.auth.getUser();
  const { data: p } = await supabase.from("profiles").select("role").eq("id", data.user?.id ?? "").single();
  if (p?.role !== "admin") throw new Error("Interdit");
  return { supabase, uid: data.user!.id };
}
const done = () => revalidatePath("/admin");

async function assign(fd: FormData) { "use server"; const { supabase } = await admin(); await supabase.rpc("assign_case", { cid: String(fd.get("case")), pro: String(fd.get("pro")) }); done(); }
async function autoAssign(fd: FormData) { "use server"; const { supabase } = await admin(); await supabase.rpc("auto_assign_case", { cid: String(fd.get("case")) }); done(); }
async function setStatus(fd: FormData) { "use server"; const { supabase } = await admin(); await supabase.rpc("admin_set_status", { cid: String(fd.get("case")), new_status: String(fd.get("status")) }); done(); }
async function exception(fd: FormData) { "use server"; const { supabase } = await admin(); await supabase.rpc("admin_grant_exception", { cid: String(fd.get("case")), flag: fd.get("flag") === "1" }); done(); }
async function decidePro(fd: FormData) {
  "use server";
  const { supabase } = await admin();
  const id = String(fd.get("pro")); const ok = fd.get("decision") === "approve"; const kind = String(fd.get("kind"));
  await supabase.from("professionals").update({ status: ok ? "approved" : "rejected" }).eq("profile_id", id);
  await supabase.from("profiles").update({ role: ok ? kind : "client" }).eq("id", id);
  done();
}
async function saveTariff(fd: FormData) {
  "use server";
  const { supabase } = await admin();
  const raw = String(fd.get("price") ?? "").trim();
  await supabase.from("tariffs").update({ price_fcfa: raw === "" ? null : Math.max(0, parseInt(raw, 10) || 0), active: fd.get("active") === "on" }).eq("id", String(fd.get("id")));
  done();
}
async function refund(fd: FormData) {
  "use server";
  const { uid } = await admin();
  const svc = createServiceClient();
  const id = String(fd.get("payment"));
  const { data: pay } = await svc.from("payments").select("amount_fcfa, status").eq("id", id).single();
  if (!pay || pay.status !== "succeeded") return;
  // Records the refund. The money itself is returned from the payment provider's dashboard.
  await svc.from("refunds").insert({ payment_id: id, amount_fcfa: pay.amount_fcfa, reason: String(fd.get("reason") ?? ""), processed_by: uid });
  await svc.from("payments").update({ status: "refunded" }).eq("id", id);
  done();
}
async function closeComplaint(fd: FormData) { "use server"; const { supabase } = await admin(); await supabase.from("complaints").update({ status: "closed" }).eq("id", String(fd.get("id"))); done(); }

const count = async (q: any) => (await q).count ?? 0;

export default async function Admin() {
  const { supabase } = await requireRole(["admin"], "/admin");
  const head = { count: "exact" as const, head: true };
  const [clients, pros, total, awaiting, inProgress, finished] = await Promise.all([
    count(supabase.from("profiles").select("id", head).eq("role", "client")),
    count(supabase.from("professionals").select("profile_id", head).eq("status", "approved")),
    count(supabase.from("cases").select("id", head)),
    count(supabase.from("cases").select("id", head).eq("status", "awaiting_payment")),
    count(supabase.from("cases").select("id", head).in("status", ["assigned", "in_progress", "docs_requested", "awaiting_validation"])),
    count(supabase.from("cases").select("id", head).in("status", ["done", "archived"])),
  ]);
  const [{ data: paid }, { data: cases }, { data: approvedPros }, { data: pending }, { data: tariffs }, { data: payments }, { data: complaints }] = await Promise.all([
    supabase.from("payments").select("amount_fcfa").eq("status", "succeeded"),
    supabase.from("cases").select("id, number, service_name, category_slug, status, urgent, payment_exception, assigned_to").order("created_at", { ascending: false }).limit(40),
    supabase.from("professionals").select("profile_id, kind, specialties, profiles(first_name, last_name)").eq("status", "approved"),
    supabase.from("professionals").select("profile_id, kind, title, qualifications, bar_or_licence_number, profiles(first_name, last_name)").eq("status", "pending"),
    supabase.from("tariffs").select("*").order("sort_order"),
    supabase.from("payments").select("id, amount_fcfa, status, provider, receipt_no, cases(number)").order("created_at", { ascending: false }).limit(30),
    supabase.from("complaints").select("id, body, status, created_at").eq("status", "open"),
  ]);
  const revenue = (paid ?? []).reduce((s, p) => s + p.amount_fcfa, 0);
  const Stat = ({ l, v }: { l: string; v: string | number }) => (<div className="card !p-4"><p className="text-xs font-semibold uppercase text-slate-500">{l}</p><p className="mt-1 text-2xl font-bold text-forest">{v}</p></div>);

  return (
    <div className="container-x py-8">
      <h1 className="text-3xl">Tableau de bord administrateur</h1>
      <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat l="Clients" v={clients} /><Stat l="Juristes et avocats" v={pros} /><Stat l="Dossiers reçus" v={total} /><Stat l="Chiffre d'affaires" v={formatFCFA(revenue)} />
        <Stat l="En attente de paiement" v={awaiting} /><Stat l="En traitement" v={inProgress} /><Stat l="Terminés" v={finished} /><Stat l="Réclamations ouvertes" v={complaints?.length ?? 0} />
      </div>
      <div className="mt-4 flex flex-wrap gap-2 text-sm">
        <a className="btn-outline !min-h-[40px]" href="/api/admin/export?type=cases">Exporter dossiers (CSV)</a>
        <a className="btn-outline !min-h-[40px]" href="/api/admin/export?type=payments">Exporter transactions (CSV)</a>
      </div>

      <h2 className="mt-8 text-2xl">Dossiers</h2>
      <div className="mt-3 grid gap-3">
        {cases?.map((c) => (
          <div key={c.id} className="card text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div><strong className="text-gold-600">{c.number}</strong>{c.urgent ? " · URGENT" : ""} · {c.service_name}</div>
              <span className="rounded-full bg-mist px-3 py-1 text-xs font-semibold">{statusLabel(c.status)}</span>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <form action={assign} className="flex gap-1"><input type="hidden" name="case" value={c.id} />
                <select name="pro" className="input !min-h-[40px] !py-1 w-auto">{approvedPros?.filter((p) => p.specialties.includes(c.category_slug)).map((p: any) => <option key={p.profile_id} value={p.profile_id}>{p.profiles?.first_name} {p.profiles?.last_name} ({p.kind})</option>)}</select>
                <button className="btn-green !min-h-[40px] !px-3 !py-1">Affecter</button></form>
              <form action={autoAssign}><input type="hidden" name="case" value={c.id} /><button className="btn-outline !min-h-[40px] !px-3 !py-1">Auto</button></form>
              <form action={setStatus} className="flex gap-1"><input type="hidden" name="case" value={c.id} />
                <select name="status" className="input !min-h-[40px] !py-1 w-auto" defaultValue={c.status}>{CASE_STATUSES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
                <button className="btn-outline !min-h-[40px] !px-3 !py-1">Statut</button></form>
              <form action={exception}><input type="hidden" name="case" value={c.id} /><input type="hidden" name="flag" value={c.payment_exception ? "0" : "1"} />
                <button className="btn-outline !min-h-[40px] !px-3 !py-1">{c.payment_exception ? "Retirer l'exception de paiement" : "Prise en charge exceptionnelle"}</button></form>
            </div>
          </div>
        ))}
      </div>

      <h2 className="mt-8 text-2xl">Validation des professionnels ({pending?.length ?? 0})</h2>
      <div className="mt-3 grid gap-3">
        {pending?.map((p: any) => (
          <form key={p.profile_id} action={decidePro} className="card text-sm">
            <input type="hidden" name="pro" value={p.profile_id} /><input type="hidden" name="kind" value={p.kind} />
            <p><strong>{p.profiles?.first_name} {p.profiles?.last_name}</strong> · {p.kind} · {p.title}</p>
            <p className="text-slate-600">Habilitation : {p.bar_or_licence_number}</p><p className="whitespace-pre-wrap text-slate-600">{p.qualifications}</p>
            <p className="mt-2 text-xs text-slate-500">Vérifiez l&apos;inscription au Barreau ou l&apos;habilitation auprès de l&apos;ordre compétent avant d&apos;approuver.</p>
            <div className="mt-2 flex gap-2"><button name="decision" value="approve" className="btn-green !min-h-[40px] !px-4 !py-1">Approuver</button><button name="decision" value="reject" className="btn-outline !min-h-[40px] !px-4 !py-1">Refuser</button></div>
          </form>
        ))}
      </div>

      <h2 className="mt-8 text-2xl">Tarifs</h2>
      <div className="mt-3 grid gap-2">
        {tariffs?.map((t) => (
          <form key={t.id} action={saveTariff} className="card flex flex-wrap items-center gap-2 !p-3 text-sm">
            <input type="hidden" name="id" value={t.id} /><span className="min-w-[200px] flex-1">{t.label}</span>
            <input name="price" defaultValue={t.price_fcfa ?? ""} inputMode="numeric" placeholder="Sur devis" className="input !min-h-[40px] w-32" aria-label={`Prix ${t.label}`} />
            <label className="flex items-center gap-1"><input type="checkbox" name="active" defaultChecked={t.active} className="h-5 w-5" />Actif</label>
            <button className="btn-green !min-h-[40px] !px-3 !py-1">Enregistrer</button>
          </form>
        ))}
      </div>

      <h2 className="mt-8 text-2xl">Transactions et remboursements</h2>
      <div className="mt-3 grid gap-2">
        {payments?.map((p: any) => (
          <div key={p.id} className="card flex flex-wrap items-center justify-between gap-2 !p-3 text-sm">
            <span>{p.cases?.number} · {formatFCFA(p.amount_fcfa)} · {p.provider} · <em>{p.status}</em> {p.receipt_no ?? ""}</span>
            {p.status === "succeeded" && (<form action={refund} className="flex gap-1"><input type="hidden" name="payment" value={p.id} /><input name="reason" placeholder="Motif" className="input !min-h-[40px] w-40" /><button className="btn-outline !min-h-[40px] !px-3 !py-1">Marquer remboursé</button></form>)}
          </div>
        ))}
      </div>
      <p className="mt-2 text-xs text-slate-500">« Marquer remboursé » enregistre l&apos;opération. Le remboursement effectif se fait depuis l&apos;interface de votre prestataire de paiement.</p>

      <h2 className="mt-8 text-2xl">Réclamations</h2>
      <div className="mt-3 grid gap-2">
        {complaints?.map((c) => (<form key={c.id} action={closeComplaint} className="card flex items-center justify-between gap-2 !p-3 text-sm"><input type="hidden" name="id" value={c.id} /><span>{c.body}</span><button className="btn-outline !min-h-[40px] !px-3 !py-1">Clôturer</button></form>))}
        {!complaints?.length && <p className="text-sm text-slate-500">Aucune réclamation ouverte.</p>}
      </div>
    </div>
  );
}
