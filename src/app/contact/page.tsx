import { whatsappUrl } from "@/lib/catalog";

export const metadata = { title: "Contact" };

export default function Contact({ searchParams }: { searchParams: { objet?: string } }) {
  const devis = searchParams.objet?.startsWith("devis");
  const msg = devis
    ? "Bonjour 123JURISTE, je souhaite obtenir un devis pour une prestation juridique."
    : undefined;
  return (
    <div className="container-x max-w-2xl py-10">
      <h1 className="text-4xl font-bold">{devis ? "Demander un devis" : "Contact"}</h1>
      <p className="mt-3 text-slate-600">Le moyen le plus rapide de nous joindre est WhatsApp. Nous répondons en français.</p>
      <div className="card mt-6">
        <p className="text-lg font-semibold text-forest">+221 77 407 55 93</p>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <a className="btn-primary" href={whatsappUrl(msg)} target="_blank" rel="noopener noreferrer">Écrire sur WhatsApp</a>
          <a className="btn-outline" href="tel:+221774075593">Appeler</a>
        </div>
      </div>
    </div>
  );
}
