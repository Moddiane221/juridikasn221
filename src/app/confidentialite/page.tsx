export const metadata = { title: "Politique de confidentialité" };

export default function Privacy() {
  return (
    <div className="container-x max-w-3xl space-y-3 py-10 leading-relaxed">
      <h1 className="text-4xl font-bold">Politique de confidentialité</h1>
      <p className="rounded-xl bg-gold-100 p-4 text-sm"><strong>Modèle à faire valider</strong> par un avocat, et à rapprocher de la loi sénégalaise sur les données personnelles (déclaration ou autorisation auprès de la CDP si requis).</p>
      <h2 className="text-2xl">Données collectées</h2><p>Identité, coordonnées, description du dossier, pièces justificatives, historique des paiements (sans numéro de carte, géré par le prestataire de paiement).</p>
      <h2 className="text-2xl">Finalités</h2><p>Création du compte, traitement du dossier, paiement, notifications, sécurité et obligations légales.</p>
      <h2 className="text-2xl">Confidentialité</h2><p>Les pièces sont stockées dans un espace privé. Seuls le client, le professionnel affecté et l&apos;administration y ont accès. Les accès et modifications sont journalisés.</p>
      <h2 className="text-2xl">Consentement</h2><p>Le consentement explicite du client est demandé à l&apos;inscription.</p>
      <h2 className="text-2xl">Conservation et suppression</h2><p>Les dossiers sont conservés pendant [durée à fixer] après clôture, puis supprimés ou anonymisés.</p>
      <h2 className="text-2xl">Vos droits</h2><p>Accès, rectification, suppression et opposition : écrivez-nous sur WhatsApp au +221 77 407 55 93. Vous pouvez aussi saisir la Commission de protection des données personnelles (CDP).</p>
    </div>
  );
}
