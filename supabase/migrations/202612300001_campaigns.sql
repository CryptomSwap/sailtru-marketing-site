begin;

create schema if not exists sailtru_private;
revoke all on schema sailtru_private from public, anon, authenticated;

create table sailtru_private.campaign_key (
  singleton boolean primary key default true check (singleton),
  secret text not null default replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '')
);
insert into sailtru_private.campaign_key default values;

create table sailtru_private.campaign_events (
  recorded_at timestamptz not null default now(),
  kind text not null check (kind in ('visit', 'scan', 'signup')),
  browser uuid not null,
  first_touch jsonb not null,
  last_touch jsonb not null,
  scan_id uuid unique,
  account uuid unique references auth.users(id) on delete cascade,
  check ((kind = 'signup') = (account is not null)),
  check ((kind = 'scan') = (scan_id is not null))
);
create index campaign_time on sailtru_private.campaign_events(recorded_at);
create unique index campaign_daily_visit on sailtru_private.campaign_events
  (browser, ((recorded_at at time zone 'UTC')::date), (last_touch - 'at')) where kind = 'visit';
alter table sailtru_private.campaign_key enable row level security;
alter table sailtru_private.campaign_events enable row level security;
revoke all on all tables in schema sailtru_private from public, anon, authenticated;

create function sailtru_private.require_campaign_key() returns void
language plpgsql set search_path = '' as $$
begin
  if not exists (
    select from sailtru_private.campaign_key
    where secret = (current_setting('request.headers', true)::jsonb ->> 'x-campaign-key')
  ) then raise insufficient_privilege; end if;
end;
$$;

create function public.sailtru_record(kind text, browser uuid, first_touch jsonb, last_touch jsonb,
                                      scan_id uuid, account uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform sailtru_private.require_campaign_key();
  if account is not null and not exists (
    select from auth.users where id = account and email_confirmed_at >= now() - interval '1 minute'
  ) then return; end if;
  insert into sailtru_private.campaign_events(kind, browser, first_touch, last_touch, scan_id, account)
    values ($1, $2, $3, $4, $5, $6) on conflict do nothing;
  -- Expire browser and account associations during ongoing traffic.
  delete from sailtru_private.campaign_events where recorded_at < now() - interval '30 days';
end;
$$;

create function public.sailtru_campaigns() returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  perform sailtru_private.require_campaign_key();
  return (
    with grouped as (
      select mode, touch->>'source' as source, touch->>'medium' as medium,
             touch->>'campaign' as campaign, touch->>'content' as content, touch->>'term' as term,
             count(distinct browser) as visitors,
             count(scan_id) as scans, count(account) as signups,
             count(distinct browser) filter (where account is not null) as converted
      from sailtru_private.campaign_events
      cross join lateral (values ('first', first_touch), ('last', last_touch)) as touches(mode, touch)
      where recorded_at >= now() - interval '30 days'
      group by 1,2,3,4,5,6
    )
    select jsonb_build_object(
      'first', coalesce(jsonb_agg(to_jsonb(g) - 'mode' order by visitors desc) filter (where mode='first'), '[]'),
      'last', coalesce(jsonb_agg(to_jsonb(g) - 'mode' order by visitors desc) filter (where mode='last'), '[]'))
    from grouped g
  );
end;
$$;

revoke all on function public.sailtru_record(text,uuid,jsonb,jsonb,uuid,uuid) from public, anon, authenticated;
revoke all on function public.sailtru_campaigns() from public, anon, authenticated;
grant execute on function public.sailtru_record(text,uuid,jsonb,jsonb,uuid,uuid) to anon;
grant execute on function public.sailtru_campaigns() to anon;
commit;
