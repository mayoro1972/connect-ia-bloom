-- Diagnostic IA Flash (page /diagnostic-ia-flash) : niveau gratuit de l'offre de diagnostic.
-- Chaque ligne = un prospect qui a rempli le questionnaire et reçu son résultat instantané.
-- Le score est calculé côté navigateur (règles fixes) puis recopié ici : il reste déclaratif.
-- Accès réservé au service_role (la fonction Edge diagnostic-flash) ; aucune lecture anonyme.

CREATE TABLE IF NOT EXISTS public.diagnostic_flash_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  full_name text NOT NULL,
  email text NOT NULL,
  organization text NOT NULL,
  job_title text,
  phone text,
  country text,
  sector text,
  company_size text,
  challenges text[] NOT NULL DEFAULT '{}',
  answers jsonb NOT NULL DEFAULT '{}'::jsonb,
  score_percent integer,
  maturity_level integer,
  maturity_label text,
  weakest_dimension text,
  recommended_use_cases text[] NOT NULL DEFAULT '{}',
  consent_contact boolean NOT NULL DEFAULT false,
  prospect_email_status text NOT NULL DEFAULT 'pending',
  admin_email_status text NOT NULL DEFAULT 'pending',
  follow_up_status text NOT NULL DEFAULT 'new',
  source_page text NOT NULL DEFAULT 'diagnostic_ia_flash'
);

CREATE INDEX IF NOT EXISTS idx_diagnostic_flash_created_at
  ON public.diagnostic_flash_submissions (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_diagnostic_flash_email
  ON public.diagnostic_flash_submissions (lower(email));

ALTER TABLE public.diagnostic_flash_submissions ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'diagnostic_flash_submissions'
      AND policyname = 'Service role full access on diagnostic_flash_submissions'
  ) THEN
    CREATE POLICY "Service role full access on diagnostic_flash_submissions"
      ON public.diagnostic_flash_submissions
      FOR ALL TO service_role
      USING (true) WITH CHECK (true);
  END IF;
END;
$$;
