-- Table de relais pour les liens de validation humaine (email) du workflow
-- Demo_Gestion_Flotte_Detection_Ecarts_Validation_Humaine (ELTON OIL CI).
--
-- Meme pattern que pre_cloture_bancaire_pending_validations (fix HTTP 431 du
-- 18/07/2026) : le lien envoye par email ne porte plus qu'un id + une
-- signature HMAC courte, jamais le payload complet en base64 dans l'URL.
-- Corrige ici de maniere preventive (le workflow Flotte n'avait pas encore
-- rencontre l'erreur 431, mais utilisait le meme design a risque : payload
-- complet encode dans la query string, lien non signe).
--
-- La verification de signature est stateless (HMAC-SHA256 sur id+action+exp
-- avec un secret code en dur cote workflow, meme mecanisme que le workflow
-- Gestion_Incidents_HSE) : aucun jeton n'est stocke ici, seul le payload
-- metier et le statut de decision le sont.

CREATE TABLE IF NOT EXISTS public.flotte_pending_validations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,

  payload jsonb NOT NULL,

  status text NOT NULL DEFAULT 'en_attente'
    CHECK (status IN ('en_attente', 'approuve', 'rejete', 'expire')),
  decided_at timestamptz,

  -- Piste d'audit minimale sur le clic (pas d'identite fiable derriere un
  -- lien email, seulement metadonnees techniques de la requete)
  decided_from_ip text,
  decided_user_agent text
);

CREATE INDEX IF NOT EXISTS idx_flotte_pending_validations_created_at
  ON public.flotte_pending_validations (created_at DESC);

ALTER TABLE public.flotte_pending_validations ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'flotte_pending_validations'
      AND policyname = 'Service role full access on flotte_pending_validations'
  ) THEN
    CREATE POLICY "Service role full access on flotte_pending_validations"
      ON public.flotte_pending_validations
      FOR ALL
      TO service_role
      USING (true)
      WITH CHECK (true);
  END IF;
END;
$$;
