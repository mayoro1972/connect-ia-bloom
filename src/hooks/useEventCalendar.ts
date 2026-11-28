import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

// Calendrier unique du site : la table live_format_proposals (statut « published »).
// Règle d'affichage, appliquée à chaque visite (aucune tâche planifiée à surveiller) :
//  - à venir : date de fin (ou de début) aujourd'hui ou plus tard ;
//  - passés : terminés depuis 30 jours au plus ;
//  - au-delà de 30 jours : plus affichés nulle part.

export const PAST_EVENTS_WINDOW_DAYS = 30;

export type EventType = "webinar" | "seminar" | "training" | "conference";

export type CalendarEvent = {
  id: string;
  format_type: EventType;
  title_fr: string;
  title_en: string;
  subtitle_fr: string | null;
  subtitle_en: string | null;
  description_fr: string | null;
  description_en: string | null;
  target_audience_fr: string | null;
  target_audience_en: string | null;
  scheduled_date: string; // AAAA-MM-JJ
  end_date: string | null;
  start_time: string | null; // HH:MM
  duration_minutes: number | null;
  location_fr: string | null;
  location_en: string | null;
  is_online: boolean;
  registration_url: string | null;
};

const toIsoDate = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export const splitEvents = (events: CalendarEvent[], now = new Date()) => {
  const today = toIsoDate(now);
  const limit = new Date(now);
  limit.setDate(limit.getDate() - PAST_EVENTS_WINDOW_DAYS);
  const pastLimit = toIsoDate(limit);

  const upcoming: CalendarEvent[] = [];
  const recentPast: CalendarEvent[] = [];
  for (const e of events) {
    const last = e.end_date || e.scheduled_date;
    if (last >= today) upcoming.push(e);
    else if (last >= pastLimit) recentPast.push(e);
  }
  upcoming.sort((a, b) => a.scheduled_date.localeCompare(b.scheduled_date));
  recentPast.sort((a, b) => b.scheduled_date.localeCompare(a.scheduled_date));
  return { upcoming, recentPast };
};

export const formatEventDate = (e: CalendarEvent, lang: "fr" | "en") => {
  const locale = lang === "fr" ? "fr-FR" : "en-GB";
  const fmt = (iso: string) =>
    new Date(`${iso}T12:00:00`).toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  let label = fmt(e.scheduled_date);
  if (e.end_date && e.end_date !== e.scheduled_date) {
    label = lang === "fr" ? `Du ${fmt(e.scheduled_date)} au ${fmt(e.end_date)}` : `${fmt(e.scheduled_date)} to ${fmt(e.end_date)}`;
  }
  if (e.start_time) label += lang === "fr" ? ` · ${e.start_time.replace(":", " h ")}` : ` · ${e.start_time}`;
  return label.charAt(0).toUpperCase() + label.slice(1);
};

export const eventLocation = (e: CalendarEvent, lang: "fr" | "en") => {
  const place = (lang === "fr" ? e.location_fr : e.location_en || e.location_fr)?.trim();
  if (e.is_online) return place ? `${lang === "fr" ? "En ligne" : "Online"} · ${place}` : lang === "fr" ? "En ligne" : "Online";
  return place || "Abidjan";
};

export const eventTypeLabel = (t: EventType, lang: "fr" | "en") =>
  ({
    webinar: { fr: "Webinaire", en: "Webinar" },
    seminar: { fr: "Séminaire", en: "Seminar" },
    training: { fr: "Formation", en: "Training" },
    conference: { fr: "Conférence", en: "Conference" },
  })[t]?.[lang] ?? t;

export const pickText = (fr: string | null, en: string | null, lang: "fr" | "en") =>
  (lang === "en" ? en || fr : fr || en) ?? "";

export const useEventCalendar = (types?: EventType[]) => {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const typesKey = (types ?? []).join(",");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const since = new Date();
      since.setDate(since.getDate() - PAST_EVENTS_WINDOW_DAYS - 400); // marge : un événement long peut avoir commencé tôt
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      let q = (supabase as any)
        .from("live_format_proposals")
        .select(
          "id, format_type, title_fr, title_en, subtitle_fr, subtitle_en, description_fr, description_en, target_audience_fr, target_audience_en, scheduled_date, end_date, start_time, duration_minutes, location_fr, location_en, is_online, registration_url",
        )
        .eq("status", "published")
        .not("scheduled_date", "is", null)
        .gte("scheduled_date", toIsoDate(since))
        .order("scheduled_date", { ascending: true })
        .limit(100);
      if (typesKey) q = q.in("format_type", typesKey.split(","));
      const { data, error } = await q;
      if (cancelled) return;
      setEvents(error ? [] : ((data ?? []) as CalendarEvent[]));
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [typesKey]);

  return { ...splitEvents(events), loading };
};

/**
 * Date affichée sur les pages d'inscription aux webinaires : celle du lien (?date=AAAA-MM-JJ)
 * si elle est à venir, sinon le prochain webinaire publié, sinon « communiquée par e-mail ».
 */
export const usePlannedWebinarDate = (lang: "fr" | "en", dateFromLink: string | null) => {
  const { upcoming } = useEventCalendar(["webinar"]);
  const today = toIsoDate(new Date());
  const iso =
    dateFromLink && /^\d{4}-\d{2}-\d{2}$/.test(dateFromLink) && dateFromLink >= today
      ? dateFromLink
      : upcoming[0]?.scheduled_date;
  if (!iso) {
    return lang === "fr" ? "à confirmer" : "to be confirmed";
  }
  return new Date(`${iso}T12:00:00`).toLocaleDateString(lang === "fr" ? "fr-FR" : "en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};
