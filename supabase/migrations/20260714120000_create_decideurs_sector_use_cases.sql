create table if not exists public.decideurs_sector_use_cases (
  id uuid primary key default gen_random_uuid(),
  sector text not null unique,
  icon text not null,
  titre text not null,
  texte text not null,
  source text not null default 'gpt',
  created_at timestamptz not null default now()
);

alter table public.decideurs_sector_use_cases enable row level security;

create policy "service_role_all_decideurs_sector_use_cases"
  on public.decideurs_sector_use_cases
  for all
  to service_role
  using (true)
  with check (true);
