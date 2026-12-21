import Link from "next/link";
import { notFound } from "next/navigation";
import { CATEGORIES, categoryBySlug, formatFCFA, FEES_NOTICE } from "@/lib/catalog";
import { getTariffs } from "@/lib/data";

export const dynamicParams = false;
export const generateStaticParams = () => CATEGORIES.map((c) => ({ slug: c.slug }));

export default async function CategoryPage({ params }: { params: { slug: string } }) {
  const cat = categoryBySlug(params.slug);
  if (!cat) notFound();
  const tariffs = (await getTariffs()).filter((t) => t.categories.includes("*") || t.categories.includes(cat.slug));

  return (
    <div className="container-x py-10">
      <Link href="/services" className="text-sm font-semibold text-emerald-700">← Tous les services</Link>
      <h1 className="mt-2 text-4xl font-bold">{cat.icon} {cat.name}</h1>
      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <section>
          <h2 className="text-2xl">Prestations</h2>
          <ul className="mt-3 grid gap-2">
            {cat.services.map((s) => (
              <li key={s}><Link href={`/espace-client/nouveau-dossier?categorie=${cat.slug}&service=${encodeURIComponent(s)}`} className="card flex min-h-[48px] items-center justify-between !p-3 text-sm font-medium hover:border-emerald">{s}<span aria-hidden>→</span></Link></li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="text-2xl">Tarifs</h2>
          <ul className="mt-3 divide-y divide-slate-200 rounded-2xl border border-slate-200">
            {tariffs.map((t) => (
              <li key={t.id} className="flex items-center justify-between gap-3 p-3 text-sm">
                <span>{t.label}</span><strong className="whitespace-nowrap text-forest">{formatFCFA(t.price, t.from)}</strong>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-slate-500">{FEES_NOTICE}</p>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <Link href={`/espace-client/nouveau-dossier?categorie=${cat.slug}`} className="btn-primary">Soumettre mon dossier</Link>
            <Link href={`/contact?objet=devis-${cat.slug}`} className="btn-outline">Demander un devis</Link>
          </div>
        </section>
      </div>
    </div>
  );
}
