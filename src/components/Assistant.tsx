"use client";
import Link from "next/link";
import { useState } from "react";

type Answer = {
  category: { slug: string; name: string; icon: string } | null;
  service: string | null;
  questions: string[];
  documents: string[];
  tariffLabel: string | null;
  tariffPrice: string | null;
  tariffId: string | null;
  note: string;
};

const EXAMPLES = [
  "Je veux divorcer, mais mon conjoint refuse.",
  "Mon employeur refuse de me payer.",
  "J'ai acheté un terrain qui fait l'objet d'un litige.",
  "Je veux créer une société avec deux associés.",
  "Mon locataire refuse de quitter mon logement.",
];

export default function Assistant({ initial = "" }: { initial?: string }) {
  const [text, setText] = useState(initial);
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function ask(value = text) {
    if (value.trim().length < 5) return setError("Décrivez votre problème en quelques mots.");
    setError(""); setLoading(true);
    try {
      const r = await fetch("/api/assistant", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: value }) });
      if (!r.ok) throw new Error();
      setAnswer(await r.json());
    } catch {
      setError("Service momentanément indisponible. Réessayez ou écrivez-nous sur WhatsApp.");
    } finally { setLoading(false); }
  }

  return (
    <div className="card">
      <h2 className="text-2xl">123JURISTE ASSISTANT</h2>
      <p className="mt-1 text-sm text-slate-600">Décrivez votre situation avec vos mots. L&apos;assistant vous oriente vers la bonne prestation.</p>
      <textarea
        className="input mt-4 min-h-[110px]" value={text} onChange={(e) => setText(e.target.value)}
        placeholder="Quel est votre problème juridique ?" aria-label="Votre problème juridique"
      />
      <div className="mt-3 flex flex-wrap gap-2">
        {EXAMPLES.map((e) => (
          <button key={e} type="button" onClick={() => { setText(e); ask(e); }} className="rounded-full bg-emerald-50 px-3 py-1.5 text-left text-xs font-medium text-emerald-700 hover:bg-emerald-100">{e}</button>
        ))}
      </div>
      {error && <p role="alert" className="mt-3 text-sm font-medium text-red-700">{error}</p>}
      <button type="button" onClick={() => ask()} disabled={loading} className="btn-green mt-4 w-full sm:w-auto">{loading ? "Analyse…" : "Analyser mon problème"}</button>

      {answer && (
        <div className="mt-6 space-y-4 border-t border-slate-200 pt-5" aria-live="polite">
          {answer.category ? (
            <>
              <p className="text-lg font-semibold text-forest">{answer.category.icon} {answer.category.name}{answer.service ? ` · ${answer.service}` : ""}</p>
              <div><h3 className="text-base">Questions pour mieux vous aider</h3><ul className="ml-5 mt-1 list-disc text-sm">{answer.questions.map((q) => <li key={q}>{q}</li>)}</ul></div>
              <div><h3 className="text-base">Documents utiles</h3><ul className="ml-5 mt-1 list-disc text-sm">{answer.documents.map((d) => <li key={d}>{d}</li>)}</ul></div>
              <div className="rounded-xl bg-gold-100 p-4 text-sm">
                <strong>{answer.tariffLabel}</strong> : {answer.tariffPrice}
                <p className="mt-1 text-xs text-slate-600">Le tarif définitif est affiché avant le paiement.</p>
              </div>
              <Link href={`/espace-client/nouveau-dossier?categorie=${answer.category.slug}`} className="btn-primary w-full sm:w-auto">Soumettre mon dossier</Link>
            </>
          ) : (
            <ul className="ml-5 list-disc text-sm">{answer.questions.map((q) => <li key={q}>{q}</li>)}</ul>
          )}
          <p className="rounded-lg bg-slate-50 p-3 text-xs text-slate-600">{answer.note}</p>
        </div>
      )}
    </div>
  );
}
