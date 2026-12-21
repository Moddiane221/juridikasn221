import Link from "next/link";
import { CATEGORIES } from "@/lib/catalog";

const STEPS = [
  ["1", "Décrivez", "Choisissez votre sujet et expliquez votre situation."],
  ["2", "Payez", "Le tarif est affiché avant le paiement (Wave, Orange Money, carte)."],
  ["3", "Suivez", "Un professionnel qualifié traite votre dossier et vous répond."],
];

export default function Home() {
  return (
    <>
      <section className="bg-gradient-to-br from-forest-900 via-forest to-forest-700 text-white">
        <div className="container-x py-14 sm:py-20">
          <p className="mb-3 inline-block rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-gold">LegalTech · Sénégal</p>
          <h1 className="max-w-3xl text-4xl font-bold leading-tight !text-white sm:text-5xl">Votre problème juridique, notre expertise.</h1>
          <p className="mt-5 max-w-2xl text-lg text-emerald-50/90">
            Divorce, création d&apos;entreprise, litiges, contrats et démarches administratives : trouvez un professionnel qualifié pour vous accompagner.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/espace-client/nouveau-dossier" className="btn-primary">Soumettre mon dossier</Link>
            <Link href="/services" className="btn-light">Découvrir nos services</Link>
          </div>
          <form action="/assistant" className="mt-10 flex max-w-2xl flex-col gap-2 rounded-2xl bg-white p-2 shadow-xl sm:flex-row" role="search">
            <label htmlFor="q" className="sr-only">Quel est votre problème juridique ?</label>
            <input id="q" name="q" required minLength={5} placeholder="Quel est votre problème juridique ?" className="input border-0 text-slate-900 focus:ring-0" />
            <button className="btn-green sm:w-auto" type="submit">Rechercher</button>
          </form>
        </div>
      </section>

      <section className="container-x py-14">
        <h2 className="text-3xl font-bold">Nos domaines d&apos;intervention</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((c) => (
            <Link key={c.slug} href={`/services/${c.slug}`} className="card group transition hover:-translate-y-0.5 hover:border-emerald hover:shadow-md">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-2xl">{c.icon}</span>
              <h3 className="mt-3 text-xl">{c.name}</h3>
              <p className="mt-1 line-clamp-2 text-sm text-slate-600">{c.services.slice(0, 4).join(" · ")}…</p>
              <span className="mt-3 inline-block text-sm font-semibold text-emerald-700 group-hover:underline">Voir les prestations →</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-mist py-14">
        <div className="container-x">
          <h2 className="text-3xl font-bold">Comment ça marche</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {STEPS.map(([n, t, d]) => (
              <div key={n} className="card">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gold font-bold text-forest-900">{n}</span>
                <h3 className="mt-3 text-xl">{t}</h3><p className="mt-1 text-slate-600">{d}</p>
              </div>
            ))}
          </div>
          <Link href="/assistant" className="btn-green mt-8">Essayer 123JURISTE ASSISTANT</Link>
        </div>
      </section>
    </>
  );
}
