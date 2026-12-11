// Diagnostic IA Flash — niveau gratuit de l'offre de diagnostic TransferAI.
// Le score et les recommandations sont calculés par des règles fixes (aucun appel à un modèle d'IA) :
// le résultat est instantané, reproductible et ne transmet aucune donnée à un tiers.
// Les cas d'usage proposés sont tirés du catalogue interne n° 199 (31/08/2026), section 3 : ceux au statut
// « Actif en production », plus (depuis le 11/12/2026) des démonstrateurs opérationnels, signalés comme tels
// au prospect par le champ `status`. Aucun client n'est nommé.

export type FlashDimension = "strategie" | "donnees" | "usages" | "competences" | "gouvernance";

export const flashDimensionLabels: Record<FlashDimension, string> = {
  strategie: "Stratégie et pilotage",
  donnees: "Données et documents",
  usages: "Usages et outils actuels",
  competences: "Compétences des équipes",
  gouvernance: "Gouvernance et protection des données",
};

export type FlashQuestion = {
  id: string;
  dimension: FlashDimension;
  text: string;
  options: { label: string; points: number }[];
};

export const flashQuestions: FlashQuestion[] = [
  {
    id: "strat-1",
    dimension: "strategie",
    text: "La direction a-t-elle fixé des objectifs précis pour l'usage de l'IA dans l'organisation ?",
    options: [
      { label: "Non, le sujet n'a pas encore été abordé", points: 0 },
      { label: "On en parle, sans objectif écrit", points: 1 },
      { label: "Quelques objectifs existent pour un service", points: 2 },
      { label: "Oui, une feuille de route est validée et suivie", points: 3 },
    ],
  },
  {
    id: "strat-2",
    dimension: "strategie",
    text: "Une personne est-elle chargée de piloter les projets d'IA ou de numérique ?",
    options: [
      { label: "Personne", points: 0 },
      { label: "Quelqu'un s'en occupe en plus de son poste", points: 1 },
      { label: "Une personne ou une équipe est désignée", points: 2 },
      { label: "Oui, avec un budget et des indicateurs", points: 3 },
    ],
  },
  {
    id: "data-1",
    dimension: "donnees",
    text: "Où se trouvent l'essentiel de vos documents de travail (courriers, rapports, procédures) ?",
    options: [
      { label: "Surtout sur papier", points: 0 },
      { label: "Dispersés : postes individuels, clés USB, messageries", points: 1 },
      { label: "Dans un espace partagé (serveur, Drive, SharePoint…)", points: 2 },
      { label: "Dans un espace partagé, classé et à jour", points: 3 },
    ],
  },
  {
    id: "data-2",
    dimension: "donnees",
    text: "Vos données de gestion (ventes, stocks, clients, finances) sont-elles exploitables facilement ?",
    options: [
      { label: "Non, il faut tout reconstituer à la main", points: 0 },
      { label: "En partie, dans des fichiers Excel", points: 1 },
      { label: "Oui, dans un logiciel de gestion ou un ERP", points: 2 },
      { label: "Oui, avec des tableaux de bord à jour", points: 3 },
    ],
  },
  {
    id: "usage-1",
    dimension: "usages",
    text: "Vos collaborateurs utilisent-ils déjà des outils d'IA (ChatGPT, Claude, Copilot…) ?",
    options: [
      { label: "Non, ou je ne sais pas", points: 0 },
      { label: "Quelques-uns, à titre personnel", points: 1 },
      { label: "Oui, dans plusieurs services, sans cadre commun", points: 2 },
      { label: "Oui, avec des outils fournis par l'organisation", points: 3 },
    ],
  },
  {
    id: "usage-2",
    dimension: "usages",
    text: "Avez-vous déjà automatisé une tâche répétitive (relances, rapports, tri des demandes…) ?",
    options: [
      { label: "Jamais", points: 0 },
      { label: "Une fois, sans suite", points: 1 },
      { label: "Oui, une ou deux automatisations tournent", points: 2 },
      { label: "Oui, plusieurs, suivies et maintenues", points: 3 },
    ],
  },
  {
    id: "usage-3",
    dimension: "usages",
    text: "Par quels canaux vos clients ou usagers vous contactent-ils principalement ?",
    options: [
      { label: "Surtout au guichet ou par téléphone", points: 0 },
      { label: "WhatsApp et téléphone, gérés à la main", points: 1 },
      { label: "Plusieurs canaux, avec un outil de suivi", points: 2 },
      { label: "Plusieurs canaux centralisés, avec historique client", points: 3 },
    ],
  },
  {
    id: "comp-1",
    dimension: "competences",
    text: "Vos équipes ont-elles été formées à l'usage de l'IA au travail ?",
    options: [
      { label: "Non", points: 0 },
      { label: "Quelques personnes, de leur propre initiative", points: 1 },
      { label: "Une sensibilisation a été organisée", points: 2 },
      { label: "Oui, une formation pratique par métier", points: 3 },
    ],
  },
  {
    id: "comp-2",
    dimension: "competences",
    text: "Disposez-vous de compétences informatiques en interne ou chez un prestataire ?",
    options: [
      { label: "Non", points: 0 },
      { label: "Un prestataire ponctuel pour les pannes", points: 1 },
      { label: "Un informaticien ou une petite équipe", points: 2 },
      { label: "Une DSI ou un prestataire sous contrat", points: 3 },
    ],
  },
  {
    id: "gouv-1",
    dimension: "gouvernance",
    text: "Avez-vous des règles sur les informations qu'on peut confier à un outil d'IA ?",
    options: [
      { label: "Non, chacun fait comme il veut", points: 0 },
      { label: "Des consignes orales", points: 1 },
      { label: "Une note ou une charte existe", points: 2 },
      { label: "Une charte connue, appliquée et contrôlée", points: 3 },
    ],
  },
  {
    id: "gouv-2",
    dimension: "gouvernance",
    text: "Vos traitements de données personnelles sont-ils déclarés à l'ARTCI (loi n° 2013-450) ?",
    options: [
      { label: "Je ne sais pas", points: 0 },
      { label: "Non", points: 0 },
      { label: "En cours, ou en partie", points: 2 },
      { label: "Oui, et un responsable est désigné", points: 3 },
    ],
  },
];

// Volet RH (ajouté le 07/12/2026) : trois questions hors score de maturité IA.
// Elles repèrent un besoin RH (recrutement, outils, formation des équipes RH) que TransferAI peut,
// avec l'accord explicite du prospect, orienter vers son partenaire RH EUGEKA Formations & Conseils.
// Les points mesurent ici l'intensité du BESOIN (0 = aucun besoin, 3 = besoin fort), pas la maturité.
export type FlashRhQuestion = { id: string; text: string; options: { label: string; points: number }[] };

export const flashRhQuestions: FlashRhQuestion[] = [
  {
    id: "rh-1",
    text: "Combien de recrutements prévoyez-vous dans les 12 prochains mois ?",
    options: [
      { label: "Aucun", points: 0 },
      { label: "1 à 5", points: 1 },
      { label: "6 à 20", points: 2 },
      { label: "Plus de 20, ou des effectifs de chantier variables", points: 3 },
    ],
  },
  {
    id: "rh-2",
    text: "Comment gérez-vous aujourd'hui les candidatures et les recrutements ?",
    options: [
      { label: "Avec un logiciel ou un outil RH dédié", points: 0 },
      { label: "Avec un cabinet de recrutement extérieur", points: 1 },
      { label: "À la main, par courriel, WhatsApp et papier", points: 2 },
      { label: "Sans processus défini", points: 3 },
    ],
  },
  {
    id: "rh-3",
    text: "Vos équipes RH sont-elles formées à l'usage de l'IA dans leur métier (recrutement, administration du personnel, formation) ?",
    options: [
      { label: "Oui, une formation pratique par métier", points: 0 },
      { label: "Une sensibilisation a été organisée", points: 1 },
      { label: "Quelques initiatives individuelles", points: 2 },
      { label: "Non", points: 3 },
    ],
  },
];

export type FlashRhResult = {
  need: "fort" | "modere" | "faible";
  needLabel: string;
  /** true si un besoin RH justifie de proposer une mise en relation avec le partenaire RH. */
  hasNeed: boolean;
  recommendations: string[];
};

export function computeRhResult(answers: Record<string, number>): FlashRhResult {
  const volume = answers["rh-1"] ?? 0;
  const process = answers["rh-2"] ?? 0;
  const training = answers["rh-3"] ?? 0;
  const total = volume + process + training;
  const need = volume >= 2 || total >= 6 ? "fort" : total >= 4 ? "modere" : "faible";
  const recommendations: string[] = [];
  if (volume >= 2) recommendations.push("Sécuriser vos recrutements à venir : fiches de poste, grille de présélection écrite à l'avance, appui d'un cabinet RH.");
  if (process >= 2) recommendations.push("Structurer le traitement des candidatures : un circuit unique, des réponses à chaque candidat, une trace des décisions.");
  if (training >= 2) recommendations.push("Former vos équipes RH à l'IA sur leurs tâches réelles, avec la protection des données du personnel (loi n° 2013-450).");
  if (!recommendations.length) recommendations.push("Votre fonction RH paraît outillée : l'enjeu est d'encadrer l'usage de l'IA sur les données du personnel.");
  return {
    need,
    needLabel: need === "fort" ? "Besoin RH marqué" : need === "modere" ? "Besoin RH modéré" : "Besoin RH faible",
    hasNeed: need !== "faible",
    recommendations,
  };
}

// Volet socle technique (ajouté le 11/12/2026, demande de Marius pour le lien BTA, étendu à tous les liens) :
// trois questions hors score sur l'infrastructure (hébergement, vidéosurveillance, appels entrants).
// Elles repèrent ce qu'un intégrateur partenaire (BTA, Nettelecom) peut installer pour porter l'IA.
// Les points mesurent l'intensité du BESOIN (0 = aucun, 3 = fort), pas la maturité.
export const flashSocleQuestions: FlashRhQuestion[] = [
  {
    id: "socle-1",
    text: "Où sont hébergés vos serveurs et vos données de travail ?",
    options: [
      { label: "Chez un hébergeur ou dans un centre de données en Côte d'Ivoire", points: 0 },
      { label: "Dans une salle serveur interne, entretenue", points: 1 },
      { label: "Dans des services en ligne à l'étranger (cloud, messagerie)", points: 2 },
      { label: "Sur les postes des collaborateurs, sans serveur central", points: 3 },
    ],
  },
  {
    id: "socle-2",
    text: "Comment vos images de vidéosurveillance sont-elles exploitées ?",
    options: [
      { label: "Nous n'avons pas de caméras, et pas de besoin", points: 0 },
      { label: "Avec une analyse automatique et des alertes", points: 0 },
      { label: "Un agent les regarde en continu", points: 2 },
      { label: "On ne les regarde qu'après un incident", points: 3 },
    ],
  },
  {
    id: "socle-3",
    text: "Comment sont traités les appels de vos clients ou usagers ?",
    options: [
      { label: "Par un standard avec suivi et statistiques des appels", points: 0 },
      { label: "Par un standard classique, sans suivi", points: 1 },
      { label: "Sur les téléphones portables des collaborateurs", points: 2 },
      { label: "Beaucoup d'appels restent sans réponse", points: 3 },
    ],
  },
];

export type FlashSocleResult = { need: "fort" | "modere" | "faible"; needLabel: string; hasNeed: boolean; recommendations: string[] };

export function computeSocleResult(answers: Record<string, number>): FlashSocleResult {
  const host = answers["socle-1"] ?? 0;
  const video = answers["socle-2"] ?? 0;
  const calls = answers["socle-3"] ?? 0;
  const total = host + video + calls;
  const need = total >= 6 || Math.max(host, video, calls) === 3 ? "fort" : total >= 3 ? "modere" : "faible";
  const recommendations: string[] = [];
  if (host >= 2)
    recommendations.push(
      host === 3
        ? "Centraliser vos données sur un serveur sécurisé et sauvegardé : c'est le socle de tout assistant IA, et la condition pour garder vos données en Côte d'Ivoire."
        : "Évaluer un hébergement local de vos données sensibles : une IA installée sur votre serveur ou chez un hébergeur ivoirien évite tout transfert hors du pays.",
    );
  if (video >= 2)
    recommendations.push("Vos caméras peuvent travailler pour vous : une analyse automatique des images (intrusion, comptage, comportements à risque) envoie une alerte au lieu d'heures d'enregistrement à visionner.");
  if (calls >= 2)
    recommendations.push("Professionnaliser l'accueil téléphonique : un standard IP avec suivi des appels, puis un assistant vocal qui répond à toute heure et transmet un résumé à vos équipes.");
  if (!recommendations.length) recommendations.push("Votre socle technique paraît en place : il pourra accueillir des solutions d'IA sans investissement lourd.");
  return {
    need,
    needLabel: need === "fort" ? "Socle à renforcer" : need === "modere" ? "Socle à compléter" : "Socle en place",
    hasNeed: need !== "faible",
    recommendations,
  };
}

export const flashSectors = [
  "Administration publique",
  "Banque, finance, assurance",
  "Mutuelles et prévoyance",
  "Énergie, pétrole, industrie",
  "Transport et logistique",
  "Santé",
  "Immobilier",
  "Commerce et distribution",
  "Télécoms et numérique",
  "Éducation et formation",
  "Services et conseil",
  "ONG et organisations internationales",
  "Autre",
] as const;

export const flashSizes = ["1 à 10 personnes", "11 à 50 personnes", "51 à 250 personnes", "Plus de 250 personnes"] as const;

export type FlashChallenge =
  | "courrier"
  | "reunions"
  | "relation-client"
  | "support-it"
  | "finance"
  | "terrain"
  | "sante"
  | "veille"
  | "commercial"
  | "securite"
  | "telephonie"
  | "donnees-sensibles"
  | "remboursements"
  | "adoption";

export const flashChallenges: { id: FlashChallenge; label: string }[] = [
  { id: "courrier", label: "Trop de courriers et de documents à traiter" },
  { id: "reunions", label: "Comptes rendus de réunion longs à rédiger" },
  { id: "relation-client", label: "Demandes clients (WhatsApp, appels) difficiles à suivre" },
  { id: "support-it", label: "Support informatique débordé" },
  { id: "finance", label: "Contrôles financiers et clôtures trop manuels" },
  { id: "terrain", label: "Suivi de la flotte, des livraisons ou du terrain" },
  { id: "sante", label: "Parcours patient et suivi médical" },
  { id: "veille", label: "Veille sectorielle ou réglementaire" },
  { id: "commercial", label: "Prospection et suivi commercial" },
  { id: "securite", label: "Sensibilisation des équipes à la cybersécurité" },
  { id: "telephonie", label: "Appels clients manqués ou mal suivis" },
  { id: "donnees-sensibles", label: "Crainte de faire fuir des données en utilisant l'IA" },
  { id: "remboursements", label: "Contrôle des prises en charge et remboursements" },
  { id: "adoption", label: "Équipes qui utilisent l'IA sans méthode ni cadre" },
];

export type FlashUseCase = {
  id: string;
  title: string;
  description: string;
  gain: string;
  challenges: FlashChallenge[];
  sectors: (typeof flashSectors)[number][];
  /** Cas propre à un secteur : jamais proposé aux autres (ex. agence immobilière à une boutique). */
  sectorOnly?: boolean;
  /** « production » par défaut ; « demonstrateur » = chaîne complète sur données d'essai, affiché comme tel. */
  status?: "production" | "demonstrateur";
};

export const flashUseCaseStatusLabel = (u: FlashUseCase) =>
  u.status === "demonstrateur" ? "Démonstrateur opérationnel" : "En production";

// Cas « Actif en production » du catalogue 199, puis démonstrateurs signalés — tous démontrables en direct.
export const flashUseCases: FlashUseCase[] = [
  {
    id: "rag",
    title: "Assistant documentaire interrogeable",
    description:
      "Vos équipes posent leurs questions en langage courant et obtiennent une réponse tirée de vos propres documents, avec la source citée et le respect des niveaux de confidentialité.",
    gain: "Fin des recherches dans les dossiers partagés ; les procédures deviennent accessibles à tous.",
    challenges: ["courrier", "veille"],
    sectors: ["Administration publique", "Services et conseil", "Santé", "ONG et organisations internationales"],
  },
  {
    id: "courrier-pii",
    title: "Traitement du courrier avec protection des données",
    description:
      "Le courrier est lu, les données personnelles sont masquées avant tout passage par l'IA, une réponse est proposée puis validée par un responsable avant envoi et archivage.",
    gain: "Délais de réponse réduits, sans jamais exposer de données nominatives.",
    challenges: ["courrier"],
    sectors: ["Administration publique", "Banque, finance, assurance", "Mutuelles et prévoyance", "ONG et organisations internationales"],
  },
  {
    id: "cr-reunion",
    title: "Compte rendu de réunion automatique",
    description:
      "À partir de l'enregistrement : transcription, distinction des intervenants, compte rendu structuré, relecture puis diffusion.",
    gain: "Une réunion de plusieurs heures donne un compte rendu en une trentaine de minutes.",
    challenges: ["reunions"],
    sectors: ["Administration publique", "Services et conseil", "Banque, finance, assurance", "Énergie, pétrole, industrie"],
  },
  {
    id: "whatsapp",
    title: "Agent WhatsApp avec reprise par un conseiller",
    description:
      "L'agent qualifie et répond aux demandes sur WhatsApp, et passe la main à un humain dès qu'une demande sort de son périmètre, avec une note pour le conseiller.",
    gain: "Réponse immédiate à toute heure ; vos conseillers ne traitent plus que les cas utiles.",
    challenges: ["relation-client", "commercial"],
    sectors: ["Commerce et distribution", "Immobilier", "Santé", "Banque, finance, assurance", "Mutuelles et prévoyance", "Télécoms et numérique"],
  },
  {
    id: "boite-reception",
    title: "Tri intelligent de la boîte de réception",
    description:
      "Les courriels entrants sont lus, classés, une réponse est proposée et chaque demande est consignée dans un tableau de suivi.",
    gain: "Aucune demande oubliée, et un suivi visible par toute l'équipe.",
    challenges: ["courrier", "relation-client"],
    sectors: ["Services et conseil", "Commerce et distribution", "Administration publique"],
  },
  {
    id: "support-n1",
    title: "Assistance informatique de niveau 1",
    description:
      "Les demandes reçues par courriel sont classées et reçoivent une réponse argumentée tirée de votre base de connaissances ; les cas douteux sont escaladés à un technicien.",
    gain: "Les techniciens se concentrent sur les incidents qui demandent vraiment leur expertise.",
    challenges: ["support-it"],
    sectors: ["Télécoms et numérique", "Administration publique", "Banque, finance, assurance"],
  },
  {
    id: "supervision",
    title: "Rapport de supervision quotidien",
    description:
      "Chaque matin, une synthèse de l'état des traitements, des anomalies et des volumes est adressée aux responsables.",
    gain: "Les anomalies silencieuses sont repérées le jour même, pas des semaines plus tard.",
    challenges: ["support-it"],
    sectors: ["Télécoms et numérique", "Énergie, pétrole, industrie"],
  },
  {
    id: "flotte",
    title: "Détection des écarts de carburant sur une flotte",
    description:
      "Raccordement à votre outil de géolocalisation existant : suivi des rotations, détection des écarts de volume et des déviations d'itinéraire, alertes et rapport périodique.",
    gain: "Les pertes sont détectées et documentées, sans achat de matériel embarqué.",
    challenges: ["terrain"],
    sectors: ["Énergie, pétrole, industrie", "Transport et logistique", "Commerce et distribution"],
  },
  {
    id: "pre-cloture",
    title: "Pré-clôture comptable et bancaire",
    description:
      "Contrôles automatisés avant clôture, détection des anomalies et restitution à l'agent en charge, avec validation humaine obligatoire.",
    gain: "Des clôtures plus rapides et moins d'erreurs découvertes après coup.",
    challenges: ["finance"],
    sectors: ["Banque, finance, assurance", "Énergie, pétrole, industrie", "Administration publique"],
  },
  {
    id: "rappels-rdv",
    title: "Rappels de rendez-vous automatisés",
    description: "Relances à deux jours et à un jour par WhatsApp et courriel, avec suivi des confirmations.",
    gain: "Moins de rendez-vous non honorés.",
    challenges: ["sante", "relation-client"],
    sectors: ["Santé", "Services et conseil", "Éducation et formation"],
  },
  {
    id: "teleconsultation",
    title: "Parcours patient et téléconsultation",
    description:
      "Prise de rendez-vous, consultation à distance, compte rendu et ordonnance validés par le praticien, puis suivi du patient.",
    gain: "Un parcours patient continu et tracé, même à distance.",
    challenges: ["sante"],
    sectors: ["Santé"],
    sectorOnly: true,
  },
  {
    id: "veille",
    title: "Veille sectorielle personnalisée",
    description:
      "Collecte, filtrage et synthèse quotidienne des informations de votre domaine, restituées sur un tableau de bord dédié.",
    gain: "Vos décideurs sont informés chaque matin, sans y passer de temps.",
    challenges: ["veille"],
    sectors: ["Banque, finance, assurance", "ONG et organisations internationales", "Administration publique", "Services et conseil"],
  },
  {
    id: "prospection",
    title: "Qualification et relance des demandes entrantes",
    description:
      "Les demandes reçues par le site et les réseaux sont qualifiées, relancées automatiquement et consignées dans le CRM.",
    gain: "Aucun prospect laissé sans réponse ; un pipeline commercial à jour.",
    challenges: ["commercial"],
    sectors: ["Services et conseil", "Éducation et formation", "Immobilier", "Commerce et distribution"],
  },
  {
    id: "evenements",
    title: "Gestion complète d'un événement ou d'une formation",
    description:
      "Inscriptions, confirmations, rappels, suivi des présences et séquence de courriels après l'événement, avec validation humaine.",
    gain: "Plus de participants présents, moins de suivi manuel.",
    challenges: ["commercial"],
    sectors: ["Éducation et formation", "ONG et organisations internationales"],
  },
  {
    id: "phishing",
    title: "Simulation d'hameçonnage et sensibilisation",
    description:
      "Campagne contrôlée auprès de vos collaborateurs, mesure des clics, puis sensibilisation ciblée des personnes exposées.",
    gain: "Un risque cyber mesuré, et des équipes qui savent reconnaître une attaque.",
    challenges: ["securite"],
    sectors: ["Banque, finance, assurance", "Administration publique", "Télécoms et numérique"],
  },
  {
    id: "immo",
    title: "Automatisation d'une agence immobilière",
    description:
      "Demandes entrantes, qualification, suivi des biens, relances et reporting traités dans une seule chaîne.",
    gain: "Les négociateurs passent leur temps sur les visites, pas sur la saisie.",
    challenges: ["commercial", "relation-client"],
    sectors: ["Immobilier"],
    sectorOnly: true,
  },
  // Ajouts du 11/12/2026 (lien BTA, étendus à tous) : démonstrateurs, signalés comme tels.
  {
    id: "tiers-payant",
    title: "Contrôle des demandes de prise en charge",
    description:
      "Chaque demande de prise en charge ou de remboursement est vérifiée automatiquement (droits, plafonds, doublons, pièces manquantes) ; seuls les dossiers douteux remontent à un gestionnaire.",
    gain: "Des remboursements plus rapides pour les adhérents et moins de fraudes qui passent inaperçues.",
    challenges: ["remboursements", "finance"],
    sectors: ["Mutuelles et prévoyance", "Banque, finance, assurance", "Santé"],
    status: "demonstrateur",
  },
  {
    id: "accueil-vocal",
    title: "Assistant vocal d'accueil et de service client",
    description:
      "Un assistant répond au téléphone à toute heure, traite les demandes simples, prend les messages et transmet à vos équipes un résumé de chaque appel.",
    gain: "Plus d'appel perdu ; vos conseillers ne rappellent que les demandes qui le méritent.",
    challenges: ["telephonie", "relation-client"],
    sectors: ["Télécoms et numérique", "Banque, finance, assurance", "Mutuelles et prévoyance", "Commerce et distribution", "Transport et logistique"],
    status: "demonstrateur",
  },
  {
    id: "pii-guard",
    title: "Protection des données avant tout usage de l'IA",
    description:
      "Noms, numéros de compte, téléphones et identifiants sont masqués automatiquement avant qu'un texte ne parte vers un outil d'IA, puis restitués dans la réponse.",
    gain: "Vos équipes profitent de l'IA sans exposer les données de vos clients, conformément à la loi n° 2013-450.",
    challenges: ["donnees-sensibles", "securite"],
    sectors: ["Banque, finance, assurance", "Mutuelles et prévoyance", "Administration publique", "Santé"],
    status: "demonstrateur",
  },
  {
    id: "rapport-agences",
    title: "Rapport quotidien des agences et points de vente",
    description:
      "Chaque soir, les responsables d'agence ou de point de vente remplissent un rapport court depuis leur téléphone ; la direction reçoit le lendemain matin une synthèse avec les écarts à traiter.",
    gain: "Une vue consolidée de tout le réseau chaque matin, sans relance ni tableur à compiler.",
    challenges: ["terrain", "finance"],
    sectors: ["Commerce et distribution", "Énergie, pétrole, industrie", "Banque, finance, assurance", "Mutuelles et prévoyance"],
    status: "demonstrateur",
  },
  {
    id: "formation-metier",
    title: "Formation pratique à l'IA par métier",
    description:
      "Vos équipes apprennent à utiliser Copilot, ChatGPT ou Claude sur leurs propres tâches, avec une charte d'usage qui fixe ce qu'on peut confier à l'IA.",
    gain: "Des gains de temps immédiats et un usage de l'IA encadré dans toute l'organisation.",
    challenges: ["adoption", "donnees-sensibles"],
    sectors: ["Administration publique", "Banque, finance, assurance", "Mutuelles et prévoyance", "Services et conseil", "Éducation et formation", "Énergie, pétrole, industrie"],
  },
];

export type FlashProfile = {
  sector: (typeof flashSectors)[number] | "";
  size: (typeof flashSizes)[number] | "";
  challenges: FlashChallenge[];
};

export type FlashResult = {
  percent: number;
  level: number; // 1 à 5
  levelLabel: string;
  levelDescription: string;
  dimensions: { id: FlashDimension; label: string; percent: number }[];
  weakest: FlashDimension;
  useCases: FlashUseCase[];
  firstStep: { title: string; detail: string };
};

const LEVELS = [
  { min: 0, label: "Découverte", description: "L'IA n'est pas encore entrée dans l'organisation. C'est le meilleur moment pour poser des bases saines : les premiers gains sont rapides et peu coûteux." },
  { min: 21, label: "Exploration", description: "Des usages individuels apparaissent, sans cadre commun. L'enjeu est de canaliser ces initiatives avant qu'elles n'exposent vos données." },
  { min: 41, label: "Structuration", description: "Les fondations existent. Un premier cas d'usage bien choisi, mesuré et piloté peut maintenant prouver la valeur de l'IA à toute l'organisation." },
  { min: 61, label: "Déploiement", description: "L'organisation est prête à industrialiser. La priorité est d'étendre les usages qui marchent et de les relier à vos outils de gestion." },
  { min: 81, label: "Maîtrise", description: "L'IA est pilotée comme un levier stratégique. Les gains suivants viendront de l'automatisation de bout en bout et de la souveraineté des données." },
];

const FIRST_STEPS: Record<FlashDimension, { title: string; detail: string }> = {
  strategie: {
    title: "Fixer deux ou trois objectifs IA avec la direction",
    detail: "Une séance de cadrage d'une demi-journée avec les décideurs suffit pour choisir les priorités, désigner un pilote et éviter les projets dispersés.",
  },
  donnees: {
    title: "Rassembler les documents clés dans un espace partagé",
    detail: "L'IA ne peut exploiter que ce qu'elle trouve. Centraliser et classer les documents d'un service pilote est le préalable à tout assistant documentaire.",
  },
  usages: {
    title: "Lancer un premier cas d'usage pilote mesuré",
    detail: "Choisir une tâche répétitive, l'automatiser sur quatre semaines et mesurer le temps gagné : c'est la preuve la plus convaincante pour la suite.",
  },
  competences: {
    title: "Former les équipes à un usage pratique de l'IA",
    detail: "Une formation par métier, sur les tâches réelles de chaque service, transforme les essais individuels en gains collectifs.",
  },
  gouvernance: {
    title: "Adopter une charte d'usage de l'IA",
    detail: "Définir ce qu'on peut confier à un outil d'IA, et ce qu'on ne doit jamais lui confier, protège l'organisation au regard de la loi n° 2013-450 avant d'aller plus loin.",
  },
};

export function computeFlashResult(answers: Record<string, number>, profile: FlashProfile): FlashResult {
  const dims = Object.keys(flashDimensionLabels) as FlashDimension[];
  const dimensions = dims.map((id) => {
    const qs = flashQuestions.filter((q) => q.dimension === id);
    const max = qs.reduce((s, q) => s + Math.max(...q.options.map((o) => o.points)), 0);
    const score = qs.reduce((s, q) => s + (answers[q.id] ?? 0), 0);
    return { id, label: flashDimensionLabels[id], percent: max ? Math.round((score / max) * 100) : 0 };
  });

  const totalMax = flashQuestions.reduce((s, q) => s + Math.max(...q.options.map((o) => o.points)), 0);
  const total = flashQuestions.reduce((s, q) => s + (answers[q.id] ?? 0), 0);
  const percent = totalMax ? Math.round((total / totalMax) * 100) : 0;

  const levelIndex = LEVELS.reduce((idx, l, i) => (percent >= l.min ? i : idx), 0);
  // En cas d'égalité, la gouvernance passe en premier : c'est le risque le plus coûteux à négliger.
  const priority: FlashDimension[] = ["gouvernance", "strategie", "donnees", "competences", "usages"];
  const weakest = [...dimensions].sort(
    (a, b) => a.percent - b.percent || priority.indexOf(a.id) - priority.indexOf(b.id),
  )[0].id;

  const scored = flashUseCases
    .filter((uc) => !uc.sectorOnly || uc.sectors.includes(profile.sector as FlashUseCase["sectors"][number]))
    .map((uc, order) => {
    const challengeHits = uc.challenges.filter((c) => profile.challenges.includes(c)).length;
    const sectorHit = profile.sector && uc.sectors.includes(profile.sector as FlashUseCase["sectors"][number]) ? 1 : 0;
    return { uc, score: challengeHits * 3 + sectorHit * 2, order };
  });
  const useCases = scored
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .slice(0, 3)
    .map((s) => s.uc);

  return {
    percent,
    level: levelIndex + 1,
    levelLabel: LEVELS[levelIndex].label,
    levelDescription: LEVELS[levelIndex].description,
    dimensions,
    weakest,
    useCases,
    firstStep: FIRST_STEPS[weakest],
  };
}
