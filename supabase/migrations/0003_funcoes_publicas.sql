-- ============ Funções que o público pode chamar ============
-- Cliente sem conta cria pedidos só por aqui: o banco valida os campos e calcula o preço.

-- Novo pedido de agendamento → devolve o id
create function public.create_booking(p jsonb) returns bigint
language plpgsql security definer set search_path = '' as $$
declare
  refs text[] := coalesce(array(select jsonb_array_elements_text(p->'referencias')), '{}');
  new_id bigint;
begin
  if exists (select 1 from unnest(refs) r where r not like 'pedidos/%') then
    raise exception 'Referência inválida';
  end if;
  insert into public.booking_requests (nome, whatsapp, instagram, ideia, local_corpo, tamanho_cm, cor, periodo, referencias)
  values (trim(p->>'nome'), p->>'whatsapp', coalesce(p->>'instagram',''), trim(p->>'ideia'), trim(p->>'local_corpo'),
          (p->>'tamanho_cm')::int, coalesce(p->>'cor',''), coalesce(p->>'periodo',''), refs)
  returning id into new_id;
  return new_id;
end $$;

-- Registra o canal escolhido (só uma vez e só na primeira hora)
create function public.set_booking_channel(p_id bigint, p_canal text) returns void
language sql security definer set search_path = '' as $$
  update public.booking_requests set canal = p_canal
  where id = p_id and canal is null and created_at > now() - interval '1 hour'
    and p_canal in ('whatsapp','instagram');
$$;

-- Novo pedido de stickers: preço vem da tabela, nunca do navegador
create function public.create_order(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  item jsonb;
  s record;
  qtd int;
  itens jsonb := '[]'::jsonb;
  total numeric(10,2) := 0;
  new_id bigint;
begin
  if jsonb_typeof(p->'itens') <> 'array' or jsonb_array_length(p->'itens') = 0 then
    raise exception 'Carrinho vazio';
  end if;
  for item in select * from jsonb_array_elements(p->'itens') loop
    qtd := (item->>'qtd')::int;
    if qtd is null or qtd < 1 or qtd > 50 then raise exception 'Quantidade inválida'; end if;
    select id, nome, preco, disponivel into s from public.stickers where id = (item->>'id')::bigint;
    if not found then raise exception 'Sticker não encontrado'; end if;
    if not s.disponivel then raise exception 'Sticker indisponível: %', s.nome; end if;
    itens := itens || jsonb_build_object('id', s.id, 'nome', s.nome, 'preco', s.preco, 'qtd', qtd);
    total := total + s.preco * qtd;
  end loop;
  insert into public.orders (nome, whatsapp, entrega, endereco, itens, total)
  values (trim(p->>'nome'), p->>'whatsapp', p->>'entrega', coalesce(p->>'endereco',''), itens, total)
  returning id into new_id;
  return jsonb_build_object('id', new_id, 'total', total, 'itens', itens);
end $$;

grant execute on function public.create_booking(jsonb) to anon, authenticated;
grant execute on function public.set_booking_channel(bigint, text) to anon, authenticated;
grant execute on function public.create_order(jsonb) to anon, authenticated;
