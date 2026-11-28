/**
 * Vérification du jeton admin envoyé dans l'en-tête x-admin-token.
 *
 * Deux jetons sont acceptés (28/11/2026) :
 *  - CONTENT_ADMIN_TOKEN : jeton historique. Il sert AUSSI à signer les liens de désinscription
 *    et de relecture (_shared/unsubscribe.ts, _shared/review-links.ts) et aux appels internes
 *    entre fonctions : il ne faut donc pas le changer, sous peine de casser les liens déjà envoyés ;
 *  - BACKOFFICE_ADMIN_TOKEN : jeton personnel de Marius pour se connecter au back-office.
 *    Il peut être remplacé à tout moment sans effet de bord.
 */
const tokens = () =>
  [Deno.env.get("CONTENT_ADMIN_TOKEN"), Deno.env.get("BACKOFFICE_ADMIN_TOKEN")]
    .map((t) => (t ?? "").trim())
    .filter((t) => t.length >= 16);

/** Comparaison en temps constant, pour ne pas révéler la longueur du préfixe commun. */
const sameString = (a: string, b: string) => {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
};

export const isAdminToken = (provided: string | null | undefined): boolean => {
  const value = (provided ?? "").trim();
  if (!value) return false;
  return tokens().some((t) => sameString(value, t));
};
