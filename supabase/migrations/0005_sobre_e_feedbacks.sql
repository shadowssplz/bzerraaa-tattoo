-- ============ "Quem sou eu" e Feedbacks ============

-- Textos e foto da seção "Quem sou eu" (editáveis em Ajustes)
alter table public.settings
  add column if not exists sobre_titulo text default 'Quem sou eu',
  add column if not exists sobre_texto text default 'Sou o Lucas Bezerra, o Bzerraaa. Tatuo em Fortaleza no traço blackwork, com muita referência de anime e cultura geek. Nos stories tu acompanha os flashes disponíveis, a pokédex e os meus estudos — e aqui no site dá pra pedir orçamento e garantir o teu.',
  add column if not exists sobre_foto text default '',
  add column if not exists estilos text[] not null default '{Blackwork,Anime,Geek,Linework}',
  add column if not exists endereco text default 'Rua Doutor Gilberto Studart, 728 — Fortaleza-CE',
  add column if not exists preco_flash text default 'Flashes a partir de R$ 150';

-- Feedbacks dos clientes: só aparecem no site depois que o Lucas aprova
create table public.depoimentos (
  id bigint generated always as identity primary key,
  nome text not null check (length(nome) between 2 and 80),
  instagram text default '' check (length(instagram) <= 60),
  texto text not null check (length(texto) between 10 and 600),
  nota int not null default 5 check (nota between 1 and 5),
  foto_path text default '',
  publicado boolean not null default false,
  origem text not null default 'site' check (origem in ('site','painel')),
  created_at timestamptz not null default now()
);
create index on public.depoimentos (publicado, created_at desc);

alter table public.depoimentos enable row level security;
create policy "feedbacks: público vê aprovados" on public.depoimentos for select to anon, authenticated
  using (publicado or (select public.is_admin()));
create policy "feedbacks: admin insere" on public.depoimentos for insert to authenticated with check ((select public.is_admin()));
create policy "feedbacks: admin altera" on public.depoimentos for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "feedbacks: admin apaga" on public.depoimentos for delete to authenticated using ((select public.is_admin()));

-- Cliente manda feedback pelo site: entra sempre como NÃO publicado
create function public.create_depoimento(p jsonb) returns bigint
language plpgsql security definer set search_path = '' as $$
declare new_id bigint;
begin
  insert into public.depoimentos (nome, instagram, texto, nota, publicado, origem)
  values (trim(p->>'nome'), coalesce(p->>'instagram',''), trim(p->>'texto'), coalesce((p->>'nota')::int, 5), false, 'site')
  returning id into new_id;
  return new_id;
end $$;
grant execute on function public.create_depoimento(jsonb) to anon, authenticated;
