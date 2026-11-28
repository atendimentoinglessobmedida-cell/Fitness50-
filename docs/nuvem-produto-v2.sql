-- Migração aditiva, compatível com a API legada de AnaFitness.
-- Aplique primeiro num projeto de teste. Nenhuma tabela ou RPC anterior é alterada.
create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;
create schema if not exists fitness_private;
revoke all on schema fitness_private from public, anon, authenticated;

create table if not exists fitness_private.product_events (
  seq bigint generated always as identity primary key,
  app text not null,
  code_hash text not null,
  event_hash text not null,
  event jsonb not null,
  received_at timestamptz not null default now(),
  unique (app, code_hash, event_hash)
);
alter table fitness_private.product_events enable row level security;
revoke all on fitness_private.product_events from public, anon, authenticated;
create index if not exists product_events_stream
  on fitness_private.product_events (app, code_hash, seq);

create or replace function public.fitness_product_exchange(
  p_namespace text, p_code text, p_events jsonb, p_after bigint
) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  h text;
  item jsonb;
  last_seq bigint;
  batch jsonb;
  more boolean;
begin
  if p_namespace is null or p_namespace not in ('anafitness','fitness50')
     or p_code is null or p_code !~ '^[A-Z2-9]{32}$'
     or p_after is null or p_after < 0
     or p_events is null or jsonb_typeof(p_events) <> 'array'
     or pg_column_size(p_events) > 1000000 then
    raise exception 'parâmetros inválidos';
  end if;
  if jsonb_array_length(p_events) > 30 then raise exception 'lote muito grande'; end if;
  h := encode(extensions.digest(p_code, 'sha256'), 'hex');
  -- Serialize each stream so a later transaction cannot advance the cursor past an uncommitted event.
  perform pg_advisory_xact_lock(hashtextextended(p_namespace || ':' || h,0));
  for item in select value from jsonb_array_elements(p_events) loop
    if jsonb_typeof(item) <> 'object'
       or coalesce(item->>'kind','') not in ('series','plan')
       or coalesce(length(item->>'key'),0) not between 1 and 400
       or item->>'key' in ('__proto__','constructor','prototype')
       or coalesce(item->>'device','') !~ '^[0-9a-f-]{36}$'
       or (item->>'kind'='series' and (jsonb_typeof(item->'payload') is distinct from 'object'
           or item->'payload'->>'id' is distinct from item->>'key'))
       or (item->>'kind'='plan' and jsonb_typeof(item->'payload') is distinct from 'array') then
      raise exception 'registro inválido';
    end if;
    insert into fitness_private.product_events (app,code_hash,event_hash,event)
    values (p_namespace,h,encode(extensions.digest((item-'device')::text,'sha256'),'hex'),item)
    on conflict (app,code_hash,event_hash) do nothing;
  end loop;
  select coalesce(jsonb_agg(page.event order by page.seq),'[]'::jsonb),coalesce(max(page.seq),p_after)
  into batch,last_seq
  from (
    select seq,event from fitness_private.product_events
    where app=p_namespace and code_hash=h and seq>p_after
    order by seq limit 60
  ) page;
  select exists(select 1 from fitness_private.product_events
    where app=p_namespace and code_hash=h and seq>last_seq) into more;
  return jsonb_build_object('cursor',last_seq,'events',batch,'more',more);
end;
$$;
revoke all on function public.fitness_product_exchange(text,text,jsonb,bigint) from public, authenticated;
grant execute on function public.fitness_product_exchange(text,text,jsonb,bigint) to anon;
