# Site do Bzerraaa (Lucas Bezerra) — Design

Data: 2026-12-04 · Autor: Pedro Cruz (com Claude)

## 1. Intenção e porquê

Lucas Bezerra ("Bzerraaa") é tatuador e amigo do Pedro. Hoje o trabalho dele vive no Instagram
(stories "Disponíveis" com flashes). O site serve para três coisas, nesta ordem:

1. **Portfólio** — mostrar os trabalhos recentes com uma identidade visual forte (azul, preto, vermelho).
2. **Agendamento / orçamento** — captar o pedido do cliente com os dados certos e levar a conversa para
   o WhatsApp ou para o Direct do Instagram, onde o Lucas faz o orçamento.
3. **Venda de stickers** — cartelas e stickers individuais, do jeito mais simples possível.

Começa simples e evolui depois (pagamento online, agenda com horários reais etc. ficam para uma v2).
Também entra no portfólio do Pedro (repositório público no GitHub).

## 2. Objetivos, não-objetivos, anti-objetivos

**Objetivos**
- Home com a direção visual pedida pelo Pedro (seção 5).
- Formulário de agendamento que salva no painel e abre WhatsApp **ou** Direct, à escolha do cliente.
- Loja de stickers com carrinho → pedido salvo no painel + WhatsApp + Pix copia-e-cola.
- Painel do Lucas: ele mesmo adiciona/edita/remove fotos do portfólio, stickers, e vê/atualiza
  agendamentos e pedidos; edita contatos e chave Pix (igual à barbearia).
- Funcionar bem no celular (o público vem do Instagram).

**Não-objetivos (v1)**
- Gateway de pagamento (Mercado Pago, Stripe), cálculo de frete, nota fiscal.
- Agenda com horários livres/ocupados (o Lucas marca a data na conversa).
- App Android/iOS.
- Integração automática com a API do Instagram (fotos são enviadas pelo painel).
- Bot de WhatsApp / API da Meta (só links `wa.me` e `ig.me`).

**Anti-objetivos (seria fracasso mesmo funcionando)**
- Site com cara de template genérico, que não pareça "do Bzerraaa".
- Lucas depender do Pedro para trocar uma foto ou um preço.
- Site pesado/lento no 4G.
- Cliente perder o pedido no meio (ex.: WhatsApp não abre e nada fica salvo) — por isso o pedido é
  salvo **antes** de abrir o WhatsApp/Direct.

## 3. Restrições

- Custo zero de hospedagem: Supabase plano grátis + Cloudflare (Workers static assets, como a barbearia).
- O Supabase grátis permite **2 projetos ativos por organização**; a barbearia já ocupa 1.
- Sem chip/número extra: tudo via links `wa.me/<numero>?text=` e `https://ig.me/m/<usuario>`.
- Fonte do título: não sabemos o nome exato da fonte psicodélica dos posts. Usamos uma gratuita
  parecida até o Lucas mandar o arquivo (troca em 1 lugar só, no CSS).
- As imagens de referência são prints (baixa resolução). O crisântemo do hero será recortado do print
  e vetorizado/limpo; o ideal é o Lucas mandar o arquivo original.

## 4. Abordagens consideradas

| | Abordagem | Prós | Contras |
|---|---|---|---|
| **A** ✅ | **Vite + React + Supabase + Cloudflare** (projeto novo, só web) | Visual fiel (camadas, blend, fontes), leve no celular, bom SEO, mesma base de dados/hospedagem da barbearia | Painel admin escrito de novo (reaproveitando a lógica) |
| B | Reaproveitar o Expo da barbearia (web export) | Login e painel prontos | Pesado no navegador, efeitos visuais difíceis, app que ninguém pediu |
| C | Site estático + Google Forms/Planilha | Mais rápido | Lucas não teria painel para trocar fotos/stickers sozinho |

**Escolhida: A** (decisão do Pedro em 04/12).

## 5. Direção visual (decidida pelo Pedro)

Paleta: **preto** (fundo, `#0B0B0D`), **branco-osso** (texto, `#F2F0EB`), **azul** (`#3A5BFF`,
ação/destaque, referência Latexx), **vermelho** (`#E0221B`, o sol e detalhes, referência Soka).

### Home, de cima para baixo

1. **Fundo da página inteira:** imagem suminagashi (mármore preto e branco, imagem 4) com
   **transparência de 70%** → renderizada com `opacity: 0.30` sobre o preto, fixa (parallax leve,
   desligado com `prefers-reduced-motion`).
2. **Header:** "Lucas Bezerra" na fonte psicodélica (estilo dos posts "DISPONIVEL" / "VAI FAZER UMA
   TATUAGEM NOVA?"), menu: Portfólio · Stickers · Agendar · Instagram.
3. **Hero (referência Soka):** sol vermelho grande, com borda desfocada, atrás do nome
   "Bzerraaa". Embaixo, no lugar do pagode, o **crisântemo da parte de cima do print 3** (o do olho
   vermelho) **deitado e virado para a esquerda**, saindo da borda como a ilustração do Soka. Linha fina:
   "tatuador · Fortaleza-CE" (confirmar cidade) + botões **Agendar** (vermelho) e **Ver stickers** (azul).
4. **Seção portfólio (referência Latexx — "Selected content"):** mosaico assimétrico de 5 a 7
   quadrados com as **últimas fotos do portfólio** (vindas do painel, mais recentes primeiro). Um
   quadrado azul sólido com texto ("Agenda aberta" / chamada), como os blocos azuis da Latexx.
   Clicar abre a foto em tela cheia. "Ver portfólio completo →".
5. **Destaque de stickers (no lugar do skate azul da Latexx):** carrossel central com o sticker/cartela em
   destaque (os marcados "destaque" no painel), nome à esquerda, preço e "Adicionar ao carrinho" à direita,
   bolinhas de paginação.
6. **Faixa "Como agendar"** em 3 passos (manda a ideia → conversa no Whats/Direct → orçamento e data).
7. **Rodapé escuro (referência Latexx):** links, Instagram, WhatsApp, e "Obrigado" em letra cursiva azul.

### Outras telas
- **/portfolio** — grade com todas as fotos, filtro por estilo opcional (tags livres do painel).
- **/stickers** — catálogo (abas: Cartelas · Unidades), carrinho lateral (gaveta no celular).
- **/agendar** — formulário (seção 6.1).
- **/admin** — login + abas (seção 6.4).

## 6. Funcionamento

### 6.1 Agendamento
Campos: nome*, WhatsApp*, @ do Instagram, ideia da tattoo*, local do corpo*, tamanho aproximado (cm)*,
colorida ou preto e cinza, foto de referência (opcional, até 3 imagens, 5 MB cada), período preferido.

Ao enviar: (1) salva em `booking_requests` + imagens no Storage; (2) mostra a tela "Recebido!" com dois
botões: **Continuar no WhatsApp** (abre `wa.me` com a mensagem pronta: nome, ideia, local, tamanho, @ e
"pedido #123") e **Continuar no Direct** (copia a mesma mensagem e abre `ig.me/m/<usuario>`; o Instagram
não aceita texto pré-preenchido no link, por isso o texto vai para a área de transferência com um aviso
"mensagem copiada, é só colar"). O canal escolhido é registrado no pedido.

### 6.2 Stickers e pedido
Carrinho no navegador (localStorage, com try/catch). Finalizar pede nome*, WhatsApp*, retirada ou entrega
(endereço se entrega; frete combinado na conversa). Ao confirmar: salva em `orders`, mostra o **Pix copia-e-cola
+ QR Code** gerado no navegador (padrão BR Code/EMV com a chave, nome, cidade e valor) e o botão
**Enviar comprovante no WhatsApp** (mensagem pronta com itens, total e nº do pedido). O Lucas marca como
pago/enviado no painel. O estoque **não** é baixado automaticamente na v1: o Lucas marca o sticker como
"esgotado".

### 6.3 Dados (Supabase / Postgres)
- `profiles` (id → auth.users, role `admin`|`cliente`) — só admins entram no painel; cliente não precisa de conta.
- `settings` (linha única): nome artístico, bio, cidade, whatsapp, instagram, chave Pix, nome e cidade do
  recebedor Pix, texto do hero, "agenda aberta" (bool).
- `portfolio_items`: id, image_path, legenda, tags[], publicado, ordem, created_at.
- `stickers`: id, nome, tipo (`cartela`|`unidade`), descrição, preço, image_path, disponível, destaque, ordem.
- `booking_requests`: id, nome, whatsapp, instagram, ideia, local_corpo, tamanho_cm, cor, periodo,
  referencias[] (paths), canal (`whatsapp`|`instagram`|null), status (`novo`|`em conversa`|`orçado`|`agendado`|`finalizado`|`cancelado`), data_agendada, observacoes_admin, created_at.
- `orders`: id, nome, whatsapp, entrega (`retirada`|`entrega`), endereco, itens (jsonb: id, nome, preço, qtd),
  total, status (`aguardando pagamento`|`pago`|`enviado`|`entregue`|`cancelado`), created_at.
- Storage: bucket público `public-media` (portfólio, stickers, arte do site) e bucket privado `referencias`
  (fotos que os clientes mandam).

**RLS:** público lê `settings`, `portfolio_items` publicados e `stickers`; público **só insere**
`booking_requests`/`orders` (sem ler); upload público só em `referencias`; admin faz tudo. O preço do pedido
é recalculado no banco (função/trigger) a partir de `stickers`, para ninguém alterar o total pelo navegador.
Limite simples anti-spam: tamanho máximo dos campos e honeypot no formulário.

### 6.4 Painel do Lucas (/admin)
Abas: **Agendamentos** (lista por status, detalhe com fotos de referência, botões "abrir WhatsApp"/"abrir
Instagram", mudar status e data) · **Pedidos** (mudar status, ver itens/total) · **Portfólio** (upload
múltiplo, legenda, reordenar, publicar/ocultar, apagar) · **Stickers** (criar/editar/apagar, preço, tipo,
disponível, destaque) · **Ajustes** (contatos, Pix, textos, agenda aberta). Imagens redimensionadas no
navegador antes do upload (máx. 1600 px, WebP) para o site continuar leve.

## 7. Entregas

1. **Figma**: arquivo novo com a Home (desktop 1440 e celular 390), /stickers, /agendar e uma tela do painel.
   Aprovado pelo Pedro/Lucas antes do código da home.
2. **GitHub**: repositório público com o código, README (como rodar, como publicar, como virar admin) e
   migrações SQL.
3. **Supabase**: projeto com tabelas, RLS, buckets e conta admin do Lucas.
4. **Cloudflare**: publicação com `wrangler.jsonc` (SPA), igual à barbearia.

## 8. Decisões tomadas pelo Claude (corrija se quiser)

- "Transparência 70%" interpretada como imagem 30% visível (`opacity .30`).
- Stack: React + Vite em **JavaScript** (não TypeScript), React Router, supabase-js; CSS puro com variáveis.
- Fonte do título provisória: gratuita de estilo psicodélico/art nouveau (testar 2–3 no Figma);
  texto em Archivo; títulos de seção em uma grotesca larga no estilo do Soka.
- Os flashes que o Pedro mandou (prints dos stories) entram como conteúdo de exemplo até o Lucas subir os reais.
- Cliente não cria conta; só o Lucas (e o Pedro) logam.
- Instagram: mensagem copiada automaticamente, porque o link do Direct não aceita texto.

## 9. Fica para quem construir
Detalhes de animação, componentes internos, ordem dos campos, textos de interface, nomes de arquivos,
tratamento de erros.

## 10. Respondido pelo Pedro (04/12)
1. Supabase: **projeto novo**, separado da barbearia.
2. GitHub: **`shadowssplz/bzerraaa-tattoo`**, público.
3. Lucas: Instagram **@bzrraa_**, cidade **Fortaleza-CE**. WhatsApp e chave Pix ficam vazios e são
   preenchidos depois em Ajustes; enquanto o WhatsApp estiver vazio, o botão "Continuar no WhatsApp" fica oculto
   e só o Direct aparece.
