import Link from "next/link";
import { formatFCFA, FEES_NOTICE, DISCLAIMER } from "@/lib/catalog";
import { getTariffs } from "@/lib/data";

export const metadata = { title: "Tarifs" };

export default async function Tarifs() {
  const tariffs = await getTariffs();
  const groups = [...new Set(tariffs.map((t) => t.group))];
  return (
    <div className="container-x py-10">
      <h1 className="text-4xl font-bold">Tarifs</h1>
      <p className="mt-2 text-slate-600">Tous les prix sont en FCFA et affichés avant tout paiement.</p>
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {groups.map((g) => (
          <section key={g} className="card !p-0 overflow-hidden">
            <h2 className="bg-forest px-5 py-3 text-lg !text-white">{g}</h2>
            <ul className="divide-y divide-slate-100">
              {tariffs.filter((t) => t.group === g).map((t) => (
                <li key={t.id} className="flex items-center justify-between gap-3 px-5 py-3 text-sm">
                  <span>{t.label}</span><strong className="whitespace-nowrap">{formatFCFA(t.price, t.from)}</strong>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <div className="mt-6 rounded-2xl bg-gold-100 p-5 text-sm">
        <p>{FEES_NOTICE}</p><p className="mt-2">{DISCLAIMER}</p>
        <Link href="/contact?objet=devis" className="btn-green mt-4">Demander un devis</Link>
      </div>
    </div>
  );
}
