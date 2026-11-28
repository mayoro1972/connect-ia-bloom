-- Calendrier unique des événements du site (étape 1, 28/11/2026).
-- La table live_format_proposals devient la seule source des webinaires, séminaires,
-- formations et conférences affichés sur le site. Le site ne montre que les événements
-- publiés : à venir, puis « passés » pendant 30 jours, puis plus rien (filtrage côté site).

ALTER TABLE public.live_format_proposals
  ADD COLUMN IF NOT EXISTS end_date date,
  ADD COLUMN IF NOT EXISTS start_time text,
  ADD COLUMN IF NOT EXISTS location_fr text,
  ADD COLUMN IF NOT EXISTS location_en text,
  ADD COLUMN IF NOT EXISTS is_online boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS registration_url text;

ALTER TABLE public.live_format_proposals
  DROP CONSTRAINT IF EXISTS live_format_proposals_format_type_check;

ALTER TABLE public.live_format_proposals
  ADD CONSTRAINT live_format_proposals_format_type_check
  CHECK (format_type = ANY (ARRAY['seminar', 'webinar', 'training', 'conference']));

CREATE INDEX IF NOT EXISTS idx_live_format_proposals_published_date
  ON public.live_format_proposals (scheduled_date)
  WHERE status = 'published';
