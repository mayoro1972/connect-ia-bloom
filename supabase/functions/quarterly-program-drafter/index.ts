// Programme trimestriel des événements du site (étape 2 du calendrier, 28/11/2026).
//
// Déclenchée par pg_cron le 15 mars, 15 juin, 15 septembre et 15 décembre, elle prépare
// en BROUILLON le programme du trimestre suivant dans live_format_proposals :
//   - 2 webinaires par mois (2e et 4e jeudis, 10 h, en ligne, 60 min) ;
//   - 1 séminaire (3e mercredi du 2e mois, 9 h, Abidjan, journée).
// Puis elle envoie le programme à valider à infos@transferai.ci. Rien n'est publié sans validation.
//
// Les thèmes viennent d'une liste fixe, tirée des domaines et cas d'usage réels de TransferAI,
// parcourue en rotation d'un trimestre à l'autre : pas d'appel à un modèle d'IA, pas de texte
// inventé, et Marius ajuste les titres au moment de la validation.
//
// Idempotente : si un programme existe déjà pour ce trimestre, elle ne crée rien et n'envoie rien.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { getSupabaseSecretKey } from "../_shared/supabase-secret.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const VALIDATION_EMAIL = Deno.env.get("QUARTERLY_PROGRAM_EMAIL")?.trim() || "infos@transferai.ci";
const BACKOFFICE_URL = "https://www.transferai.ci/back-office?tab=live-formats";
const SOURCE = "programme-trimestriel";

type Theme = { fr: string; en: string; sub_fr: string; audience_fr: string };

// Webinaires : un thème par domaine ou cas d'usage démontrable.
const WEBINAR_THEMES: Theme[] = [
  { fr: "IA pratique : 10 usages concrets pour gagner du temps au bureau", en: "Practical AI: 10 concrete ways to save time at work", sub_fr: "Rédaction, synthèse, organisation : des usages applicables dès le lendemain.", audience_fr: "Tous métiers" },
  { fr: "Par où commencer avec l'IA dans une entreprise ivoirienne ?", en: "Where should an Ivorian company start with AI?", sub_fr: "Choisir ses premiers cas d'usage, éviter les effets de mode, mesurer les gains.", audience_fr: "Dirigeants, PME" },
  { fr: "Comptes rendus de réunion automatiques : démonstration en direct", en: "Automatic meeting minutes: live demo", sub_fr: "De l'enregistrement au compte rendu structuré en une trentaine de minutes.", audience_fr: "Directions, assistants de direction" },
  { fr: "Courrier et données personnelles : utiliser l'IA sans exposer vos données", en: "Mail and personal data: using AI without exposing your data", sub_fr: "Pseudonymisation, validation humaine et conformité à la loi n° 2013-450.", audience_fr: "Administrations, secrétariats, juristes" },
  { fr: "WhatsApp et IA : répondre à vos clients à toute heure", en: "WhatsApp and AI: answering customers around the clock", sub_fr: "Un agent qui qualifie les demandes et passe la main à un conseiller.", audience_fr: "Commerce, services, relation client" },
  { fr: "IA et ressources humaines : recruter et former plus efficacement", en: "AI and HR: recruiting and training more effectively", sub_fr: "Présélection, onboarding, plans de formation : des usages responsables.", audience_fr: "DRH, recrutement, formation" },
  { fr: "Finance et IA : fiabiliser les contrôles et les clôtures", en: "Finance and AI: making controls and closings more reliable", sub_fr: "Détection d'anomalies et pré-clôture avec validation humaine.", audience_fr: "DAF, comptables, banques" },
  { fr: "Assistant documentaire : interroger vos procédures en langage courant", en: "Document assistant: query your procedures in plain language", sub_fr: "Des réponses tirées de vos propres documents, avec la source citée.", audience_fr: "Toutes structures" },
  { fr: "Cybersécurité : reconnaître l'hameçonnage à l'ère de l'IA", en: "Cybersecurity: spotting phishing in the AI era", sub_fr: "Les nouvelles arnaques et les bons réflexes pour vos équipes.", audience_fr: "Tous collaborateurs" },
  { fr: "Marketing et communication : produire plus vite avec l'IA", en: "Marketing and communication: producing faster with AI", sub_fr: "Contenus, réseaux sociaux, campagnes : méthode et limites.", audience_fr: "Marketing, communication" },
  { fr: "IA, emploi et carrière : les compétences à développer maintenant", en: "AI, jobs and careers: the skills to build now", sub_fr: "Compétences clés, opportunités et conseils pour se positionner.", audience_fr: "Étudiants, jeunes diplômés, reconversion" },
  { fr: "Flotte et terrain : détecter les écarts de carburant avec l'IA", en: "Fleet and field: detecting fuel discrepancies with AI", sub_fr: "Raccordement à la géolocalisation existante, alertes et rapports.", audience_fr: "Transport, logistique, énergie" },
  { fr: "Support informatique : automatiser le niveau 1", en: "IT support: automating level 1", sub_fr: "Classement des demandes, réponses argumentées et escalade au bon technicien.", audience_fr: "DSI, équipes support" },
  { fr: "Santé et IA : rappels, téléconsultation et suivi patient", en: "Health and AI: reminders, teleconsultation and patient follow-up", sub_fr: "Moins de rendez-vous manqués, un parcours patient tracé.", audience_fr: "Cliniques, centres de santé" },
  { fr: "Charte IA : fixer les règles d'usage dans votre organisation", en: "AI charter: setting the rules of use in your organization", sub_fr: "Ce qu'on peut confier à un outil d'IA, et ce qu'on ne doit jamais lui confier.", audience_fr: "Directions, conformité, RH" },
  { fr: "Veille sectorielle automatisée : être informé chaque matin", en: "Automated industry watch: informed every morning", sub_fr: "Collecte, filtrage et synthèse quotidienne par domaine.", audience_fr: "Directions, banques, institutions" },
  { fr: "Assistanat de direction augmenté par l'IA", en: "AI-augmented executive assistance", sub_fr: "Courriels, agendas, notes et préparation de réunions.", audience_fr: "Assistants et secrétaires de direction" },
  { fr: "Mesurer les gains d'un projet IA avant de l'étendre", en: "Measuring an AI project's gains before scaling it", sub_fr: "Indicateurs simples pour un pilote de quatre semaines.", audience_fr: "Dirigeants, chefs de projet" },
];

// Séminaires : une journée en présentiel à Abidjan, un par trimestre.
const SEMINAR_THEMES: Theme[] = [
  { fr: "L'IA au service des dirigeants : décider, piloter, gouverner", en: "AI for executives: deciding, steering, governing", sub_fr: "Une journée pour bâtir la feuille de route IA de votre organisation.", audience_fr: "Dirigeants, comités de direction" },
  { fr: "Gouvernance des données et IA souveraine", en: "Data governance and sovereign AI", sub_fr: "Protéger les données sensibles tout en tirant parti de l'IA.", audience_fr: "DSI, conformité, administrations" },
  { fr: "Automatiser les opérations : de la démonstration au déploiement", en: "Automating operations: from demo to deployment", sub_fr: "Ateliers pratiques sur les automatisations à gain rapide.", audience_fr: "Directions des opérations, DSI" },
  { fr: "IA et relation client en Afrique de l'Ouest", en: "AI and customer relations in West Africa", sub_fr: "WhatsApp, centres de contact et qualité de service.", audience_fr: "Directions commerciales et clients" },
];

const iso = (d: Date) => d.toISOString().slice(0, 10);

/** n-ième jour de semaine (0 = dimanche) d'un mois donné, en UTC. */
const nthWeekday = (year: number, month0: number, weekday: number, n: number) => {
  const first = new Date(Date.UTC(year, month0, 1));
  const offset = (weekday - first.getUTCDay() + 7) % 7;
  return new Date(Date.UTC(year, month0, 1 + offset + (n - 1) * 7));
};

/** Trimestre suivant celui de la date donnée. */
const nextQuarter = (now: Date) => {
  const q = Math.floor(now.getUTCMonth() / 3);
  const year = q === 3 ? now.getUTCFullYear() + 1 : now.getUTCFullYear();
  const startMonth = ((q + 1) % 4) * 3;
  return { year, startMonth, label: `T${startMonth / 3 + 1} ${year}` };
};

const MONTHS_FR = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const fmtFr = (d: string) => {
  const x = new Date(`${d}T12:00:00Z`);
  const days = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
  return `${days[x.getUTCDay()]} ${x.getUTCDate()} ${MONTHS_FR[x.getUTCMonth()]} ${x.getUTCFullYear()}`;
};
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

async function sendEmail(to: string, subject: string, html: string, text: string) {
  const key = Deno.env.get("RESEND_API_KEY");
  if (!key) return "skipped_no_key";
  const from = Deno.env.get("MAIL_FROM") || Deno.env.get("FROM_EMAIL") || "TransferAI Africa <contact@transferai.ci>";
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: [to], subject, html, text }),
  }).catch(() => null);
  return res?.ok ? "sent" : `error_${res?.status ?? "network"}`;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);

  const supabase = createClient(Deno.env.get("SUPABASE_URL") ?? "", getSupabaseSecretKey(), {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { year, startMonth, label } = nextQuarter(new Date());
  const cycleStart = iso(new Date(Date.UTC(year, startMonth, 1)));

  const { count } = await supabase
    .from("live_format_proposals")
    .select("id", { count: "exact", head: true })
    .eq("cycle_start_date", cycleStart)
    .eq("ai_provider", SOURCE);
  if ((count ?? 0) > 0) {
    return json({ ok: true, skipped: `programme ${label} déjà préparé`, cycle_start_date: cycleStart });
  }

  // Rotation : chaque trimestre reprend la liste là où le précédent s'est arrêté.
  const quarterIndex = year * 4 + startMonth / 3;
  const rows: Record<string, unknown>[] = [];
  let rank = 1;
  for (let m = 0; m < 3; m++) {
    for (const n of [2, 4]) {
      const date = iso(nthWeekday(year, startMonth + m, 4, n)); // jeudi
      const t = WEBINAR_THEMES[(quarterIndex * 6 + rows.length) % WEBINAR_THEMES.length];
      rows.push({
        format_type: "webinar",
        cycle_start_date: cycleStart,
        rank: rank++,
        title_fr: t.fr,
        title_en: t.en,
        subtitle_fr: t.sub_fr,
        target_audience_fr: t.audience_fr,
        scheduled_date: date,
        start_time: "10:00",
        duration_minutes: 60,
        is_online: true,
        location_fr: "Zoom",
        location_en: "Zoom",
        status: "draft",
        ai_provider: SOURCE,
      });
    }
  }
  const s = SEMINAR_THEMES[quarterIndex % SEMINAR_THEMES.length];
  rows.push({
    format_type: "seminar",
    cycle_start_date: cycleStart,
    rank: rank++,
    title_fr: s.fr,
    title_en: s.en,
    subtitle_fr: s.sub_fr,
    target_audience_fr: s.audience_fr,
    scheduled_date: iso(nthWeekday(year, startMonth + 1, 3, 3)), // 3e mercredi du 2e mois
    start_time: "09:00",
    duration_minutes: 420,
    is_online: false,
    location_fr: "Abidjan (lieu à confirmer)",
    location_en: "Abidjan (venue to be confirmed)",
    status: "draft",
    ai_provider: SOURCE,
  });

  const { error } = await supabase.from("live_format_proposals").insert(rows);
  if (error) return json({ ok: false, error: error.message }, 500);

  const lines = rows.map(
    (r) =>
      `${r.format_type === "seminar" ? "Séminaire" : "Webinaire"} — ${fmtFr(r.scheduled_date as string)} à ${(r.start_time as string).replace(":", " h ")} — ${r.title_fr}`,
  );
  const html = `
<div style="font-family:Arial,sans-serif;color:#10213d;max-width:640px;line-height:1.5">
  <p>Bonjour,</p>
  <p>Le programme du <strong>${label}</strong> est prêt en brouillon : ${rows.length - 1} webinaires et 1 séminaire.
  Rien n'est encore visible sur le site.</p>
  <table style="border-collapse:collapse;font-size:14px;width:100%">
    ${rows
      .map(
        (r) => `<tr>
      <td style="padding:6px 10px 6px 0;border-bottom:1px solid #eee;white-space:nowrap">${esc(fmtFr(r.scheduled_date as string))}</td>
      <td style="padding:6px 10px 6px 0;border-bottom:1px solid #eee">${r.format_type === "seminar" ? "<strong>Séminaire</strong>" : "Webinaire"}</td>
      <td style="padding:6px 0;border-bottom:1px solid #eee">${esc(r.title_fr as string)}</td>
    </tr>`,
      )
      .join("")}
  </table>
  <p style="margin-top:20px"><strong>Pour valider :</strong> ouvrez le back-office, onglet « Formats live IA », filtre « À valider ».
  Modifiez ou rejetez ce qui ne convient pas, puis cliquez sur « Publier tout le trimestre ».
  Les événements apparaîtront sur le site et disparaîtront d'eux-mêmes un mois après leur date.</p>
  <p><a href="${BACKOFFICE_URL}" style="background:#f97316;color:#fff;padding:10px 18px;border-radius:6px;text-decoration:none">Ouvrir le back-office</a></p>
  <p style="color:#666;font-size:12px">Envoi automatique trimestriel (15 mars, 15 juin, 15 septembre, 15 décembre).</p>
</div>`;
  const text = [
    `Programme du ${label} prêt en brouillon (rien n'est encore publié) :`,
    ...lines,
    ``,
    `Pour valider : ${BACKOFFICE_URL} → onglet « Formats live IA » → filtre « À valider » → « Publier tout le trimestre ».`,
  ].join("\n");
  const emailStatus = await sendEmail(VALIDATION_EMAIL, `[TransferAI] Programme des événements ${label} à valider`, html, text);

  return json({ ok: true, cycle_start_date: cycleStart, label, created: rows.length, email: emailStatus });
});
