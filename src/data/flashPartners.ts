// Partenaires qui diffusent le Diagnostic IA Flash sous leur contrôle (lien ?partenaire=<code>).
// Ce fichier ne contient que ce que la page affiche. Les destinataires des résultats sont définis côté serveur
// (supabase/functions/diagnostic-flash), jamais ici : un code saisi dans l'adresse ne peut pas détourner un envoi.
export type FlashPartner = {
  code: string;
  name: string; // raison sociale affichée
  shortName: string;
  /** Texte de la suite affiché au prospect, quand il diffère de « <name> reçoit votre diagnostic et vous recontacte ». */
  followup?: string;
};

export const flashPartners: Record<string, FlashPartner> = {
  sati: { code: "sati", name: "SATI SARL", shortName: "SATI" },
  // Lien PETRO IVOIRE (demande de Marius du 17/12/2026) : client de SATI, même circuit que SATI (fiche à SATI, copie à Marius).
  // Code distinct pour suivre les diagnostics issus de ce lien ; la marque affichée reste SATI.
  petroivoire: { code: "petroivoire", name: "SATI SARL", shortName: "SATI" },
  nettelecom: { code: "nettelecom", name: "Nettelecom", shortName: "Nettelecom" },
  // Lien EUGEKA (demande de Marius du 07/12/2026) : cabinet RH partenaire, porte d'entrée des structures qu'il accompagne.
  eugeka: {
    code: "eugeka",
    name: "EUGEKA Formations & Conseils",
    shortName: "EUGEKA",
    followup:
      "EUGEKA Formations & Conseils et TransferAI Africa reçoivent votre diagnostic et vous recontactent pour les deux étapes suivantes : le questionnaire de préparation, puis un entretien-conseil de 30 minutes, avec un volet consacré à vos effectifs et à vos recrutements.",
  },
  // Lien BTA (demande de Marius du 11/12/2026) : intégrateur réseau, sécurité, vidéosurveillance et téléphonie IP.
  // Son suivi couvre aussi le volet socle technique (serveurs, réseau, caméras, standard).
  bta: {
    code: "bta",
    name: "Business Technology Advanced (BTA)",
    shortName: "BTA",
    followup:
      "Business Technology Advanced (BTA) et TransferAI Africa reçoivent votre diagnostic et vous recontactent pour les deux étapes suivantes : le questionnaire de préparation, puis un entretien-conseil de 30 minutes, avec un volet consacré à votre socle technique (serveurs, réseau, vidéosurveillance, téléphonie).",
  },
  // Lien HESTIA (Conakry, Guinée, demande de Marius du 17/12/2026) : intégrateur, revendeur de l'offre TransferAI.
  hestia: {
    code: "hestia",
    name: "HESTIA SARL",
    shortName: "HESTIA",
    followup:
      "HESTIA SARL et TransferAI Africa reçoivent votre diagnostic et vous recontactent pour les deux étapes suivantes : le questionnaire de préparation, puis un entretien-conseil de 30 minutes, avec un volet consacré à votre organisation et à votre socle informatique.",
  },
  // Lien FM General Services (demande de Marius du 21/12/2026) : commissionnaire en douane, Treichville (Abidjan).
  fm: {
    code: "fm",
    name: "FM General Services",
    shortName: "FM General Services",
    followup:
      "FM General Services et TransferAI Africa reçoivent votre diagnostic et vous recontactent pour les deux étapes suivantes : le questionnaire de préparation, puis un entretien-conseil de 30 minutes, avec un volet consacré à vos processus de dossiers, de relances et de suivi client.",
  },
};

export const getFlashPartner = (raw: string | null | undefined): FlashPartner | null => {
  const code = (raw ?? "").trim().toLowerCase();
  return Object.prototype.hasOwnProperty.call(flashPartners, code) ? flashPartners[code] : null;
};
