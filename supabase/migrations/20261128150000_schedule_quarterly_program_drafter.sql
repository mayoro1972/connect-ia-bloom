-- Programme trimestriel des événements (étape 2 du calendrier, 28/11/2026).
-- Le 15 mars, 15 juin, 15 septembre et 15 décembre à 8 h UTC, appelle la fonction Edge
-- quarterly-program-drafter, qui prépare en brouillon le programme du trimestre suivant
-- et l'envoie à infos@transferai.ci pour validation. Même mécanisme que le digest quotidien
-- (pg_cron → coffre-fort → pg_net → fonction Edge).

create or replace function public.invoke_transferai_quarterly_program()
returns bigint
language plpgsql
security definer
set search_path = public, extensions, vault
as $$
declare
  project_url text;
  anon_key text;
  request_id bigint;
begin
  select decrypted_secret into project_url
  from vault.decrypted_secrets
  where name = 'transferai_project_url'
  order by created_at desc
  limit 1;

  select decrypted_secret into anon_key
  from vault.decrypted_secrets
  where name = 'transferai_anon_key'
  order by created_at desc
  limit 1;

  if project_url is null or anon_key is null then
    raise exception 'Missing Vault secret(s) for TransferAI quarterly program.';
  end if;

  select net.http_post(
    url := project_url || '/functions/v1/quarterly-program-drafter',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'apikey', anon_key,
      'Authorization', 'Bearer ' || anon_key
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 30000
  ) into request_id;

  return request_id;
end;
$$;

revoke all on function public.invoke_transferai_quarterly_program() from public, anon, authenticated;

select cron.unschedule('transferai-quarterly-program')
where exists (select 1 from cron.job where jobname = 'transferai-quarterly-program');

select cron.schedule(
  'transferai-quarterly-program',
  '0 8 15 3,6,9,12 *',
  $$select public.invoke_transferai_quarterly_program();$$
);
