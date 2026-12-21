export const metadata = { title: "À propos" };

export default function About() {
  return (
    <div className="container-x max-w-3xl py-10">
      <h1 className="text-4xl font-bold">À propos de 123JURISTE</h1>
      <div className="mt-6 space-y-4 text-lg leading-relaxed text-slate-700">
        <p>123JURISTE est une plateforme LegalTech qui facilite l&apos;accès aux services juridiques et administratifs au Sénégal.</p>
        <p>Elle met en relation particuliers, entrepreneurs et entreprises avec un réseau de juristes, conseillers juridiques et avocats partenaires, dont les qualifications sont vérifiées avant activation.</p>
        <p>Les prestations réservées aux avocats ou à d&apos;autres professions réglementées sont confiées exclusivement aux personnes habilitées.</p>
      </div>
    </div>
  );
}
