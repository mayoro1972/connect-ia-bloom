// Diagnostic IA Flash — enregistre le résultat d'un prospect et envoie deux courriels :
//  1. au prospect : la synthèse de son diagnostic (contenu fixe, aucun texte libre réinjecté),
//  2. à l'administrateur TransferAI : la fiche du prospect pour relance.
// Appelée par la page /diagnostic-ia-flash. Si elle échoue, la page affiche quand même le résultat.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { getSupabaseSecretKey } from "../_shared/supabase-secret.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Garde-fou anti-abus : un formulaire public qui envoie un courriel peut servir à spammer une adresse.
const MAX_PER_EMAIL_PER_DAY = 3;
const SITE_URL = Deno.env.get("SITE_URL")?.trim() || "https://www.transferai.ci";
// Le suivi des prospects se fait depuis marketing@ (décision du 29/11/2026).
const FOLLOWUP_EMAIL = Deno.env.get("DIAGNOSTIC_FLASH_ADMIN_EMAIL")?.trim() || "marketing@transferai.ci";
const CALENDLY_URL = "https://calendly.com/contact-transferai/30min";

// Partenaires qui diffusent le diagnostic sous leur contrôle (lien ?partenaire=<code>), décision du 30/11/2026 pour SATI.
// Le partenaire reçoit les résultats ; TransferAI ne contacte pas le prospect et ne le verse pas dans son CRM.
// La liste vit ICI, côté serveur : le navigateur n'envoie qu'un code, jamais une adresse de destination.
type Partner = { code: string; name: string; notify: string[]; bcc: string[]; replyTo: string; signature: string };
const PARTNERS: Record<string, Partner> = {
  sati: {
    code: "sati",
    name: "SATI SARL",
    notify: ["ahui.sika@sati.ci", "alexandra.ekissi@sati.ci"],
    // Copie cachée à Marius (demande du 30/11/2026) : il suit chaque diagnostic sans attendre la remontée de SATI.
    bcc: ["marius.ayoro@transferai.ci"],
    replyTo: "ahui.sika@sati.ci",
    signature: "L'équipe SATI, avec TransferAI Africa",
  },
  // Lien PETRO IVOIRE (demande de Marius du 17/12/2026) : client de SATI, fiche à SATI et copie cachée à Marius, comme pour SATI.
  petroivoire: {
    code: "petroivoire",
    name: "SATI SARL",
    notify: ["ahui.sika@sati.ci", "alexandra.ekissi@sati.ci"],
    bcc: ["marius.ayoro@transferai.ci"],
    replyTo: "ahui.sika@sati.ci",
    signature: "L'équipe SATI, avec TransferAI Africa",
  },
  // Lien Nettelecom (demande de Marius du 04/12/2026) : fiche à M. BEDA et à Marius ; réponses des prospects à M. BEDA.
  nettelecom: {
    code: "nettelecom",
    name: "Nettelecom",
    notify: ["beda.casimir@nettelecom.ci", "marius.ayoro@transferai.ci"],
    // Copie cachée de la synthèse envoyée au prospect (la fiche lui arrive déjà en destinataire direct).
    bcc: ["marius.ayoro@transferai.ci"],
    replyTo: "beda.casimir@nettelecom.ci",
    signature: "L'équipe Nettelecom, avec TransferAI Africa",
  },
  // Lien EUGEKA (demande de Marius du 07/12/2026) : fiche à EUGEKA (adresse inscrite à l'annuaire IDU) et à Marius ;
  // réponses des prospects à EUGEKA.
  eugeka: {
    code: "eugeka",
    name: "EUGEKA Formations & Conseils",
    notify: ["euforcon225@gmail.com", "marius.ayoro@transferai.ci"],
    bcc: ["marius.ayoro@transferai.ci"],
    replyTo: "euforcon225@gmail.com",
    signature: "L'équipe EUGEKA Formations & Conseils, avec TransferAI Africa",
  },
  // Lien HESTIA (demande de Marius du 17/12/2026, version Guinée) : fiche à M. AYBAH (HESTIA) et à Marius ;
  // réponses des prospects à HESTIA ; copie cachée à Marius.
  hestia: {
    code: "hestia",
    name: "HESTIA SARL",
    notify: ["aybah@hestia-sarl.com", "marius.ayoro@transferai.ci"],
    bcc: ["marius.ayoro@transferai.ci"],
    replyTo: "aybah@hestia-sarl.com",
    signature: "L'équipe HESTIA SARL, avec TransferAI Africa",
  },
  // Lien BTA (demande de Marius du 11/12/2026) : fiche à M. Armand KOUASSI (BTA, adresse donnée par Marius le
  // 11/12/2026) et à Marius ; réponses des prospects à M. KOUASSI ; copie cachée de la synthèse prospect à Marius.
  bta: {
    code: "bta",
    name: "Business Technology Advanced (BTA)",
    notify: ["karmand@btadvanced.net", "marius.ayoro@transferai.ci"],
    bcc: ["marius.ayoro@transferai.ci"],
    replyTo: "karmand@btadvanced.net",
    signature: "L'équipe BTA, avec TransferAI Africa",
  },
  // Lien FM General Services (demande de Marius du 21/12/2026) : fiche à Marius seul tant que FM n'a pas
  // désigné ses destinataires ; réponses des prospects à Marius ; copie cachée de la synthèse prospect à Marius.
  fm: {
    code: "fm",
    name: "FM General Services",
    notify: ["marius.ayoro@transferai.ci"],
    bcc: ["marius.ayoro@transferai.ci"],
    replyTo: "marius.ayoro@transferai.ci",
    signature: "L'équipe FM General Services, avec TransferAI Africa",
  },
};
// Partenaire RH vers lequel TransferAI oriente, avec l'accord explicite du prospect, un besoin RH repéré par le volet RH.
const RH_PARTNER_NAME = "EUGEKA Formations & Conseils";
const getPartner = (raw: unknown): Partner | null => {
  const code = typeof raw === "string" ? raw.trim().toLowerCase() : "";
  return Object.prototype.hasOwnProperty.call(PARTNERS, code) ? PARTNERS[code] : null;
};
const partnerIsOther = (raw: unknown) => {
  const pa = getPartner(raw);
  return !!pa && pa.code !== "eugeka";
};
const WHATSAPP = "+225 07 98 83 13 26";

const slug = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const clean = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

type UseCase = { id: string; title: string; gain: string };
type Payload = {
  partner?: string | null;
  full_name?: string;
  email?: string;
  organization?: string;
  job_title?: string;
  phone?: string;
  country?: string;
  sector?: string;
  company_size?: string;
  challenges?: string[];
  answers?: Record<string, number>;
  consent_contact?: boolean;
  result?: {
    percent?: number;
    level?: number;
    levelLabel?: string;
    weakest?: string;
    weakestLabel?: string;
    firstStep?: { title?: string; detail?: string };
    useCases?: UseCase[];
    dimensions?: { label?: string; percent?: number }[];
  };
  // Volet socle technique (11/12/2026) : hors score de maturité.
  socle?: {
    needLabel?: string;
    hasNeed?: boolean;
    answers?: { question?: string; answer?: string }[];
    recommendations?: string[];
  };
  // Volet RH (07/12/2026) : hors score de maturité.
  rh?: {
    needLabel?: string;
    hasNeed?: boolean;
    answers?: { question?: string; answer?: string }[];
    recommendations?: string[];
    introConsent?: boolean;
  };
};

async function sendEmail(to: string | string[], subject: string, html: string, text: string, replyTo?: string, cc?: string[], bcc?: string[]) {
  const key = Deno.env.get("RESEND_API_KEY");
  if (!key) return "skipped_no_key";
  const from = Deno.env.get("MAIL_FROM") || Deno.env.get("FROM_EMAIL") || "TransferAI Africa <contact@transferai.ci>";
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: Array.isArray(to) ? to : [to], cc: cc?.length ? cc : undefined, bcc: bcc?.length ? bcc : undefined, subject, html, text, reply_to: replyTo }),
    });
    return res.ok ? "sent" : `error_${res.status}`;
  } catch {
    return "error_network";
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);

  let p: Payload;
  try {
    p = await req.json();
  } catch {
    return json({ error: "invalid_json" }, 400);
  }

  const fullName = clean(p.full_name, 120);
  const email = clean(p.email, 200).toLowerCase();
  const organization = clean(p.organization, 160);
  if (!fullName || !organization || !EMAIL_RE.test(email)) {
    return json({ error: "missing_or_invalid_fields" }, 400);
  }

  const partner = getPartner(p.partner);
  const r = p.result ?? {};
  const percent = Math.max(0, Math.min(100, Math.round(Number(r.percent) || 0)));
  const level = Math.max(1, Math.min(5, Math.round(Number(r.level) || 1)));
  const levelLabel = clean(r.levelLabel, 40);
  const useCases = (Array.isArray(r.useCases) ? r.useCases : []).slice(0, 3).map((u) => ({
    id: clean(u?.id, 40),
    title: clean(u?.title, 120),
    gain: clean(u?.gain, 240),
    demo: clean((u as { status?: string })?.status, 20) === "demonstrateur",
  }));
  const firstStepTitle = clean(r.firstStep?.title, 160);
  const firstStepDetail = clean(r.firstStep?.detail, 400);
  const dimensions = (Array.isArray(r.dimensions) ? r.dimensions : []).slice(0, 6).map((d) => ({
    label: clean(d?.label, 60),
    percent: Math.max(0, Math.min(100, Math.round(Number(d?.percent) || 0))),
  }));

  const rhIn = p.rh ?? {};
  const rh = {
    needLabel: clean(rhIn.needLabel, 40),
    hasNeed: rhIn.hasNeed === true,
    answers: (Array.isArray(rhIn.answers) ? rhIn.answers : []).slice(0, 3).map((a) => ({
      question: clean(a?.question, 200),
      answer: clean(a?.answer, 120),
    })),
    recommendations: (Array.isArray(rhIn.recommendations) ? rhIn.recommendations : []).slice(0, 3).map((x) => clean(x, 240)),
    // L'accord de mise en relation n'a de sens que sur le lien TransferAI ou EUGEKA, jamais sur celui d'un autre partenaire.
    introConsent: rhIn.introConsent === true,
  };
  const rhIntroAllowed = !partnerIsOther(p.partner);
  const socleIn = p.socle ?? {};
  const socle = {
    needLabel: clean(socleIn.needLabel, 40),
    hasNeed: socleIn.hasNeed === true,
    answers: (Array.isArray(socleIn.answers) ? socleIn.answers : []).slice(0, 3).map((a) => ({
      question: clean(a?.question, 200),
      answer: clean(a?.answer, 120),
    })),
    recommendations: (Array.isArray(socleIn.recommendations) ? socleIn.recommendations : []).slice(0, 3).map((x) => clean(x, 300)),
  };

  const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
  const supabase = createClient(supabaseUrl, getSupabaseSecretKey(), {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
  const { count } = await supabase
    .from("diagnostic_flash_submissions")
    .select("id", { count: "exact", head: true })
    .eq("email", email)
    .gte("created_at", since);
  if ((count ?? 0) >= MAX_PER_EMAIL_PER_DAY) return json({ error: "rate_limited" }, 429);

  const answers: Record<string, number> = {};
  for (const [k, v] of Object.entries(p.answers ?? {}).slice(0, 30)) {
    if (/^[a-z0-9-]{1,20}$/.test(k) && Number.isFinite(Number(v))) answers[k] = Number(v);
  }

  if (rhIntroAllowed && rh.hasNeed) answers["rh-intro"] = rh.introConsent ? 1 : 0;

  const { data: row, error } = await supabase
    .from("diagnostic_flash_submissions")
    .insert({
      full_name: fullName,
      email,
      organization,
      job_title: clean(p.job_title, 120) || null,
      phone: clean(p.phone, 40) || null,
      country: clean(p.country, 80) || null,
      sector: clean(p.sector, 80) || null,
      company_size: clean(p.company_size, 40) || null,
      challenges: (Array.isArray(p.challenges) ? p.challenges : []).slice(0, 10).map((c) => clean(c, 40)),
      answers,
      score_percent: percent,
      maturity_level: level,
      maturity_label: levelLabel || null,
      weakest_dimension: clean(r.weakest, 40) || null,
      recommended_use_cases: useCases.map((u) => u.id),
      consent_contact: p.consent_contact === true,
      partner_code: partner?.code ?? null,
    })
    .select("id")
    .single();

  if (error || !row) return json({ error: "insert_failed" }, 500);

  // Entrée dans le CRM (prospect_targets), seulement avec l'accord du prospect.
  const jobTitle = clean(p.job_title, 120);
  const phone = clean(p.phone, 40);
  const sector = clean(p.sector, 80);
  const country = clean(p.country, 80);
  const flashNote =
    `[${new Date().toISOString().slice(0, 10)}] Diagnostic IA Flash : ${percent} % — niveau ${level}/5` +
    (levelLabel ? ` (${levelLabel})` : "") +
    (useCases.length ? ` ; cas d'usage : ${useCases.map((u) => u.title).join(" ; ")}` : "") +
    ` ; réf. ${row.id}`;
  let crmStatus = partner ? `skipped_partner:${partner.code}` : "skipped_no_consent";
  if (!partner && p.consent_contact === true) {
    try {
      const { data: existing } = await supabase
        .from("prospect_targets")
        .select("prospect_id, notes_internal")
        .ilike("target_email", email)
        .limit(1)
        .maybeSingle();
      if (existing?.prospect_id) {
        const notes = [existing.notes_internal, flashNote].filter(Boolean).join("\n");
        const { error: upErr } = await supabase
          .from("prospect_targets")
          .update({ notes_internal: notes, last_response_status: "diagnostic_flash_done" })
          .eq("prospect_id", existing.prospect_id);
        crmStatus = upErr ? "update_failed" : `updated:${existing.prospect_id}`;
      } else {
        const prospectId = `flash-${slug(email)}`;
        const { error: insErr } = await supabase.from("prospect_targets").insert({
          prospect_id: prospectId,
          organization_name: organization,
          decision_maker_name: fullName,
          target_email: email,
          country: country || "Côte d'Ivoire",
          sector_guess: sector || null,
          organization_type: "Entreprise",
          status: "flash_lead",
          paused: false,
          do_not_contact: false,
          outreach_attempt_count: 0,
          source_backend: "diagnostic_flash",
          source_label: "Diagnostic IA Flash (site)",
          lead_origin: "diagnostic_flash",
          campaign_type: "diagnostic_flash",
          raw_source_id: row.id,
          last_response_status: "diagnostic_flash_done",
          notes_internal: flashNote,
          source_payload: {
            job_title: jobTitle || null,
            phone: phone || null,
            company_size: clean(p.company_size, 40) || null,
            score_percent: percent,
            maturity_level: level,
            recommended_use_cases: useCases.map((u) => u.id),
          },
        });
        crmStatus = insErr ? "insert_failed" : `created:${prospectId}`;
      }
    } catch {
      crmStatus = "error";
    }
  }

  // 1. Courriel au prospect
  const ucHtml = useCases
    .map((u) => `<li style="margin-bottom:8px"><strong>${escapeHtml(u.title)}</strong>${u.demo ? " <em>(démonstrateur opérationnel)</em>" : ""}<br>${escapeHtml(u.gain)}</li>`)
    .join("");
  const dimHtml = dimensions
    .map((d) => `<tr><td style="padding:4px 12px 4px 0">${escapeHtml(d.label)}</td><td><strong>${d.percent} %</strong></td></tr>`)
    .join("");
  const prospectHtml = `
<div style="font-family:Arial,sans-serif;color:#10213d;max-width:600px;line-height:1.5">
  <p>Bonjour ${escapeHtml(fullName)},</p>
  <p>Merci d'avoir réalisé le Diagnostic IA Flash pour <strong>${escapeHtml(organization)}</strong>. Voici votre synthèse.</p>
  <p style="font-size:20px;margin:16px 0"><strong>Niveau ${level}/5 — ${escapeHtml(levelLabel)}</strong> (${percent} %)</p>
  <table style="font-size:14px">${dimHtml}</table>
  <h3 style="margin-top:20px">Vos 3 cas d'usage prioritaires</h3>
  <ol>${ucHtml}</ol>
  ${rh.needLabel ? `<h3>Volet RH — ${escapeHtml(rh.needLabel)}</h3>
  <ul>${rh.recommendations.map((x) => `<li>${escapeHtml(x)}</li>`).join("")}</ul>` : ""}
  ${socle.needLabel ? `<h3>Socle technique — ${escapeHtml(socle.needLabel)}</h3>
  <ul>${socle.recommendations.map((x) => `<li>${escapeHtml(x)}</li>`).join("")}</ul>` : ""}
  <h3>Première étape recommandée</h3>
  <p><strong>${escapeHtml(firstStepTitle)}</strong><br>${escapeHtml(firstStepDetail)}</p>
  ${partner
    ? `<p>Vous venez de réaliser l'étape 1 de votre <strong>audit IA gratuit</strong>. ${escapeHtml(partner.name)} a reçu votre diagnostic et vous recontacte pour la suite : le questionnaire de préparation, puis un <strong>Entretien-conseil de 30 minutes</strong>.</p>
  <p>Pour toute question, répondez simplement à ce courriel.</p>`
    : `<p>Vous venez de réaliser l'étape 1 de votre <strong>audit IA gratuit</strong>.
  Étape suivante : un <strong>Entretien-conseil de 30 minutes</strong> avec l'un de nos experts, pour approfondir ces pistes et définir les premières actions :
  <a href="${CALENDLY_URL}">choisir un créneau</a>.</p>
  <p>Vous pouvez aussi répondre à ce courriel, écrire à marketing@transferai.ci ou nous joindre sur WhatsApp au ${WHATSAPP}.</p>`}
  <p>Ce diagnostic est un repère indicatif fondé sur vos réponses déclaratives ; il ne remplace pas un audit.</p>
  <p>${partner ? escapeHtml(partner.signature) : "L'Équipe TransferAI"}<br><a href="${SITE_URL}">${SITE_URL.replace(/^https?:\/\//, "")}</a></p>
</div>`;
  const prospectText = [
    `Bonjour ${fullName},`,
    ``,
    `Votre Diagnostic IA Flash pour ${organization} : niveau ${level}/5 — ${levelLabel} (${percent} %).`,
    ...dimensions.map((d) => `- ${d.label} : ${d.percent} %`),
    ``,
    `Cas d'usage prioritaires :`,
    ...useCases.map((u, i) => `${i + 1}. ${u.title}${u.demo ? " (démonstrateur opérationnel)" : ""} — ${u.gain}`),
    ``,
    ...(rh.needLabel ? [`Volet RH — ${rh.needLabel} :`, ...rh.recommendations.map((x) => `- ${x}`), ``] : []),
    ...(socle.needLabel ? [`Socle technique — ${socle.needLabel} :`, ...socle.recommendations.map((x) => `- ${x}`), ``] : []),
    `Première étape : ${firstStepTitle}. ${firstStepDetail}`,
    ``,
    `Vous venez de réaliser l'étape 1 de votre audit IA gratuit.`,
    ...(partner
      ? [
          `${partner.name} a reçu votre diagnostic et vous recontacte pour la suite : le questionnaire de préparation, puis un Entretien-conseil de 30 minutes.`,
          `Pour toute question, répondez simplement à ce courriel.`,
        ]
      : [
          `Étape suivante : un Entretien-conseil de 30 minutes avec l'un de nos experts : ${CALENDLY_URL}`,
          `Vous pouvez aussi répondre à ce courriel, écrire à marketing@transferai.ci ou nous joindre sur WhatsApp au ${WHATSAPP}.`,
        ]),
    ``,
    partner ? partner.signature : `L'Équipe TransferAI`,
  ].join("\n");
  const prospectStatus = await sendEmail(
    email,
    `Votre Diagnostic IA Flash — niveau ${level}/5`,
    prospectHtml,
    prospectText,
    partner ? partner.replyTo : "marketing@transferai.ci",
    undefined,
    partner?.bcc,
  );

  // 2. Courriel de suivi à marketing@ (l'assistante de direction gère le suivi des prospects)
  // Lien partenaire : la fiche part au partenaire, avec TransferAI en copie pour la consolidation.
  const adminEmail: string | string[] = partner ? partner.notify : FOLLOWUP_EMAIL;
  const adminCc = partner ? [FOLLOWUP_EMAIL] : undefined;
  const crmLine =
    crmStatus.startsWith("created:")
      ? `CRM : nouvelle fiche « lead Flash » créée (${crmStatus.slice(8)})`
      : crmStatus.startsWith("updated:")
        ? `CRM : prospect déjà connu (${crmStatus.slice(8)}), note ajoutée`
        : crmStatus.startsWith("skipped_partner:")
          ? `CRM TransferAI : non ajouté (prospect suivi par le partenaire)`
          : crmStatus === "skipped_no_consent"
          ? `CRM : non ajouté (le prospect n'a pas accepté d'être recontacté)`
          : `CRM : ÉCHEC de l'enregistrement (${crmStatus}) — à saisir à la main`;
  const adminText = [
    `Nouveau Diagnostic IA Flash`,
    ``,
    partner
      ? `Diagnostic réalisé par le lien ${partner.name}. Le suivi revient à ${partner.name} : questionnaire de préparation, puis Entretien-conseil de 30 minutes. TransferAI (en copie) ne contacte pas ce prospect.`
      : "",
    p.consent_contact === true
      ? partner
        ? `Le prospect accepte d'être recontacté. Répondre à ce courriel écrit directement au prospect.`
        : `Prochaine étape : proposer l'Entretien-conseil de 30 minutes (${CALENDLY_URL}). Répondre à ce courriel écrit directement au prospect.`
      : `Le prospect n'a pas accepté d'être recontacté : ne pas le relancer.`,
    crmLine,
    ``,
    `Nom : ${fullName}`,
    `Organisation : ${organization}`,
    `Fonction : ${clean(p.job_title, 120) || "—"}`,
    `Email : ${email}`,
    `Téléphone : ${clean(p.phone, 40) || "—"}`,
    `Pays : ${clean(p.country, 80) || "—"} · Secteur : ${clean(p.sector, 80) || "—"} · Taille : ${clean(p.company_size, 40) || "—"}`,
    `Accepte d'être recontacté : ${p.consent_contact === true ? "oui" : "non"}`,
    ``,
    `Score : ${percent} % — niveau ${level}/5 (${levelLabel})`,
    ...dimensions.map((d) => `- ${d.label} : ${d.percent} %`),
    `Point faible : ${clean(r.weakestLabel, 60) || clean(r.weakest, 40)}`,
    `Cas d'usage proposés : ${useCases.map((u) => `${u.title}${u.demo ? " (démonstrateur)" : ""}`).join(" ; ")}`,
    ``,
    ...(rh.needLabel
      ? [
          `VOLET RH — ${rh.needLabel}`,
          ...rh.answers.map((a) => `- ${a.question} → ${a.answer}`),
          rh.hasNeed && rhIntroAllowed
            ? rh.introConsent
              ? `→ À LA RESTITUTION : présenter ${RH_PARTNER_NAME}. Le prospect a donné son accord à la mise en relation.`
              : `→ À la restitution : proposer une mise en relation avec ${RH_PARTNER_NAME} (accord du prospect NON encore donné : le demander, ne rien transmettre avant).`
            : rh.hasNeed
              ? `→ Besoin RH repéré (lien partenaire : pas de mise en relation proposée).`
              : `→ Pas de besoin RH particulier.`,
          ``,
        ]
      : []),
    ...(socle.needLabel
      ? [
          `SOCLE TECHNIQUE — ${socle.needLabel}`,
          ...socle.answers.map((a) => `- ${a.question} → ${a.answer}`),
          socle.hasNeed
            ? `→ Opportunités d'intégration à examiner à la restitution : ${socle.recommendations.length} piste(s) ci-dessus (serveurs/hébergement local, vidéosurveillance, téléphonie).`
            : `→ Pas de besoin d'infrastructure particulier.`,
          ``,
        ]
      : []),
    `Identifiant : ${row.id}`,
  ].join("\n");
  const adminStatus = await sendEmail(
    adminEmail,
    `${partner ? `[${partner.name}] ` : ""}Diagnostic Flash — ${organization} (${level}/5)`,
    `<pre style="font-family:Arial,sans-serif;white-space:pre-wrap">${escapeHtml(adminText)}</pre>`,
    adminText,
    email,
    adminCc,
    // Pas de copie cachée à une adresse déjà destinataire de la fiche (évite le doublon).
    partner?.bcc.filter((a) => !partner.notify.includes(a)),
  );

  await supabase
    .from("diagnostic_flash_submissions")
    .update({ prospect_email_status: prospectStatus, admin_email_status: adminStatus })
    .eq("id", row.id);

  return json({ ok: true, id: row.id, prospect_email: prospectStatus });
});
