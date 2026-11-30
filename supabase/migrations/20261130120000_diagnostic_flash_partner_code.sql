-- Lien partenaire du Diagnostic IA Flash (30/11/2026) : code du partenaire qui a diffusé le diagnostic (ex. « sati »).
-- NULL = diagnostic fait directement sur le site TransferAI.
alter table public.diagnostic_flash_submissions
  add column if not exists partner_code text;
create index if not exists diagnostic_flash_submissions_partner_code_idx
  on public.diagnostic_flash_submissions (partner_code)
  where partner_code is not null;
