import Link from "next/link";

export const metadata = { title: "Comment ça marche" };

const STEPS = [
  ["Créez votre compte", "Inscription gratuite avec votre téléphone ou votre email."],
  ["Choisissez la prestation", "Sélectionnez la catégorie puis la prestation adaptée."],
  ["Décrivez votre problème", "Expliquez les faits et ajoutez vos pièces (PDF, JPG, PNG, DOCX)."],
  ["Vérifiez le tarif", "Le récapitulatif et le prix sont affichés avant de payer."],
  ["Payez en ligne", "Wave, Orange Money ou carte bancaire. Un reçu vous est remis."],
  ["Suivez votre dossier", "Un numéro de dossier est généré. Échangez avec le professionnel affecté."],
  ["Recevez vos documents", "Téléchargez les documents finalisés depuis votre espace."],
];

export default function How() {
  return (
    <div className="container-x max-w-3xl py-10">
      <h1 className="text-4xl font-bold">Comment ça marche</h1>
      <ol className="mt-8 space-y-4">
        {STEPS.map(([t, d], i) => (
          <li key={t} className="card flex gap-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold font-bold text-forest-900">{i + 1}</span>
            <div><h2 className="text-lg">{t}</h2><p className="text-sm text-slate-600">{d}</p></div>
          </li>
        ))}
      </ol>
      <p className="mt-6 text-sm text-slate-600">Votre dossier n&apos;est transmis en traitement qu&apos;après confirmation du paiement, sauf urgence ou prise en charge exceptionnelle validée par l&apos;administration.</p>
      <Link href="/espace-client/nouveau-dossier" className="btn-primary mt-6">Soumettre mon dossier</Link>
    </div>
  );
}
