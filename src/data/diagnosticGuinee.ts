// Version Guinée des diagnostics gratuits (Diagnostic IA Flash et diagnostic cyber).
// Activée par le paramètre d'adresse ?pays=gn. Sans ce paramètre, rien ne change : la version ivoirienne reste la référence.
// Les remplacements portent sur les textes affichés uniquement (cadre légal, villes, marché) ; le calcul du score
// et les règles de recommandation restent identiques, dans les deux pays.
// Cadre légal guinéen : loi L/2016/037/AN du 28/07/2016 (cybersécurité et protection des données à caractère personnel).
// L'autorité de contrôle prévue par ce texte n'est pas confirmée : le diagnostic ne la nomme donc pas.

import type { FlashQuestion } from "./diagnosticFlash";

export type FlashCountry = "ci" | "gn";

export const countryFromParam = (raw: string | null | undefined): FlashCountry =>
  (raw ?? "").trim().toLowerCase() === "gn" ? "gn" : "ci";

export const flashCountryName: Record<FlashCountry, string> = {
  ci: "Côte d'Ivoire",
  gn: "Guinée",
};

const GN_REPLACEMENTS: [RegExp, string][] = [
  [/loi n° 2013-450/g, "loi L/2016/037/AN"],
  [/Côte d'Ivoire/g, "Guinée"],
  [/Abidjan/g, "Conakry"],
  [/en Côte d'Ivoire/g, "en Guinée"],
  [/ANSSI, ARTCI/g, "loi L/2016/037/AN"],
  [/ARTCI/g, "loi L/2016/037/AN"],
  [/TransferAI (×|x|et|and) Nettelecom/g, "TransferAI Africa"],
  [/ (et|and) Nettelecom/g, ""],
];

/** Remplace, dans une chaîne, les mentions propres à la Côte d'Ivoire par leur équivalent guinéen. */
export const localizeText = (text: string, country: FlashCountry): string =>
  country === "ci" ? text : GN_REPLACEMENTS.reduce((t, [re, rep]) => t.replace(re, rep), text);

/** Applique localizeText à toutes les chaînes d'une structure (questions, résultats, copies). */
export function localizeDeep<T>(value: T, country: FlashCountry): T {
  if (country === "ci") return value;
  if (typeof value === "string") return localizeText(value, country) as T;
  if (Array.isArray(value)) return value.map((v) => localizeDeep(v, country)) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, localizeDeep(v, country)])) as T;
  }
  return value;
}

// Question de gouvernance reformulée pour le cadre guinéen (le texte de base cite l'autorité ivoirienne).
const GN_OVERRIDES: Record<string, Partial<FlashQuestion>> = {
  "gouv-2": {
    text: "Vos traitements de données personnelles sont-ils recensés et conformes à la loi L/2016/037/AN sur la protection des données à caractère personnel ?",
  },
};

/** Liste des questions de maturité IA pour le pays choisi. */
export function localizeFlashQuestions(list: FlashQuestion[], country: FlashCountry): FlashQuestion[] {
  if (country === "ci") return list;
  return list.map((q) => {
    const merged = { ...q, ...(GN_OVERRIDES[q.id] ?? {}) };
    return localizeDeep(merged, country);
  });
}
