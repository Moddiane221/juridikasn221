import Link from "next/link";

const ITEMS = [
  ["/espace-client", "Mes dossiers"],
  ["/espace-client/nouveau-dossier", "Nouveau dossier"],
  ["/espace-client/documents", "Mes documents"],
  ["/espace-client/paiements", "Mes paiements"],
  ["/espace-client/factures", "Mes factures"],
  ["/espace-client/messages", "Mes messages"],
  ["/espace-client/profil", "Mon profil"],
] as const;

export default function ClientNav() {
  return (
    <nav aria-label="Espace client" className="-mx-4 mb-6 flex gap-2 overflow-x-auto px-4 pb-2">
      {ITEMS.map(([href, label]) => (
        <Link key={href} href={href} className="whitespace-nowrap rounded-full border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-forest hover:border-emerald hover:bg-emerald-50">{label}</Link>
      ))}
    </nav>
  );
}
