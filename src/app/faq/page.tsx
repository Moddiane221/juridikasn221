export const metadata = { title: "FAQ" };

const FAQ = [
  ["123JURISTE est-il un cabinet d'avocats ?", "Non. 123JURISTE est une plateforme de mise en relation. Les prestations réglementées sont réalisées uniquement par des avocats ou professionnels habilités."],
  ["Comment payer ?", "Par Wave, Orange Money ou carte bancaire, via un prestataire de paiement. Un reçu est généré automatiquement."],
  ["Quand mon dossier est-il traité ?", "Après confirmation du paiement, sauf urgence ou prise en charge exceptionnelle validée par l'administration."],
  ["Le paiement garantit-il le résultat ?", "Non. Le paiement d'une prestation administrative ou d'étude ne garantit pas l'issue d'une procédure judiciaire."],
  ["Mes documents sont-ils confidentiels ?", "Oui. Ils sont stockés de façon privée et accessibles uniquement à vous, au professionnel affecté et à l'administration."],
  ["Les frais de greffe ou de notaire sont-ils inclus ?", "Non, sauf mention contraire. Ils sont affichés séparément."],
  ["Je ne sais pas quelle prestation choisir.", "Utilisez 123JURISTE ASSISTANT ou écrivez-nous sur WhatsApp."],
];

export default function Faq() {
  return (
    <div className="container-x max-w-3xl py-10">
      <h1 className="text-4xl font-bold">Questions fréquentes</h1>
      <div className="mt-6 space-y-3">
        {FAQ.map(([q, a]) => (
          <details key={q} className="card group">
            <summary className="cursor-pointer list-none font-semibold text-forest">{q}</summary>
            <p className="mt-2 text-slate-700">{a}</p>
          </details>
        ))}
      </div>
    </div>
  );
}
