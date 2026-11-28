-- Table de relais pour les liens de validation humaine (email) du workflow
-- Demo_Supervision_Bornes_Recharge_Electrique_Detection_Anomalies_Validation_Humaine
-- (cas d'usage anticipatoire ELTON OIL CI, diversification bornes de recharge).
--
-- Meme pattern deja valide sur pre_cloture_bancaire_pending_validations
-- (fix HTTP 431 du 18/07/2026) et flotte_pending_validations (durcissement
-- du 26/07/2026) : le lien envoye par email ne porte jamais le payload
-- complet en base64 dans l'URL, seulement un id + une signature HMAC courte
-- avec expiration et protection anti-rejeu.
--
-- La verification de signature est stateless (HMAC-SHA256 sur id+action+exp
-- avec un secret code en dur cote workflow) : aucun jeton n'est stocke ici,
-- seul le payload metier et le statut de decision le sont.

CREATE TABLE IF NOT EXISTS public.bornes_recharge_pending_validations (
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

CREATE INDEX IF NOT EXISTS idx_bornes_recharge_pending_validations_created_at
  ON public.bornes_recharge_pending_validations (created_at DESC);

ALTER TABLE public.bornes_recharge_pending_validations ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'bornes_recharge_pending_validations'
      AND policyname = 'Service role full access on bornes_recharge_pending_validations'
  ) THEN
    CREATE POLICY "Service role full access on bornes_recharge_pending_validations"
      ON public.bornes_recharge_pending_validations
      FOR ALL
      TO service_role
      USING (true)
      WITH CHECK (true);
  END IF;
END;
$$;
