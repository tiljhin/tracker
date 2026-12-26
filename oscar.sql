-- Aba RUMO AO OSCAR (26/12/2026). Roda no projeto do painel (financas-marca_particular), NÃO no do Tracker.
-- O público só consegue chamar esta função: ela devolve dados de filme e datas de sessão, nada mais.
-- Entra: filme com "Oscar" nas anotações ou com sessão numa data de evento "BIGOFLIX" (jan–mar/2027).
create or replace function public.oscar_publico() returns jsonb
language sql stable security definer set search_path = '' as $$
  with ses as (
    select e.ev_date d, min(e.ev_time) h from public.events e
    where e.title ilike '%bigoflix%' and e.ev_date between date '2027-01-01' and date '2027-03-31'
    group by e.ev_date)
  select jsonb_build_object(
    'sessoes', coalesce((select jsonb_agg(jsonb_build_object('data', d, 'hora', h) order by d) from ses), '[]'::jsonb),
    'filmes', coalesce((select jsonb_agg(jsonb_build_object(
        'titulo', m.title, 'ano', m.year, 'min', m.runtime, 'onde', m.streaming, 'capa', m.poster, 'sinopse', m.overview,
        'visto', m.status = 'visto', 'nota', case when m.status = 'visto' then m.rating end,
        'oscar', coalesce(m.notes ilike '%oscar%', false),
        'data', case when m.session_date in (select d from ses) then m.session_date end
      ) order by m.session_date nulls last, m.title)
      from public.movies m
      where m.notes ilike '%oscar%' or m.session_date in (select d from ses)), '[]'::jsonb));
$$;
revoke all on function public.oscar_publico() from public;
grant execute on function public.oscar_publico() to anon, authenticated;
