export const metadata = { title: "Mentions légales" };

export default function Mentions() {
  return (
    <div className="container-x max-w-3xl space-y-4 py-10">
      <h1 className="text-4xl font-bold">Mentions légales</h1>
      <p className="rounded-xl bg-gold-100 p-4 text-sm"><strong>À compléter avant la mise en production :</strong> dénomination sociale, forme juridique, capital, RCCM, NINEA, adresse du siège, directeur de la publication, hébergeur. Faites valider l&apos;ensemble des textes légaux par un avocat inscrit au Sénégal.</p>
      <h2 className="text-2xl">Éditeur</h2><p>123JURISTE – [raison sociale, RCCM, NINEA, adresse]. Contact : +221 77 407 55 93.</p>
      <h2 className="text-2xl">Hébergement</h2><p>[Nom et adresse de l&apos;hébergeur]</p>
      <h2 className="text-2xl">Nature du service</h2><p>123JURISTE est une plateforme de mise en relation. Elle n&apos;est pas un cabinet d&apos;avocats. Les actes réservés aux professions réglementées sont réalisés uniquement par des personnes habilitées.</p>
    </div>
  );
}
