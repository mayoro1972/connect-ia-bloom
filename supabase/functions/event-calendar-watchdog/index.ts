// Surveillance du calendrier des événements (étape 3, 28/11/2026).
//
// Chaque lundi, vérifie qu'au moins un événement PUBLIÉ est prévu dans les 30 prochains jours.
// Si ce n'est pas le cas, envoie une alerte à infos@transferai.ci, en précisant si un programme
// attend déjà d'être validé dans le back-office (onglet « Formats live IA », filtre « À valider »).
// Rien n'est envoyé quand le calendrier est correctement rempli.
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

const ALERT_EMAIL = Deno.env.get("QUARTERLY_PROGRAM_EMAIL")?.trim() || "infos@transferai.ci";
const BACKOFFICE_URL = "https://www.transferai.ci/back-office?tab=live-formats";
const WINDOW_DAYS = 30;

const iso = (d: Date) => d.toISOString().slice(0, 10);
const MONTHS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const fmt = (d: string) => {
  const x = new Date(`${d}T12:00:00Z`);
  return `${x.getUTCDate()} ${MONTHS[x.getUTCMonth()]} ${x.getUTCFullYear()}`;
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);

  const supabase = createClient(Deno.env.get("SUPABASE_URL") ?? "", getSupabaseSecretKey(), {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const today = iso(new Date());
  const horizon = iso(new Date(Date.now() + WINDOW_DAYS * 86400000));

  const { data: soon, error } = await supabase
    .from("live_format_proposals")
    .select("id")
    .eq("status", "published")
    .gte("scheduled_date", today)
    .lte("scheduled_date", horizon)
    .limit(1);
  if (error) return json({ ok: false, error: error.message }, 500);
  if ((soon ?? []).length > 0) return json({ ok: true, alert: false, reason: "au moins un événement publié dans les 30 jours" });

  const [{ data: nextPublished }, { data: drafts }] = await Promise.all([
    supabase
      .from("live_format_proposals")
      .select("title_fr, scheduled_date")
      .eq("status", "published")
      .gt("scheduled_date", horizon)
      .order("scheduled_date", { ascending: true })
      .limit(1),
    supabase.from("live_format_proposals").select("scheduled_date").eq("status", "draft").gte("scheduled_date", today),
  ]);

  const next = nextPublished?.[0];
  const pending = drafts?.length ?? 0;
  const lines = [
    `Aucun événement n'est publié sur le site entre le ${fmt(today)} et le ${fmt(horizon)}.`,
    next
      ? `Le prochain événement publié est le ${fmt(next.scheduled_date)} : « ${next.title_fr} ».`
      : "Aucun événement à venir n'est publié : le site affiche « Prochaines sessions bientôt annoncées ».",
    pending > 0
      ? `${pending} événement(s) attendent votre validation dans le back-office (onglet « Formats live IA », filtre « À valider »).`
      : "Aucun programme n'attend de validation. Vous pouvez ajouter un événement ponctuel depuis le back-office (« Ajouter un événement au calendrier du site »).",
  ];

  const key = Deno.env.get("RESEND_API_KEY");
  let email = "skipped_no_key";
  if (key) {
    const from = Deno.env.get("MAIL_FROM") || Deno.env.get("FROM_EMAIL") || "TransferAI Africa <contact@transferai.ci>";
    const html = `<div style="font-family:Arial,sans-serif;color:#10213d;max-width:600px;line-height:1.5">
<p>Bonjour,</p>${lines.map((l) => `<p>${l.replace(/</g, "&lt;")}</p>`).join("")}
<p><a href="${BACKOFFICE_URL}" style="background:#f97316;color:#fff;padding:10px 18px;border-radius:6px;text-decoration:none">Ouvrir le back-office</a></p>
<p style="color:#666;font-size:12px">Vérification automatique chaque lundi. Cette alerte cesse dès qu'un événement est publié dans les 30 jours.</p></div>`;
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [ALERT_EMAIL],
        subject: "[TransferAI] Aucun événement prévu sur le site dans les 30 prochains jours",
        html,
        text: [...lines, "", BACKOFFICE_URL].join("\n"),
      }),
    }).catch(() => null);
    email = res?.ok ? "sent" : `error_${res?.status ?? "network"}`;
  }

  return json({ ok: true, alert: true, next: next?.scheduled_date ?? null, pending_drafts: pending, email });
});
