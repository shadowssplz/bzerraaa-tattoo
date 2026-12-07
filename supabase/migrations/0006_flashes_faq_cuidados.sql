-- ============ Flashes, perguntas frequentes, cuidados, destaques e imagens do site ============

-- Ajustes novos (todos editáveis no painel → Ajustes)
alter table public.settings
  -- faixa de destaques logo abaixo do topo (no lugar de "números de carreira")
  add column if not exists destaques jsonb not null default '[
    {"valor":"Blackwork","legenda":"anime e geek"},
    {"valor":"R$ 150","legenda":"flashes a partir de"},
    {"valor":"Hora marcada","legenda":"atendimento com calma"},
    {"valor":"Fortaleza","legenda":"Ceará"}]'::jsonb,
  -- cartões de estilos (cada um com botão de orçamento)
  add column if not exists estilos_info jsonb not null default '[
    {"nome":"Blackwork","texto":"Preto sólido, contraste e presença na pele."},
    {"nome":"Anime","texto":"Personagens e cenas que marcaram a tua história."},
    {"nome":"Geek","texto":"Games, filmes e cultura pop traduzidos em tattoo."},
    {"nome":"Linework","texto":"Traço fino, leve e delicado."}]'::jsonb,
  -- linha do tempo de cuidados pós-tatuagem
  add column if not exists cuidados jsonb not null default '[
    {"quando":"Primeiras horas","texto":"Mantenha o plástico ou curativo pelo tempo que eu indicar no estúdio. Depois, lave com água fria e sabonete neutro, sem esfregar, e seque com papel toalha dando batidinhas."},
    {"quando":"Dias 2 a 7","texto":"Lave 2 a 3 vezes por dia e passe uma camada bem fina de pomada ou hidratante sem perfume. Nada de sol, piscina, mar, sauna ou academia que force a região."},
    {"quando":"Dias 7 a 15","texto":"A pele descasca e coça: é normal. Não coce nem arranque as casquinhas. Continue hidratando e prefira roupas que não esfreguem na tattoo."},
    {"quando":"Depois de 30 dias","texto":"Por fora já está cicatrizada. Use protetor solar FPS 50+ sempre que for pegar sol — é o que mantém o preto forte por anos."}]'::jsonb,
  add column if not exists cuidados_alerta text default 'Vermelhidão que aumenta, inchaço forte, pus ou febre não são normais: me chama e procure um médico.',
  add column if not exists sinal_texto text default 'A data é confirmada com um sinal via Pix, descontado do valor final.',
  -- imagens do site (vazio = usa a arte padrão)
  add column if not exists hero_imagem text default '',
  add column if not exists fundo_imagem text default '';

-- Flashes e desenhos disponíveis para tatuar
create table public.flashes (
  id bigint generated always as identity primary key,
  nome text not null check (length(nome) between 2 and 80),
  image_path text not null,
  preco numeric(10,2) check (preco is null or preco >= 0),
  tamanho text default '' check (length(tamanho) <= 40),
  status text not null default 'disponivel' check (status in ('disponivel','reservado','tatuado')),
  ordem int not null default 0,
  created_at timestamptz not null default now()
);
create index on public.flashes (status, ordem);
alter table public.flashes enable row level security;
create policy "flashes: todos leem" on public.flashes for select to anon, authenticated using (true);
create policy "flashes: admin insere" on public.flashes for insert to authenticated with check ((select public.is_admin()));
create policy "flashes: admin altera" on public.flashes for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "flashes: admin apaga" on public.flashes for delete to authenticated using ((select public.is_admin()));

-- Perguntas frequentes
create table public.faqs (
  id bigint generated always as identity primary key,
  pergunta text not null check (length(pergunta) between 3 and 200),
  resposta text not null check (length(resposta) between 3 and 1500),
  publicado boolean not null default true,
  ordem int not null default 0,
  created_at timestamptz not null default now()
);
alter table public.faqs enable row level security;
create policy "faq: público vê publicadas" on public.faqs for select to anon, authenticated using (publicado or (select public.is_admin()));
create policy "faq: admin insere" on public.faqs for insert to authenticated with check ((select public.is_admin()));
create policy "faq: admin altera" on public.faqs for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "faq: admin apaga" on public.faqs for delete to authenticated using ((select public.is_admin()));

insert into public.faqs (pergunta, resposta, ordem) values
 ('Como funciona o orçamento?', 'Tu manda a ideia aqui no site (ou escolhe um flash), com o local do corpo, o tamanho aproximado e referências. Eu respondo no WhatsApp ou no Direct com o valor e as datas livres.', 0),
 ('Quanto custa uma tattoo?', 'Depende do tamanho, do nível de detalhe e do local do corpo. Os flashes começam em R$ 150; projetos autorais são orçados um a um.', 1),
 ('Preciso pagar sinal?', 'Sim. A data só fica reservada depois do sinal via Pix, que é descontado do valor final no dia da sessão.', 2),
 ('Com quanto tempo de antecedência devo agendar?', 'Quanto antes, melhor — principalmente para projetos autorais, que precisam de tempo de desenho. Se a agenda estiver fechada, o teu pedido entra na lista de espera.', 3),
 ('Dói muito?', 'Varia de pessoa para pessoa e do local do corpo. Regiões com osso perto da pele costumam incomodar mais. Vem descansado, alimentado e hidratado que ajuda bastante.', 4),
 ('Posso parcelar?', 'Me fala no orçamento que a gente combina a melhor forma de pagamento para ti.', 5);

-- Agendamento pode vir de um flash escolhido no site
alter table public.booking_requests add column if not exists flash_id bigint references public.flashes on delete set null;

create or replace function public.create_booking(p jsonb) returns bigint
language plpgsql security definer set search_path = '' as $$
declare
  refs text[] := coalesce(array(select jsonb_array_elements_text(p->'referencias')), '{}');
  new_id bigint;
begin
  if exists (select 1 from unnest(refs) r where r not like 'pedidos/%') then
    raise exception 'Referência inválida';
  end if;
  insert into public.booking_requests (nome, whatsapp, instagram, ideia, local_corpo, tamanho_cm, cor, periodo, referencias, flash_id)
  values (trim(p->>'nome'), p->>'whatsapp', coalesce(p->>'instagram',''), trim(p->>'ideia'), trim(p->>'local_corpo'),
          (p->>'tamanho_cm')::int, coalesce(p->>'cor',''), coalesce(p->>'periodo',''), refs,
          (select id from public.flashes where id = nullif(p->>'flash_id','')::bigint))
  returning id into new_id;
  return new_id;
end $$;
