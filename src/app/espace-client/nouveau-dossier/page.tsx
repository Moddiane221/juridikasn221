import ClientNav from "@/components/ClientNav";
import CaseWizard from "@/components/CaseWizard";
import { requireRole } from "@/lib/guard";
import { getTariffs } from "@/lib/data";

export const dynamic = "force-dynamic";
export const metadata = { title: "Nouveau dossier" };

export default async function NewCase({ searchParams }: { searchParams: { categorie?: string; service?: string } }) {
  await requireRole(["client", "admin"], "/espace-client/nouveau-dossier");
  const tariffs = await getTariffs();
  return (
    <div className="container-x py-8">
      <h1 className="text-3xl">Soumettre mon dossier</h1>
      <ClientNav />
      <CaseWizard tariffs={tariffs} initialCategory={searchParams.categorie} initialService={searchParams.service} />
    </div>
  );
}
