import Link from "next/link";
import { CATEGORIES } from "@/lib/catalog";

export const metadata = { title: "Nos services" };

export default function Services() {
  return (
    <div className="container-x py-10">
      <h1 className="text-4xl font-bold">Nos services juridiques</h1>
      <p className="mt-2 max-w-2xl text-slate-600">Sept domaines, des dizaines de prestations. Choisissez votre sujet pour voir le détail et les tarifs.</p>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {CATEGORIES.map((c) => (
          <Link key={c.slug} href={`/services/${c.slug}`} className="card transition hover:border-emerald hover:shadow-md">
            <div className="flex items-center gap-3"><span className="text-3xl">{c.icon}</span><h2 className="text-xl">{c.letter}. {c.name}</h2></div>
            <p className="mt-3 text-sm text-slate-600">{c.services.length} prestations</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
