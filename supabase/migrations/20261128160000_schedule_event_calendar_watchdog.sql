-- Surveillance du calendrier des événements (étape 3, 28/11/2026).
-- Chaque lundi à 8 h UTC : alerte à infos@transferai.ci si aucun événement publié
-- n'est prévu dans les 30 prochains jours (aucun envoi sinon).

create or replace function public.invoke_transferai_event_calendar_watchdog()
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
  from vault.decrypted_secrets where name = 'transferai_project_url'
  order by created_at desc limit 1;

  select decrypted_secret into anon_key
  from vault.decrypted_secrets where name = 'transferai_anon_key'
  order by created_at desc limit 1;

  if project_url is null or anon_key is null then
    raise exception 'Missing Vault secret(s) for TransferAI event calendar watchdog.';
  end if;

  select net.http_post(
    url := project_url || '/functions/v1/event-calendar-watchdog',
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

revoke all on function public.invoke_transferai_event_calendar_watchdog() from public, anon, authenticated;

select cron.unschedule('transferai-event-calendar-watchdog')
where exists (select 1 from cron.job where jobname = 'transferai-event-calendar-watchdog');

select cron.schedule(
  'transferai-event-calendar-watchdog',
  '0 8 * * 1',
  $$select public.invoke_transferai_event_calendar_watchdog();$$
);
