"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { CATEGORIES, formatFCFA, FEES_NOTICE, DISCLAIMER, type Tariff } from "@/lib/catalog";
import { createClient } from "@/lib/supabase/client";

const EXTRA: Record<string, { key: string; label: string; type?: string }[]> = {
  famille: [{ key: "date_mariage", label: "Date du mariage (si concerné)", type: "date" }, { key: "enfants", label: "Nombre d'enfants mineurs", type: "number" }, { key: "accord", label: "L'autre partie est-elle d'accord ? (oui / non / je ne sais pas)" }],
  travail: [{ key: "employeur", label: "Nom de l'employeur" }, { key: "anciennete", label: "Ancienneté (années)", type: "number" }, { key: "date_faits", label: "Date des faits", type: "date" }],
  immobilier: [{ key: "lieu", label: "Localisation du bien (quartier, ville)" }, { key: "role", label: "Votre rôle (propriétaire, locataire, acquéreur)" }, { key: "procedure", label: "Une procédure est-elle déjà en cours ?" }],
  penal: [{ key: "convocation", label: "Date de convocation (si reçue)", type: "date" }, { key: "plainte", label: "Une plainte a-t-elle été déposée ? (oui / non)" }],
  documents: [{ key: "document", label: "Document concerné" }, { key: "administration", label: "Administration destinataire" }],
  entreprise: [{ key: "associes", label: "Nombre d'associés", type: "number" }, { key: "activite", label: "Activité prévue" }, { key: "capital", label: "Capital envisagé (FCFA)", type: "number" }],
  autres: [{ key: "partie_adverse", label: "Partie adverse (si connue)" }],
};

const ALLOWED = ["application/pdf", "image/jpeg", "image/png", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];
const STEPS = ["Catégorie", "Prestation", "Problème", "Détails", "Pièces", "Récapitulatif", "Tarif"];

export default function CaseWizard({ tariffs, initialCategory, initialService }: { tariffs: Tariff[]; initialCategory?: string; initialService?: string }) {
  const router = useRouter();
  const startCat = CATEGORIES.find((c) => c.slug === initialCategory)?.slug ?? "";
  const [step, setStep] = useState(startCat ? (initialService ? 3 : 2) : 1);
  const [cat, setCat] = useState(startCat);
  const [service, setService] = useState(initialService ?? "");
  const [description, setDescription] = useState("");
  const [details, setDetails] = useState<Record<string, string>>({});
  const [files, setFiles] = useState<File[]>([]);
  const [tariffId, setTariffId] = useState("");
  const [urgent, setUrgent] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const category = CATEGORIES.find((c) => c.slug === cat);
  const options = useMemo(() => tariffs.filter((t) => t.categories.includes("*") || t.categories.includes(cat)), [tariffs, cat]);
  const tariff = options.find((t) => t.id === tariffId);

  function next() {
    setError("");
    if (step === 1 && !cat) return setError("Choisissez une catégorie.");
    if (step === 2 && !service) return setError("Choisissez une prestation.");
    if (step === 3 && description.trim().length < 30) return setError("Décrivez votre problème en au moins quelques phrases (30 caractères).");
    setStep(step + 1);
  }

  function onFiles(list: FileList | null) {
    if (!list) return;
    const ok: File[] = [];
    for (const f of Array.from(list)) {
      if (!ALLOWED.includes(f.type)) { setError(`Format refusé : ${f.name}. Formats acceptés : PDF, JPG, PNG, DOCX.`); continue; }
      if (f.size > 10 * 1024 * 1024) { setError(`${f.name} dépasse 10 Mo.`); continue; }
      ok.push(f);
    }
    setFiles((prev) => [...prev, ...ok].slice(0, 10));
  }

  async function submit() {
    if (!tariff) return setError("Choisissez un tarif.");
    if (tariff.price === null) return router.push("/contact?objet=devis");
    setBusy(true); setError("");
    try {
      const supabase = createClient();
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) return router.push("/connexion?next=/espace-client/nouveau-dossier");

      const { data: created, error: e1 } = await supabase.from("cases").insert({
        client_id: auth.user.id, category_slug: cat, service_name: service, tariff_id: tariff.id,
        description, details, urgent,
      }).select("id").single();
      if (e1 || !created) throw new Error("Impossible de créer le dossier.");

      for (const f of files) {
        const safe = f.name.replace(/[^\w.\-]+/g, "_");
        const path = `${created.id}/${Date.now()}-${safe}`;
        const up = await supabase.storage.from("case-documents").upload(path, f, { contentType: f.type });
        if (up.error) throw new Error(`Échec de l'envoi de ${f.name}.`);
        await supabase.from("case_documents").insert({ case_id: created.id, uploaded_by: auth.user.id, storage_path: path, file_name: f.name, mime_type: f.type });
      }
      const { error: e2 } = await supabase.rpc("submit_case", { cid: created.id });
      if (e2) throw new Error("Impossible de soumettre le dossier.");
      router.push(`/paiement/${created.id}`);
    } catch (e: any) {
      setError(e.message || "Une erreur est survenue.");
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <ol className="mb-6 flex gap-1" aria-label="Progression">
        {STEPS.map((s, i) => (
          <li key={s} className={`h-2 flex-1 rounded-full ${i + 1 <= step ? "bg-emerald" : "bg-slate-200"}`} title={s} />
        ))}
      </ol>
      <p className="mb-1 text-sm font-semibold text-emerald-700">Étape {step} sur {STEPS.length} · {STEPS[step - 1]}</p>

      <div className="card space-y-4">
        {step === 1 && (
          <div className="grid gap-3 sm:grid-cols-2">
            {CATEGORIES.map((c) => (
              <button key={c.slug} type="button" onClick={() => { setCat(c.slug); setService(""); setTariffId(""); }}
                className={`flex min-h-[64px] items-center gap-3 rounded-xl border-2 p-3 text-left font-semibold ${cat === c.slug ? "border-emerald bg-emerald-50" : "border-slate-200"}`}>
                <span className="text-2xl">{c.icon}</span>{c.name}
              </button>
            ))}
          </div>
        )}
        {step === 2 && category && (
          <div className="grid gap-2">
            {category.services.map((s) => (
              <button key={s} type="button" onClick={() => setService(s)} className={`min-h-[48px] rounded-xl border-2 p-3 text-left text-sm font-medium ${service === s ? "border-emerald bg-emerald-50" : "border-slate-200"}`}>{s}</button>
            ))}
          </div>
        )}
        {step === 3 && (
          <div>
            <label className="label" htmlFor="desc">Décrivez votre problème en détail</label>
            <textarea id="desc" className="input min-h-[180px]" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Faits, dates, personnes concernées, ce que vous souhaitez obtenir…" />
            <label className="mt-3 flex items-start gap-3 text-sm"><input type="checkbox" className="mt-1 h-5 w-5" checked={urgent} onChange={(e) => setUrgent(e.target.checked)} />
              <span>Situation urgente (convocation, garde à vue, expulsion imminente). L&apos;administration examinera votre demande en priorité.</span></label>
          </div>
        )}
        {step === 4 && (
          <div className="space-y-4">
            {(EXTRA[cat] ?? []).map((f) => (
              <div key={f.key}><label className="label" htmlFor={f.key}>{f.label}</label>
                <input id={f.key} type={f.type ?? "text"} className="input" value={details[f.key] ?? ""} onChange={(e) => setDetails({ ...details, [f.key]: e.target.value })} /></div>
            ))}
          </div>
        )}
        {step === 5 && (
          <div>
            <label className="label" htmlFor="files">Pièces justificatives (PDF, JPG, PNG, DOCX · 10 Mo max · 10 fichiers max)</label>
            <input id="files" type="file" multiple accept=".pdf,.jpg,.jpeg,.png,.docx" className="input !p-3" onChange={(e) => onFiles(e.target.files)} />
            <ul className="mt-3 space-y-1 text-sm">
              {files.map((f, i) => (<li key={i} className="flex justify-between rounded-lg bg-mist px-3 py-2">{f.name}<button type="button" className="font-semibold text-red-700" onClick={() => setFiles(files.filter((_, j) => j !== i))}>Retirer</button></li>))}
            </ul>
            <p className="mt-2 text-xs text-slate-500">Les fichiers sont stockés dans un espace privé.</p>
          </div>
        )}
        {step === 6 && (
          <dl className="space-y-3 text-sm">
            <div><dt className="font-semibold">Catégorie</dt><dd>{category?.name}</dd></div>
            <div><dt className="font-semibold">Prestation</dt><dd>{service}</dd></div>
            <div><dt className="font-semibold">Description</dt><dd className="whitespace-pre-wrap">{description}</dd></div>
            {Object.entries(details).filter(([, v]) => v).map(([k, v]) => <div key={k}><dt className="font-semibold">{k.replace(/_/g, " ")}</dt><dd>{v}</dd></div>)}
            <div><dt className="font-semibold">Pièces</dt><dd>{files.length ? files.map((f) => f.name).join(", ") : "Aucune"}</dd></div>
            {urgent && <div className="font-semibold text-red-700">Demande urgente</div>}
          </dl>
        )}
        {step === 7 && (
          <div className="space-y-3">
            <p className="text-sm text-slate-600">Choisissez la formule adaptée. Le prix est celui que vous paierez.</p>
            {options.map((t) => (
              <button key={t.id} type="button" onClick={() => setTariffId(t.id)} className={`flex min-h-[56px] w-full items-center justify-between gap-3 rounded-xl border-2 p-3 text-left ${tariffId === t.id ? "border-emerald bg-emerald-50" : "border-slate-200"}`}>
                <span className="text-sm font-medium">{t.label}</span><strong className="whitespace-nowrap">{formatFCFA(t.price, t.from)}</strong>
              </button>
            ))}
            <p className="text-xs text-slate-500">{FEES_NOTICE}</p>
            <p className="text-xs text-slate-500">{DISCLAIMER}</p>
            <p className="text-xs">Besoin d&apos;un autre service ? <Link className="underline" href="/contact?objet=devis">Demander un devis</Link></p>
          </div>
        )}

        {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm font-medium text-red-800">{error}</p>}

        <div className="flex gap-3 pt-2">
          {step > 1 && <button type="button" className="btn-outline flex-1" onClick={() => { setError(""); setStep(step - 1); }}>Retour</button>}
          {step < 7 ? (
            <button type="button" className="btn-green flex-1" onClick={next}>Continuer</button>
          ) : (
            <button type="button" className="btn-primary flex-1" disabled={busy || !tariff} onClick={submit}>
              {busy ? "Envoi…" : tariff?.price === null ? "Demander un devis" : `Payer ${tariff ? formatFCFA(tariff.price, tariff.from) : ""}`}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
