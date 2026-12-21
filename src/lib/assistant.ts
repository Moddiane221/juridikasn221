import { CATEGORIES, TARIFFS, tariffsFor, formatFCFA, type Category } from "./catalog";

const norm = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

export type AssistantAnswer = {
  category: Category | null;
  service: string | null;
  questions: string[];
  documents: string[];
  tariffLabel: string | null;
  tariffPrice: string | null;
  tariffId: string | null;
  note: string;
};

const NOTE =
  "123JURISTE ASSISTANT est un outil d'orientation. Il n'est pas un avocat, ne garantit aucun résultat judiciaire et ses indications doivent être vérifiées par un professionnel qualifié.";

const FOLLOWUPS: Record<string, { q: string[]; docs: string[] }> = {
  famille: {
    q: ["Y a-t-il des enfants mineurs ? Quel âge ont-ils ?", "Quelle est la date du mariage et quel régime a été choisi ?", "Votre conjoint est-il d'accord, ou la procédure sera-t-elle contestée ?"],
    docs: ["Acte de mariage", "Actes de naissance des enfants", "Pièces d'identité des deux époux"],
  },
  travail: {
    q: ["Avez-vous un contrat écrit ? Quelle est votre ancienneté ?", "Depuis quand le problème existe-t-il ?", "Avez-vous reçu une lettre ou un message de votre employeur ?"],
    docs: ["Contrat de travail", "Bulletins de paie", "Lettre de licenciement ou échanges écrits"],
  },
  immobilier: {
    q: ["Êtes-vous propriétaire, locataire ou acquéreur ?", "Avez-vous un bail, un titre foncier ou un acte de vente ?", "Une procédure est-elle déjà engagée ?"],
    docs: ["Bail ou acte de vente", "Titre foncier ou attestation", "Quittances ou preuves de paiement"],
  },
  penal: {
    q: ["Avez-vous reçu une convocation ? Pour quelle date ?", "Une plainte a-t-elle déjà été déposée ?", "Y a-t-il une urgence (garde à vue, menace) ?"],
    docs: ["Convocation ou procès-verbal", "Preuves (messages, virements, photos)", "Pièce d'identité"],
  },
  documents: {
    q: ["De quel document avez-vous besoin et pour quelle administration ?", "Quel est le délai souhaité ?"],
    docs: ["Pièce d'identité", "Anciens documents ou références du dossier"],
  },
  entreprise: {
    q: ["Combien d'associés et quelle activité ?", "Quel capital social envisagez-vous ?", "Où sera le siège de la société ?"],
    docs: ["Pièces d'identité des associés", "Justificatif de domicile", "Adresse du siège"],
  },
  autres: {
    q: ["Pouvez-vous résumer les faits en quelques lignes ?", "Avez-vous déjà écrit à l'autre partie ?"],
    docs: ["Contrat ou relevé concerné", "Échanges écrits", "Pièce d'identité"],
  },
};

export function analyse(text: string): AssistantAnswer {
  const t = norm(text);
  let best: { c: Category; score: number } | null = null;
  for (const c of CATEGORIES) {
    const score = c.keywords.reduce((n, k) => n + (t.includes(norm(k)) ? 1 : 0), 0);
    if (score > 0 && (!best || score > best.score)) best = { c, score };
  }
  if (!best) {
    return { category: null, service: null, questions: ["Pouvez-vous préciser s'il s'agit d'un sujet de famille, de travail, de logement, de justice pénale, de papiers ou d'entreprise ?"], documents: [], tariffLabel: null, tariffPrice: null, tariffId: null, note: NOTE };
  }
  const c = best.c;
  const service =
    c.services.find((s) => norm(s).split(/\s+/).filter((w) => w.length > 4).some((w) => t.includes(w))) ?? null;
  const tariff = tariffsFor(c.slug)[0] ?? TARIFFS[0];
  const f = FOLLOWUPS[c.slug];
  return {
    category: c, service, questions: f.q, documents: f.docs,
    tariffLabel: tariff.label, tariffPrice: formatFCFA(tariff.price, tariff.from), tariffId: tariff.id, note: NOTE,
  };
}
