-- PII Guard Pigier CI — table des demandes
-- Support du workflow n8n « PIGIER CI — PII Guard 7 Agents (pilote) » (id 0VDSbbojLMtPSaYu)
-- Principe : seule la colonne pii_map contient des valeurs réelles.

create table if not exists public.pigier_demandes (
  id                  bigserial primary key,
  demande_id          text unique not null,
  agent_id            text not null check (agent_id in ('1','2','3','4','5','6','7')),
  agent_nom           text not null,
  departement         text not null,
  type_document       text,

  -- Séparation des rôles, garantie par la base et pas seulement par le code applicatif
  demandeur_nom       text,
  demandeur_email     text not null,
  validateur_email    text not null,
  destinataire_email  text,
  constraint pigier_roles_distincts
    check (lower(demandeur_email) <> lower(validateur_email)),

  -- Contenu protégé : aucune valeur réelle dans ces colonnes
  texte_protege       text,
  objet_protege       text,
  corps_protege       text,

  -- Table de correspondance : seule colonne portant des valeurs réelles
  pii_map             jsonb not null default '{}'::jsonb,
  pii_count           integer not null default 0,

  niveau_sensibilite  text check (niveau_sensibilite in ('faible','moyen','eleve')),
  statut              text not null default 'en_attente_validation'
                      check (statut in ('en_attente_validation','valide','refuse','expire')),

  recu_le             timestamptz not null default now(),
  valide_par          text,
  valide_le           timestamptz
);

create index if not exists idx_pigier_statut
  on public.pigier_demandes (statut, recu_le desc);
create index if not exists idx_pigier_validateur
  on public.pigier_demandes (lower(validateur_email));

-- Sécurité au niveau des lignes : aucune politique définie, donc rien n'est lisible
-- hors clé de service. Toute lecture applicative doit passer par la vue ci-dessous.
alter table public.pigier_demandes enable row level security;
revoke all on public.pigier_demandes from anon, authenticated;

-- Vue de supervision : n'expose jamais la table de correspondance
create or replace view public.v_pigier_suivi as
select demande_id, agent_nom, departement, type_document,
       demandeur_email, validateur_email,
       niveau_sensibilite, pii_count, statut,
       recu_le, valide_par, valide_le
from public.pigier_demandes;

comment on column public.pigier_demandes.pii_map is
  'Correspondance jeton -> valeur réelle. Seule colonne contenant des données personnelles. À purger après validation, voir la procédure de rétention.';
