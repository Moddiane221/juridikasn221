import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireRole } from "@/lib/guard";
import { formatFCFA, FEES_NOTICE, DISCLAIMER } from "@/lib/catalog";
import { paymentConfigured, isTestKey } from "@/lib/payments";
import PayButtons from "@/components/PayButtons";

export const dynamic = "force-dynamic";
export const metadata = { title: "Paiement" };

export default async function PayPage({ params, searchParams }: { params: { id: string }; searchParams: { statut?: string } }) {
  const { profile, supabase } = await requireRole(["client", "admin"], `/paiement/${params.id}`);
  const { data: c } = await supabase.from("cases").select("id, number, service_name, amount_fcfa, status, client_id").eq("id", params.id).single();
  if (!c || c.client_id !== profile.id) notFound();
  if (c.status !== "awaiting_payment" && c.status !== "draft") redirect(`/suivi/${c.id}`);

  const sandbox = process.env.NODE_ENV !== "production" && process.env.PAYMENT_SANDBOX_FAKE === "true";
  const ready = paymentConfigured() || sandbox;

  return (
    <div className="container-x max-w-xl py-10">
      <h1 className="text-3xl">Paiement</h1>
      <div className="card mt-4 space-y-2">
        <p className="text-xs font-bold text-gold-600">Dossier {c.number}</p>
        <p className="font-semibold">{c.service_name}</p>
        <p className="text-3xl font-bold text-forest">{formatFCFA(c.amount_fcfa)}</p>
        <p className="text-xs text-slate-500">{FEES_NOTICE}</p>
        <p className="text-xs text-slate-500">{DISCLAIMER}</p>
      </div>
      {searchParams.statut === "echec" && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-800">Le paiement n&apos;a pas abouti. Vous pouvez réessayer.</p>}
      {searchParams.statut === "attente" && <p role="status" className="mt-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">Paiement en cours de vérification. Votre dossier sera ouvert dès confirmation par le prestataire.</p>}
      {ready ? (
        <PayButtons caseId={c.id} sandbox={sandbox} testMode={isTestKey()} defaultPhone={profile.phone ?? ""} />
      ) : (
        <p className="card mt-4 text-sm">Le paiement en ligne n&apos;est pas encore activé sur cette plateforme. Contactez-nous sur WhatsApp : +221 77 407 55 93.</p>
      )}
      <Link href="/espace-client" className="mt-6 inline-block text-sm underline">Payer plus tard</Link>
    </div>
  );
}
