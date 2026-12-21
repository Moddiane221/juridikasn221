// Single source of truth for categories, services and default tariffs.
// `npm run seed:sql` turns this into supabase/migrations/002_seed.sql.
// In production, prices are read from the database (editable by the admin).

export type Category = {
  slug: string;
  letter: string;
  name: string;
  icon: string;
  services: string[];
  keywords: string[];
};

export type Tariff = {
  id: string;
  group: string;
  label: string;
  price: number | null; // null = on quote
  from?: boolean;
  categories: string[]; // category slugs, or ["*"] for all
};

export const CATEGORIES: Category[] = [
  {
    slug: "famille", letter: "A", name: "Famille, mariage et divorce", icon: "👪",
    keywords: ["divorce", "marie", "mariage", "conjoint", "garde", "enfant", "pension", "heritage", "succession", "paternite", "separation", "epoux", "epouse"],
    services: ["Divorce par consentement mutuel", "Divorce contentieux", "Séparation conjugale", "Garde des enfants", "Pension alimentaire", "Autorité parentale", "Droit de visite", "Reconnaissance de paternité", "Succession et héritage", "Partage des biens", "Régime matrimonial", "Violences conjugales et protection juridique"],
  },
  {
    slug: "travail", letter: "B", name: "Droit du travail", icon: "💼",
    keywords: ["employeur", "salaire", "licenci", "travail", "contrat de travail", "harcel", "preavis", "demission", "employe", "patron"],
    services: ["Licenciement abusif", "Salaires impayés", "Rupture de contrat", "Indemnités de licenciement", "Harcèlement professionnel", "Contrats de travail", "Démission et préavis", "Accidents du travail", "Litiges employeur-employé"],
  },
  {
    slug: "immobilier", letter: "C", name: "Immobilier et foncier", icon: "🏠",
    keywords: ["terrain", "locataire", "loyer", "bail", "foncier", "titre foncier", "immobilier", "logement", "proprietaire", "promoteur", "maison"],
    services: ["Litiges entre propriétaires et locataires", "Loyers impayés", "Expulsion et résiliation de bail", "Contrats de location", "Litiges fonciers", "Problèmes de titre foncier", "Vente et acquisition immobilière", "Litiges avec les promoteurs", "Conflits de succession immobilière"],
  },
  {
    slug: "penal", letter: "D", name: "Droit pénal et assistance judiciaire", icon: "⚖️",
    keywords: ["escroqu", "arnaque", "vol", "fraude", "diffam", "injure", "violence", "police", "gendarmerie", "convocation", "plainte", "cyber", "abus de confiance"],
    services: ["Escroquerie", "Abus de confiance", "Vol et fraude", "Diffamation et injures", "Violences physiques", "Cybercriminalité", "Convocation à la police ou gendarmerie", "Orientation vers un avocat pénaliste", "Assistance juridique urgente"],
  },
  {
    slug: "documents", letter: "E", name: "Documents et démarches administratives", icon: "📄",
    keywords: ["procuration", "attestation", "casier", "acte de naissance", "nationalite", "duplicata", "legalisation", "certification", "document"],
    services: ["Rédaction de procuration", "Attestations et déclarations", "Contrats divers", "Casier judiciaire", "Actes de naissance", "Certificat de nationalité", "Duplicata de documents", "Documents administratifs", "Légalisation et certification"],
  },
  {
    slug: "entreprise", letter: "F", name: "Création et gestion d'entreprise", icon: "🏢",
    keywords: ["societe", "entreprise", "sarl", "suarl", "sas", "gie", "association", "statuts", "rccm", "ninea", "associe", "liquidation", "creer une"],
    services: ["Création d'entreprise individuelle", "Création SUARL", "Création SARL", "Création SAS", "Création GIE", "Création d'association", "Rédaction des statuts", "RCCM et NINEA", "Modification statutaire", "Dissolution et liquidation", "Litiges entre associés", "Secrétariat juridique"],
  },
  {
    slug: "autres", letter: "G", name: "Autres services", icon: "🧭",
    keywords: ["banque", "bancaire", "assurance", "indemnisation", "etranger", "titre de sejour", "donnees", "numerique", "propriete intellectuelle", "marque", "consommation", "recouvrement", "creance", "responsabilite"],
    services: ["Litiges bancaires", "Assurances et indemnisations", "Droit des étrangers", "Nationalité et titres de séjour", "Protection des données", "Droit numérique", "Propriété intellectuelle", "Droit de la consommation", "Recouvrement de créances", "Responsabilité civile"],
  },
];

export const TARIFFS: Tariff[] = [
  // Consultations
  { id: "consult-ecrite", group: "Consultations juridiques", label: "Consultation juridique écrite", price: 20000, categories: ["*"] },
  { id: "consult-tel-30", group: "Consultations juridiques", label: "Consultation téléphonique de 30 minutes", price: 30000, categories: ["*"] },
  { id: "consult-avocat", group: "Consultations juridiques", label: "Consultation avec avocat", price: 50000, from: true, categories: ["*"] },
  // Famille
  { id: "divorce-orientation", group: "Famille et divorce", label: "Première orientation divorce", price: 20000, categories: ["famille"] },
  { id: "divorce-consult", group: "Famille et divorce", label: "Consultation divorce avec juriste", price: 40000, categories: ["famille"] },
  { id: "divorce-etude", group: "Famille et divorce", label: "Étude d'un dossier de divorce", price: 60000, categories: ["famille"] },
  { id: "divorce-constitution", group: "Famille et divorce", label: "Constitution du dossier de divorce", price: 100000, categories: ["famille"] },
  { id: "garde-enfant", group: "Famille et divorce", label: "Assistance procédure de garde d'enfant", price: 60000, categories: ["famille"] },
  { id: "pension", group: "Famille et divorce", label: "Demande de pension alimentaire", price: 50000, categories: ["famille"] },
  { id: "succession", group: "Famille et divorce", label: "Consultation succession", price: 30000, categories: ["famille", "immobilier"] },
  // Travail et immobilier
  { id: "bail-litige", group: "Travail et immobilier", label: "Litige locataire/propriétaire", price: 40000, categories: ["immobilier"] },
  { id: "travail-consult", group: "Travail et immobilier", label: "Consultation droit du travail", price: 30000, categories: ["travail"] },
  { id: "licenciement-etude", group: "Travail et immobilier", label: "Étude dossier licenciement", price: 50000, categories: ["travail"] },
  { id: "immo-dossier", group: "Travail et immobilier", label: "Assistance dossier immobilier", price: 100000, from: true, categories: ["immobilier"] },
  // Assistance judiciaire
  { id: "plainte", group: "Assistance judiciaire", label: "Plainte et orientation juridique", price: 30000, categories: ["penal"] },
  { id: "penal-avocat", group: "Assistance judiciaire", label: "Consultation droit pénal avec avocat", price: 50000, from: true, categories: ["penal"] },
  // Documents
  { id: "contrat-simple", group: "Documents juridiques", label: "Rédaction contrat simple", price: 30000, categories: ["documents", "travail", "immobilier", "autres"] },
  { id: "contrat-commercial", group: "Documents juridiques", label: "Contrat commercial", price: 60000, categories: ["documents", "entreprise", "autres"] },
  { id: "mise-en-demeure", group: "Documents juridiques", label: "Mise en demeure", price: 40000, categories: ["documents", "travail", "immobilier", "autres"] },
  // Entreprise
  { id: "ei", group: "Création d'entreprise", label: "Entreprise individuelle", price: 70000, categories: ["entreprise"] },
  { id: "suarl", group: "Création d'entreprise", label: "SUARL", price: 150000, categories: ["entreprise"] },
  { id: "sarl", group: "Création d'entreprise", label: "SARL", price: 200000, categories: ["entreprise"] },
  { id: "sas", group: "Création d'entreprise", label: "SAS", price: 300000, categories: ["entreprise"] },
  { id: "statuts-modif", group: "Création d'entreprise", label: "Modification des statuts", price: 100000, categories: ["entreprise"] },
  { id: "secretariat", group: "Création d'entreprise", label: "Secrétariat juridique annuel", price: 300000, from: true, categories: ["entreprise"] },
];

export const QUOTE_TARIFF: Tariff = {
  id: "devis", group: "Sur devis", label: "Prestation sur devis", price: null, categories: ["*"],
};

export const FEES_NOTICE =
  "Les frais administratifs, fiscaux, notariaux, judiciaires et les honoraires externes sont facturés séparément lorsqu'ils ne sont pas inclus dans la prestation.";

export const DISCLAIMER =
  "Le paiement d'une prestation administrative ou d'étude ne garantit pas l'issue d'une procédure judiciaire.";

export const formatFCFA = (n: number | null, from = false) =>
  n === null ? "Sur devis" : `${from ? "À partir de " : ""}${n.toLocaleString("fr-FR").replace(/\u202f|\u00a0/g, " ")} FCFA`;

export const tariffsFor = (slug: string) =>
  TARIFFS.filter((t) => t.categories.includes("*") || t.categories.includes(slug));

export const categoryBySlug = (slug: string) => CATEGORIES.find((c) => c.slug === slug);

export const CASE_STATUSES = [
  ["draft", "Brouillon"],
  ["awaiting_payment", "En attente de paiement"],
  ["paid", "Paiement confirmé"],
  ["awaiting_assignment", "En attente d'affectation"],
  ["assigned", "Dossier affecté à un juriste"],
  ["in_progress", "En cours de traitement"],
  ["docs_requested", "Documents complémentaires demandés"],
  ["awaiting_validation", "En attente de validation"],
  ["done", "Terminé"],
  ["archived", "Archivé"],
] as const;

export const statusLabel = (s: string) => CASE_STATUSES.find(([k]) => k === s)?.[1] ?? s;

export const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "221774075593";
export const WHATSAPP_MESSAGE = "Bonjour 123JURISTE, je souhaite obtenir des informations concernant un service juridique.";
export const whatsappUrl = (msg = WHATSAPP_MESSAGE) =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
