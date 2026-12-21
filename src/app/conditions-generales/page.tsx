import { DISCLAIMER, FEES_NOTICE } from "@/lib/catalog";

export const metadata = { title: "Conditions générales d'utilisation" };

export default function Cgu() {
  return (
    <div className="container-x max-w-3xl space-y-3 py-10 leading-relaxed">
      <h1 className="text-4xl font-bold">Conditions générales d&apos;utilisation</h1>
      <p className="rounded-xl bg-gold-100 p-4 text-sm"><strong>Modèle à faire valider</strong> par un avocat inscrit au Sénégal avant publication.</p>
      <h2 className="text-2xl">1. Objet</h2><p>Les présentes conditions encadrent l&apos;usage de la plateforme 123JURISTE, qui met en relation des clients avec des juristes, conseillers juridiques et avocats partenaires.</p>
      <h2 className="text-2xl">2. Compte</h2><p>Le client fournit des informations exactes et protège ses identifiants.</p>
      <h2 className="text-2xl">3. Prix et paiement</h2><p>Les prix sont en FCFA et affichés avant paiement. Le dossier n&apos;est traité qu&apos;après confirmation du paiement, sauf urgence ou prise en charge exceptionnelle validée par l&apos;administration. {FEES_NOTICE}</p>
      <h2 className="text-2xl">4. Absence de garantie de résultat</h2><p>{DISCLAIMER}</p>
      <h2 className="text-2xl">5. Professionnels</h2><p>Les prestations réservées aux avocats ou à d&apos;autres professionnels réglementés sont confiées exclusivement aux personnes habilitées. L&apos;assistant en ligne n&apos;est pas un avocat et ses indications doivent être vérifiées par un professionnel qualifié.</p>
      <h2 className="text-2xl">6. Remboursements et réclamations</h2><p>Toute demande est examinée par l&apos;administration. Contact : WhatsApp +221 77 407 55 93.</p>
      <h2 className="text-2xl">7. Droit applicable</h2><p>Droit sénégalais. [Juridiction compétente à compléter.]</p>
    </div>
  );
}
