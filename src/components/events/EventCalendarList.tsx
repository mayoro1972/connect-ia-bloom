import { ArrowRight, BellRing, CalendarDays, Clock, Loader2, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import { buildContactPath } from "@/lib/site-links";
import {
  eventLocation,
  eventTypeLabel,
  formatEventDate,
  pickText,
  useEventCalendar,
  type CalendarEvent,
  type EventType,
} from "@/hooks/useEventCalendar";

type Props = {
  lang: "fr" | "en";
  types?: EventType[];
  /** Afficher la rubrique « Événements passés » (30 derniers jours). */
  showPast?: boolean;
  /** Nombre maximal d'événements à venir affichés (par défaut : tous). */
  limit?: number;
  /** Lien d'inscription par défaut quand l'événement n'en a pas. */
  defaultRegistrationPath?: (e: CalendarEvent) => string;
  /** Lien du message « bientôt annoncé ». */
  notifyPath?: string;
  emptyTitle?: string;
  emptyText?: string;
};

const typeBadge: Record<EventType, string> = {
  webinar: "bg-accent text-accent-foreground",
  seminar: "bg-primary/10 text-primary",
  training: "bg-emerald-100 text-emerald-800",
  conference: "bg-destructive/10 text-destructive",
};

const registrationHref = (e: CalendarEvent, fallback?: (e: CalendarEvent) => string) => {
  if (e.registration_url?.trim()) return e.registration_url.trim();
  if (fallback) return fallback(e);
  return e.format_type === "webinar"
    ? `/webinaires/inscription?topic=${encodeURIComponent(e.title_fr)}&date=${e.scheduled_date}`
    : buildContactPath("demande-renseignement", e.title_fr);
};

const EventCard = ({ e, lang, past, fallback }: { e: CalendarEvent; lang: "fr" | "en"; past?: boolean; fallback?: (e: CalendarEvent) => string }) => {
  const href = registrationHref(e, fallback);
  const external = /^https?:\/\//.test(href);
  const subtitle = pickText(e.subtitle_fr, e.subtitle_en, lang) || pickText(e.description_fr, e.description_en, lang);
  const audience = pickText(e.target_audience_fr, e.target_audience_en, lang);
  return (
    <article
      className={`flex flex-col gap-4 rounded-2xl border border-border bg-card p-6 md:flex-row md:items-center ${past ? "opacity-70" : "hover-lift"}`}
    >
      <span className={`self-start rounded-full px-3 py-1 text-xs font-semibold ${typeBadge[e.format_type] ?? typeBadge.webinar}`}>
        {eventTypeLabel(e.format_type, lang)}
      </span>
      <div className="flex-1">
        <h3 className="mb-1 font-heading text-lg font-bold text-card-foreground">{pickText(e.title_fr, e.title_en, lang)}</h3>
        {subtitle && <p className="mb-2 text-sm text-muted-foreground">{subtitle}</p>}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span className="flex items-center gap-1"><CalendarDays size={14} />{formatEventDate(e, lang)}</span>
          <span className="flex items-center gap-1"><MapPin size={14} />{eventLocation(e, lang)}</span>
          {e.duration_minutes ? (
            <span className="flex items-center gap-1">
              <Clock size={14} />
              {e.duration_minutes >= 120 ? `${Math.round(e.duration_minutes / 60)} h` : `${e.duration_minutes} min`}
            </span>
          ) : null}
          {audience && <span>{audience}</span>}
        </div>
      </div>
      {!past &&
        (external ? (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-orange-gradient px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
          >
            {lang === "fr" ? "S'inscrire" : "Register"} <ArrowRight size={14} />
          </a>
        ) : (
          <Link
            to={href}
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-orange-gradient px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
          >
            {lang === "fr" ? "S'inscrire" : "Register"} <ArrowRight size={14} />
          </Link>
        ))}
    </article>
  );
};

const EventCalendarList = ({
  lang,
  types,
  showPast = false,
  limit,
  defaultRegistrationPath,
  notifyPath = "/webinaires/inscription",
  emptyTitle,
  emptyText,
}: Props) => {
  const { upcoming, recentPast, loading } = useEventCalendar(types);
  const shown = limit ? upcoming.slice(0, limit) : upcoming;

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 py-10 text-sm text-muted-foreground">
        <Loader2 size={16} className="animate-spin" /> {lang === "fr" ? "Chargement du calendrier…" : "Loading the calendar…"}
      </div>
    );
  }

  return (
    <div className="space-y-10">
      {shown.length > 0 ? (
        <div className="space-y-4">
          {shown.map((e) => (
            <EventCard key={e.id} e={e} lang={lang} fallback={defaultRegistrationPath} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-primary/30 bg-primary/5 p-8 text-center">
          <BellRing className="mx-auto text-primary" size={28} />
          <h3 className="mt-3 font-heading text-xl font-bold text-card-foreground">
            {emptyTitle ?? (lang === "fr" ? "Prochaines sessions bientôt annoncées" : "Next sessions coming soon")}
          </h3>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
            {emptyText ??
              (lang === "fr"
                ? "Le calendrier du prochain trimestre est en préparation. Laissez vos coordonnées : vous serez prévenu dès l'ouverture des inscriptions."
                : "Next quarter's calendar is being prepared. Leave your details and we will let you know as soon as registration opens.")}
          </p>
          <Link
            to={notifyPath}
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-orange-gradient px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
          >
            {lang === "fr" ? "Être prévenu" : "Get notified"} <ArrowRight size={14} />
          </Link>
        </div>
      )}

      {showPast && recentPast.length > 0 && (
        <div>
          <h3 className="mb-4 font-heading text-lg font-bold text-muted-foreground">
            {lang === "fr" ? "Événements passés (30 derniers jours)" : "Past events (last 30 days)"}
          </h3>
          <div className="space-y-3">
            {recentPast.map((e) => (
              <EventCard key={e.id} e={e} lang={lang} past />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default EventCalendarList;
