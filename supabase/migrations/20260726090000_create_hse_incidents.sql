-- Registre des incidents HSE (ELTON OIL CI) pour le workflow n8n
-- Demo_Gestion_Incidents_HSE_Categorisation_Validation_Humaine.
-- Stocke le cycle de vie complet d'un incident (signalement -> categorisation IA
-- -> validation humaine -> cloture) avec piste d'audit, plutot qu'un simple
-- payload de passage comme pre_cloture_bancaire_pending_validations : cette
-- table EST le registre metier, pas juste un relais de lien de validation.
--
-- Donnee la plus sensible du perimetre ELTON (cf. classification PII du CR du
-- 24/07) : la description d'incident peut nommer des personnes. Le texte brut
-- est conserve uniquement en interne (RLS service_role, jamais expose), et
-- seule la version pseudonymisee (description_pseudonymisee) part vers un LLM
-- externe -- voir le noeud "Pseudonymiser localement" du workflow.

CREATE TABLE IF NOT EXISTS public.hse_incidents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),

  -- Signalement initial
  station text NOT NULL,
  reported_by text,
  description_brute text NOT NULL,
  description_pseudonymisee text NOT NULL,
  pii_map jsonb NOT NULL DEFAULT '{}'::jsonb,
  photo_url text,

  -- Categorisation IA
  category text,
  severity text CHECK (severity IN ('faible', 'moyenne', 'elevee')),
  ai_synthesis jsonb,
  requires_human_validation boolean NOT NULL DEFAULT true,

  -- Cycle de validation / cloture
  status text NOT NULL DEFAULT 'nouveau'
    CHECK (status IN ('nouveau', 'en_attente_validation', 'valide', 'rejete', 'cloture')),
  approval_token_hash text,
  approval_expires_at timestamptz,
  validated_by text,
  validated_at timestamptz,
  closed_by text,
  closed_at timestamptz,

  -- Piste d'audit : tableau append-only {action, actor, at}
  audit_log jsonb NOT NULL DEFAULT '[]'::jsonb
);

CREATE INDEX IF NOT EXISTS idx_hse_incidents_created_at
  ON public.hse_incidents (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_hse_incidents_status
  ON public.hse_incidents (status);

ALTER TABLE public.hse_incidents ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'hse_incidents'
      AND policyname = 'Service role full access on hse_incidents'
  ) THEN
    CREATE POLICY "Service role full access on hse_incidents"
      ON public.hse_incidents
      FOR ALL
      TO service_role
      USING (true)
      WITH CHECK (true);
  END IF;
END;
$$;

-- Volontairement AUCUNE policy anon/authenticated : cette table contient des
-- descriptions d'incident potentiellement nominatives (cf. feedback-supabase-
-- rls-diagnostics -- ne pas confondre "0 ligne visible en anon" avec "table
-- vide"). Seul le workflow n8n, via le credential supabaseApi service_role
-- (id 8nUcML4eth7S9gJ9), doit lire/ecrire cette table.
