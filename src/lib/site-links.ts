export type ContactIntent =
  | "demande-catalogue"
  | "demande-renseignement"
  | "contact-devis"
  | "demande-referencement";
export type AppointmentSource = ContactIntent | "demande-audit" | "brochure";

export type SocialLink = {
  label: string;
  href: string;
  kind: "social" | "messaging" | "video";
};

const whatsappPrefilledMessage =
  "Bonjour TransferAI, je souhaite échanger avec votre équipe au sujet de vos services, formations ou solutions IA.";
const whatsappDigits = "2250716573990";
const whatsappPrefilledHref = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(whatsappPrefilledMessage)}`;

const auditRequestUrl =
  import.meta.env.VITE_AUDIT_REQUEST_URL ||
  "/demande-audit-gratuit";

const rawAuditQuestionnaireUrl =
  import.meta.env.VITE_AUDIT_FORM_URL ||
  "/questionnaire-audit";

const auditQuestionnaireUrl =
  rawAuditQuestionnaireUrl.includes("/formulaire-audit-ia/index.html")
    ? "/questionnaire-audit"
    : rawAuditQuestionnaireUrl;

export const publicSiteUrl =
  (import.meta.env.VITE_PUBLIC_SITE_URL || "https://www.transferai.ci").replace(/\/$/, "");

export const socialLinks: SocialLink[] = [
  { label: "LinkedIn", href: "https://www.linkedin.com/company/transfert-ai-africa/", kind: "social" },
  { label: "Facebook", href: "https://www.facebook.com/profile.php?id=61573275622415", kind: "social" },
  { label: "Instagram", href: "https://www.instagram.com/transferai.africa", kind: "social" },
  { label: "YouTube", href: "https://www.youtube.com/@transferai-africa", kind: "video" },
  { label: "X / Twitter", href: "https://x.com/AfricaAi89298", kind: "social" },
  { label: "TikTok", href: "https://www.tiktok.com/@transfer_ai_africa", kind: "video" },
  { label: "Telegram", href: "https://t.me/transferaiafrica", kind: "messaging" },
  { label: "WhatsApp", href: whatsappPrefilledHref, kind: "messaging" },
];

export const directLinks = {
  email: "mailto:contact@transferai.ci?subject=Contact%20TransferAI%20Africa",
  // Ligne directe de Marius Ayoro, reservee aux urgences (voir contactDetails.phoneLabel).
  // Ne PAS y remettre le +225 07 16 57 39 90 : c'est le sender Twilio du WhatsApp Business,
  // il recoit les messages WhatsApp mais aucun appel vocal.
  phone: "tel:+447595715838",
  whatsapp: whatsappPrefilledHref,
  auditLanding: "/audit-ia-gratuit",
  appointment: "/prise-rdv",
  auditForm: auditRequestUrl,
  auditQuestionnaire: auditQuestionnaireUrl,
  calendlyBooking: "https://calendly.com/contact-transferai/30min",
  map: "https://www.google.com/maps/search/?api=1&query=Nettelecomci%2C+Residence+de+la+Paix%2C+Riviera+3%2C+carrefour+Sainte+Famille%2C+Abidjan%2C+Cote+d%27Ivoire",
};

export const buildPackAwareAuditAccessPath = (packId?: string | null) => {
  const normalizedPackId = packId?.trim();

  if (!normalizedPackId) {
    return "/acces-formulaire-audit";
  }

  const params = new URLSearchParams({ pack_id: normalizedPackId });
  return `/acces-formulaire-audit?${params.toString()}`;
};

export const appointmentBookings: Record<AppointmentSource, string> = {
  "contact-devis": "https://calendly.com/contact-transferai/30min",
  "demande-catalogue": "https://calendly.com/contact-transferai/30min",
  "demande-renseignement": "https://calendly.com/contact-transferai/30min",
  "demande-referencement": "https://calendly.com/contact-transferai/30min",
  "demande-audit": "https://calendly.com/contact-transferai/30min",
  brochure: "https://calendly.com/contact-transferai/30min",
};

// Contacts dédiés à l'audit IA (pages /audit-ia-gratuit, /demande-audit-gratuit, /diagnostic-ia-flash)
// et affichés aussi dans le pied de page. Ajoutés le 28/11/2026 à la demande de Marius.
const auditWhatsappDigits = "2250798831326";
const auditWhatsappMessage =
  "Bonjour TransferAI, je souhaite échanger au sujet d'un audit IA pour mon organisation.";

export const auditContacts = {
  whatsappDisplay: "+225 07 98 83 13 26",
  whatsappDigits: auditWhatsappDigits,
  whatsappHref: `https://wa.me/${auditWhatsappDigits}?text=${encodeURIComponent(auditWhatsappMessage)}`,
  emails: [
    { address: "infos@transferai.ci", label: "Informations", href: "mailto:infos@transferai.ci?subject=Audit%20IA%20TransferAI" },
    { address: "marketing@transferai.ci", label: "Marketing", href: "mailto:marketing@transferai.ci?subject=Audit%20IA%20TransferAI" },
  ],
};

export const contactDetails = {
  email: "contact@transferai.ci",
  phoneDisplay: "+44 7595 715838",
  phoneDigits: "+447595715838",
  whatsappDisplay: "+225 07 16 57 39 90",
  whatsappDigits: "2250716573990",
  addressShort: "Riviera 3, carrefour Sainte Famille, Abidjan, Côte\u00A0d'Ivoire",
  addressFull: "Nettelecomci, Residence de la Paix, Riviera 3, carrefour Sainte Famille, Abidjan, Côte\u00A0d'Ivoire",
  mapsLabel: "Voir sur Google Maps",
};

export const metierKeyToDomain: Record<string, string> = {
  assistanat: "Assistanat & Secrétariat",
  rh: "Ressources Humaines",
  marketing: "Marketing & Communication",
  finance: "Finance & Comptabilite",
  juridique: "Juridique & Conformite",
  service: "Service client & relation client",
  data: "Données & Analyse",
  admin: "Administration & Gestion",
  management: "Management & Leadership",
  it: "Systèmes d'information & Transformation digitale",
  formation: "Formation & Pedagogie",
  sante: "Santé, social & bien-être",
  diplomatie: "Diplomatie & Affaires Internationales",
};

export const metierKeyToCatalogueSlug: Record<string, string> = {
  assistanat: "assistanat-et-secretariat",
  rh: "ressources-humaines",
  marketing: "marketing-et-communication",
  finance: "finance-et-comptabilite",
  juridique: "juridique-et-conformite",
  service: "service-client",
  data: "data-analyse",
  admin: "administration-et-gestion",
  management: "management-et-leadership",
  it: "it-et-transformation-digitale",
  formation: "formation-et-pedagogie",
  sante: "sante-et-bien-etre",
  diplomatie: "diplomatie-et-affaires-internationales",
};

export const metierKeyToCertificationSlug: Record<string, string> = {
  assistanat: "executive-support",
  rh: "human-resources",
  marketing: "marketing-communication",
  finance: "finance-accounting",
  juridique: "legal-compliance",
  service: "customer-service",
  data: "data-analytics",
  admin: "administration-operations",
  management: "management-leadership",
  it: "it-digital-transformation",
  formation: "learning-pedagogy",
  sante: "health-wellbeing",
  diplomatie: "diplomacy-international-affairs",
};

export const metierKeyToToolSlug: Record<string, string> = {
  assistanat: "assistanat-secretariat",
  rh: "ressources-humaines",
  marketing: "marketing-communication",
  finance: "finance-comptabilite",
  juridique: "juridique-conformite",
  service: "service-client",
  data: "data-analyse",
  admin: "administration-gestion",
  management: "management-leadership",
  it: "it-transformation-digitale",
  formation: "formation-pedagogie",
  sante: "sante-bien-etre",
  diplomatie: "diplomatie-affaires-internationales",
};

export const resolveCatalogueSlugFromSector = (sectorKey?: string | null) => {
  if (!sectorKey) {
    return null;
  }

  const normalizedTarget = slugifySiteValue(sectorKey);
  const matchedEntry = Object.entries(metierKeyToDomain).find(([, value]) => slugifySiteValue(value) === normalizedTarget);

  if (matchedEntry) {
    return metierKeyToCatalogueSlug[matchedEntry[0]];
  }

  return null;
};

const resolveMetierKeyFromSector = (sectorKey?: string | null) => {
  if (!sectorKey) {
    return null;
  }

  const normalizedTarget = slugifySiteValue(sectorKey);
  const matchedEntry = Object.entries(metierKeyToDomain).find(([, value]) => slugifySiteValue(value) === normalizedTarget);

  return matchedEntry?.[0] ?? null;
};

export const resolveCertificationSlugFromSector = (sectorKey?: string | null) => {
  const metierKey = resolveMetierKeyFromSector(sectorKey);
  return metierKey ? metierKeyToCertificationSlug[metierKey] : null;
};

export const resolveToolSlugFromSector = (sectorKey?: string | null) => {
  const metierKey = resolveMetierKeyFromSector(sectorKey);
  return metierKey ? metierKeyToToolSlug[metierKey] : null;
};

export const slugifySiteValue = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " et ")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase();

export const buildContactPath = (intent: ContactIntent, domain?: string) => {
  // Intents avec page dédiée (formulaire compact + URL propre)
  if (intent === "demande-catalogue") {
    const params = new URLSearchParams();
    if (domain) params.set("domain", domain);
    const qs = params.toString();
    return qs ? `/demande-catalogue?${qs}` : "/demande-catalogue";
  }
  if (intent === "demande-renseignement") {
    const params = new URLSearchParams();
    if (domain) params.set("domain", domain);
    const qs = params.toString();
    return qs ? `/parler-expert-ia?${qs}` : "/parler-expert-ia";
  }

  const params = new URLSearchParams({ intent });

  if (domain) {
    params.set("domain", domain);
  }

  return `/contact?${params.toString()}`;
};

export const buildEmploymentContactPath = (domain?: string) => {
  const params = new URLSearchParams({ flow: "emploi" });
  if (domain) {
    params.set("domain", domain);
  }
  return `/parler-emploi-ia?${params.toString()}`;
};

export const buildReplayWatchUrl = (title: string) => {
  const replayTitle = title.trim();
  if (!replayTitle) {
    return socialLinks.find((link) => link.label === "YouTube")?.href ?? "https://www.youtube.com/@transferai-africa";
  }

  return `https://www.youtube.com/@transferai-africa/search?query=${encodeURIComponent(replayTitle)}`;
};

export const buildAppointmentPath = (source: string, domain?: string) => {
  const params = new URLSearchParams({ source });

  if (domain) {
    params.set("domain", domain);
  }

  return `/prise-rdv?${params.toString()}`;
};

export const buildAbsoluteSiteUrl = (path: string) => {
  if (!path) {
    return publicSiteUrl;
  }

  if (/^https?:\/\//i.test(path)) {
    return path;
  }

  return `${publicSiteUrl}${path.startsWith("/") ? path : `/${path}`}`;
};

export const buildAbsoluteAppointmentUrl = (source: string, domain?: string, extras?: Record<string, string | null | undefined>) => {
  if (source === "demande-audit") {
    return appointmentBookings["demande-audit"];
  }

  const params = new URLSearchParams({ source });

  if (domain) {
    params.set("domain", domain);
  }

  if (extras) {
    Object.entries(extras).forEach(([key, value]) => {
      if (typeof value === "string" && value.trim()) {
        params.set(key, value);
      }
    });
  }

  return `${publicSiteUrl}/prise-rdv?${params.toString()}`;
};
