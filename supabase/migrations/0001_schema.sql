-- ============ Esquema do site do Bzerraaa ============

-- Perfis: só serve para saber quem é admin (cliente não precisa de conta)
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  nome text,
  role text not null default 'cliente' check (role in ('admin','cliente')),
  created_at timestamptz not null default now()
);

-- Cria o perfil automaticamente quando alguém se cadastra
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, nome) values (new.id, new.raw_user_meta_data->>'nome');
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- true se quem está logado é admin
create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin')
$$;

-- Ajustes do site (uma linha só)
create table public.settings (
  id int primary key default 1 check (id = 1),
  nome_artistico text not null default 'Lucas Bezerra',
  bio text default '',
  cidade text default 'Fortaleza-CE',
  whatsapp text default '',
  instagram text default 'bzrraa_',
  pix_chave text default '',
  pix_nome text default '',
  pix_cidade text default 'Fortaleza',
  hero_texto text default 'Tatuagem autoral em preto, cinza e vermelho.',
  agenda_aberta boolean not null default true,
  updated_at timestamptz not null default now()
);

-- Fotos do portfólio
create table public.portfolio_items (
  id bigint generated always as identity primary key,
  image_path text not null,
  legenda text default '',
  tags text[] not null default '{}',
  publicado boolean not null default true,
  ordem int not null default 0,
  created_at timestamptz not null default now()
);

-- Stickers (cartelas e unidades)
create table public.stickers (
  id bigint generated always as identity primary key,
  nome text not null,
  tipo text not null check (tipo in ('cartela','unidade')),
  descricao text default '',
  preco numeric(10,2) not null check (preco >= 0),
  image_path text,
  disponivel boolean not null default true,
  destaque boolean not null default false,
  ordem int not null default 0,
  created_at timestamptz not null default now()
);

-- Pedidos de agendamento/orçamento
create table public.booking_requests (
  id bigint generated always as identity primary key,
  nome text not null check (length(nome) between 2 and 120),
  whatsapp text not null check (length(whatsapp) between 10 and 20),
  instagram text default '' check (length(instagram) <= 60),
  ideia text not null check (length(ideia) between 3 and 2000),
  local_corpo text not null check (length(local_corpo) <= 120),
  tamanho_cm int not null check (tamanho_cm between 1 and 200),
  cor text default '' check (length(cor) <= 40),
  periodo text default '' check (length(periodo) <= 60),
  referencias text[] not null default '{}' check (cardinality(referencias) <= 3),
  canal text check (canal in ('whatsapp','instagram')),
  status text not null default 'novo' check (status in ('novo','em conversa','orçado','agendado','finalizado','cancelado')),
  data_agendada timestamptz,
  observacoes_admin text default '',
  created_at timestamptz not null default now()
);

-- Pedidos de stickers
create table public.orders (
  id bigint generated always as identity primary key,
  nome text not null check (length(nome) between 2 and 120),
  whatsapp text not null check (length(whatsapp) between 10 and 20),
  entrega text not null check (entrega in ('retirada','entrega')),
  endereco text default '' check (length(endereco) <= 300),
  itens jsonb not null,
  total numeric(10,2) not null,
  status text not null default 'aguardando pagamento' check (status in ('aguardando pagamento','pago','enviado','entregue','cancelado')),
  created_at timestamptz not null default now()
);

create index on public.booking_requests (status, created_at desc);
create index on public.orders (status, created_at desc);
create index on public.portfolio_items (publicado, ordem, created_at desc);
