-- Run after the campaign migration in the SQL editor. No credentials are returned.
-- The entire check rolls back, including the synthetic visits and scan.
begin;

do $$
begin
  if has_schema_privilege('anon','sailtru_private','usage')
    or has_schema_privilege('authenticated','sailtru_private','usage')
    or has_function_privilege('authenticated','public.sailtru_campaigns()','execute')
    or has_function_privilege('authenticated','public.sailtru_record(text,uuid,jsonb,jsonb,uuid,uuid)','execute')
  then raise exception 'Unexpected direct campaign access'; end if;
  if (select count(*) from pg_class
      where relnamespace = 'sailtru_private'::regnamespace
        and relname in ('campaign_key','campaign_events') and relrowsecurity) <> 2
  then raise exception 'Missing campaign tables or RLS'; end if;
  perform set_config('request.headers','{}',true);
end;
$$;

set local role anon;
do $$
begin
  begin
    perform public.sailtru_campaigns();
    raise exception 'Report permitted without a campaign key';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.sailtru_record('visit',gen_random_uuid(),'{}','{}',null,null);
    raise exception 'Write permitted without a campaign key';
  exception when insufficient_privilege then null;
  end;
end;
$$;
reset role;

do $$
begin
  perform set_config('request.headers',jsonb_build_object('x-campaign-key',
    (select secret from sailtru_private.campaign_key))::text,true);
end;
$$;

set local role anon;
do $$
declare
  visitor uuid := gen_random_uuid();
  scan uuid := gen_random_uuid();
  first_tag jsonb := jsonb_build_object('source',visitor::text);
  last_tag jsonb := jsonb_build_object('source',scan::text);
  report jsonb;
begin
  perform public.sailtru_record('visit',visitor,first_tag,first_tag,null,null);
  perform public.sailtru_record('visit',visitor,first_tag,last_tag,null,null);
  perform public.sailtru_record('scan',visitor,first_tag,last_tag,scan,null);
  perform public.sailtru_record('scan',visitor,first_tag,last_tag,scan,null);
  report := public.sailtru_campaigns();
  if not (report->'first' @> jsonb_build_array(first_tag || '{"visitors":1,"scans":1,"signups":0}'::jsonb)
      and report->'last' @> jsonb_build_array(last_tag || '{"visitors":1,"scans":1,"signups":0}'::jsonb))
  then raise exception 'Campaign attribution or deduplication check failed'; end if;
end;
$$;
reset role;
rollback;
select 'Campaign access and attribution checks passed' as result;
