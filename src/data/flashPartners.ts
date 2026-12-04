// Partenaires qui diffusent le Diagnostic IA Flash sous leur contrôle (lien ?partenaire=<code>).
// Ce fichier ne contient que ce que la page affiche. Les destinataires des résultats sont définis côté serveur
// (supabase/functions/diagnostic-flash), jamais ici : un code saisi dans l'adresse ne peut pas détourner un envoi.
export type FlashPartner = {
  code: string;
  name: string; // raison sociale affichée
  shortName: string;
};

export const flashPartners: Record<string, FlashPartner> = {
  sati: { code: "sati", name: "SATI SARL", shortName: "SATI" },
  nettelecom: { code: "nettelecom", name: "Nettelecom", shortName: "Nettelecom" },
};

export const getFlashPartner = (raw: string | null | undefined): FlashPartner | null => {
  const code = (raw ?? "").trim().toLowerCase();
  return Object.prototype.hasOwnProperty.call(flashPartners, code) ? flashPartners[code] : null;
};
