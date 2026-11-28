import { describe, expect, it } from "vitest";
import { formatEventDate, splitEvents, type CalendarEvent } from "@/hooks/useEventCalendar";

const ev = (id: string, scheduled_date: string, end_date: string | null = null): CalendarEvent => ({
  id,
  format_type: "webinar",
  title_fr: id,
  title_en: id,
  subtitle_fr: null,
  subtitle_en: null,
  description_fr: null,
  description_en: null,
  target_audience_fr: null,
  target_audience_en: null,
  scheduled_date,
  end_date,
  start_time: null,
  duration_minutes: null,
  location_fr: null,
  location_en: null,
  is_online: true,
  registration_url: null,
});

describe("calendrier du site : règle d'expiration", () => {
  const now = new Date("2026-11-28T10:00:00");

  it("classe à venir / passés (30 jours) / masqués", () => {
    const { upcoming, recentPast } = splitEvents(
      [
        ev("demain", "2026-11-29"),
        ev("aujourdhui", "2026-11-28"),
        ev("il-y-a-10-jours", "2026-11-18"),
        ev("il-y-a-30-jours", "2026-10-29"),
        ev("il-y-a-31-jours", "2026-10-28"),
        ev("juillet", "2026-07-17"),
      ],
      now,
    );
    expect(upcoming.map((e) => e.id)).toEqual(["aujourdhui", "demain"]);
    expect(recentPast.map((e) => e.id)).toEqual(["il-y-a-10-jours", "il-y-a-30-jours"]);
  });

  it("une formation de plusieurs jours reste à venir jusqu'à sa date de fin", () => {
    const { upcoming } = splitEvents([ev("formation", "2026-11-25", "2026-11-30")], now);
    expect(upcoming.map((e) => e.id)).toEqual(["formation"]);
  });

  it("formate la date en français avec l'heure", () => {
    const e = { ...ev("x", "2026-12-10"), start_time: "10:00" };
    expect(formatEventDate(e, "fr")).toBe("Jeudi 10 décembre 2026 · 10 h 00");
  });
});
