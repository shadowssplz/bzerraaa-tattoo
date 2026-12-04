# Site do Bzerraaa — Plano de Implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Site do tatuador Lucas Bezerra (Bzerraaa) com portfólio, pedido de agendamento (WhatsApp/Direct), loja de stickers com Pix copia-e-cola e painel de admin.

**Architecture:** SPA em React + Vite (JavaScript) servida como arquivos estáticos no Cloudflare (wrangler, modo SPA). Toda a lógica de dados fica no Supabase (Postgres + RLS + Storage + Auth). Regras puras (Pix, mensagens, carrinho, normalização) ficam em `src/lib/` com testes Vitest.

**Tech Stack:** Node 22, Vite 6, React 19, react-router 7, @supabase/supabase-js 2, qrcode, Vitest + @testing-library/react + jsdom, wrangler.

**Spec:** `docs/superpowers/specs/2026-12-04-site-bzerraaa-design.md`

## Global Constraints

- Cores: preto `#0B0B0D`, branco-osso `#F2F0EB`, azul `#3A5BFF`, vermelho `#E0221B` (variáveis CSS em `src/styles/tokens.css`).
- Fundo suminagashi com `opacity: 0.30`, fixo; parallax desligado com `prefers-reduced-motion`.
- Fonte do título trocável em um único lugar: `--font-display` em `tokens.css`.
- Instagram do Lucas: `bzrraa_`; cidade `Fortaleza-CE`; WhatsApp vazio ⇒ botão de WhatsApp oculto.
- Cliente não cria conta; só `profiles.role = 'admin'` acessa `/admin`.
- Público só **insere** em `booking_requests`/`orders`; total do pedido recalculado no banco.
- Referências do cliente: até 3 imagens, 5 MB cada, bucket privado `referencias`. Mídia do site: bucket público `public-media`, imagens redimensionadas para máx. 1600 px WebP antes do upload.
- localStorage sempre dentro de try/catch.
- Repositório público `shadowssplz/bzerraaa-tattoo`; Supabase em projeto novo; nenhuma chave `service_role` no front nem no Git.
- Textos de interface em português do Brasil.

## Review Focus

1. Telefone digitado com máscara, espaços, `+55` ou sem DDI → `waLink` usa só dígitos e prefixa `55` quando faltar (teste em Task 2).
2. Instagram digitado como `@user`, `user` ou URL completa → `normalizeInstagram` devolve `user` (Task 2).
3. Nome/cidade do recebedor Pix com acento ou longo → payload usa ASCII maiúsculo, nome ≤ 25 e cidade ≤ 15 caracteres, e o CRC confere (Task 2).
4. Carrinho com sticker que ficou esgotado ou mudou de preço → o banco rejeita item indisponível com mensagem clara e grava o total recalculado; a tela mostra o total devolvido pelo banco (Tasks 3 e 6).
5. Foto do iPhone (HEIC) ou maior que 5 MB → redimensiona quando o navegador consegue decodificar; senão mostra "formato não suportado, envie JPG ou PNG", sem travar o envio do restante do formulário (Task 7).

---

### Task 1: Projeto base, tokens visuais e rotas

**Files:**
- Create: `package.json`, `vite.config.js`, `index.html`, `src/main.jsx`, `src/App.jsx`, `src/styles/tokens.css`, `src/styles/global.css`, `src/components/Header.jsx`, `src/components/Footer.jsx`, `src/pages/{Home,Portfolio,Stickers,Agendar,Admin,NotFound}.jsx`, `.gitignore`, `.env.example`, `src/test/setup.js`, `src/App.test.jsx`

**Interfaces:**
- Produces: rotas `/`, `/portfolio`, `/stickers`, `/agendar`, `/admin`, `*`; `<Header/>` com links "Portfólio · Stickers · Agendar · Instagram"; variáveis CSS `--c-black --c-bone --c-blue --c-red --font-display --font-body --font-heading`.

- [ ] **Step 1:** Teste `App.test.jsx › renderiza o nome no header em cada rota`: para cada rota acima, `render(<MemoryRouter initialEntries={[r]}><App/></MemoryRouter>)` e `expect(screen.getByRole('banner')).toHaveTextContent('Lucas Bezerra')`; rota `/xyz` mostra "Página não encontrada".
- [ ] **Step 2:** `npx vitest run` → FAIL (App não existe).
- [ ] **Step 3:** Criar o projeto Vite React, rotas e páginas vazias com título; fontes provisórias via Google Fonts no `index.html`.
- [ ] **Step 4:** `npx vitest run` → PASS; `npm run build` sem erros.
- [ ] **Step 5:** `git init`, commit `feat: projeto base, tokens e rotas`.

### Task 2: Regras puras (Pix, mensagens, carrinho, normalização)

**Files:**
- Create: `src/lib/pix.js`, `src/lib/messages.js`, `src/lib/cart.js`, `src/lib/normalize.js` e `*.test.js` ao lado.

**Interfaces:**
- Produces:
  - `crc16(str) -> string` (CRC16/CCITT-FALSE, 4 hex maiúsculos)
  - `buildPixPayload({ key, name, city, amount, txid }) -> string` (BR Code EMV estático)
  - `onlyDigitsPhone(raw) -> string` · `normalizeInstagram(raw) -> string`
  - `waLink(phone, text) -> string` (`https://wa.me/<digits>?text=<encoded>`) · `igLink(user) -> string` (`https://ig.me/m/<user>`)
  - `bookingMessage(req) -> string` · `orderMessage(order) -> string`
  - `cart`: `addItem(items, sticker, qty=1)`, `setQty(items, id, qty)`, `removeItem(items, id)`, `cartTotal(items) -> number` (centavos inteiros internamente); itens `{ id, nome, preco, qtd }`

- [ ] **Step 1:** Testes:
  - `crc16('123456789') === '29B1'`.
  - `buildPixPayload({key:'lucas@email.com',name:'Lúcas Bezerra da Silva Souza Tattoo',city:'Fortaleza',amount:25,txid:'PED123'})` começa com `000201`, contém `0014br.gov.bcb.pix`, contém `5303986`, `5406` + `25.00`, `5802BR`, nome sem acento ≤ 25 chars em maiúsculas (`LUCAS BEZERRA DA SILVA SO`), `6009FORTALEZA`, termina com `6304` + `crc16(payload sem os 4 últimos)`.
  - `onlyDigitsPhone('(85) 9 9999-0000') === '5585999990000'`; `onlyDigitsPhone('+55 85 99999-0000') === '5585999990000'`.
  - `normalizeInstagram('@bzrraa_')`, `('bzrraa_')`, `('https://www.instagram.com/bzrraa_/?x=1')` → `'bzrraa_'`.
  - `bookingMessage({id:12,nome:'Ana',ideia:'flor',local_corpo:'braço',tamanho_cm:10,instagram:'ana'})` contém `#12`, `Ana`, `flor`, `braço`, `10 cm`, `@ana`.
  - `cartTotal(addItem(addItem([], {id:1,nome:'A',preco:12.5}), {id:1,nome:'A',preco:12.5}))` === `25`; `setQty(items,1,0)` remove o item.
- [ ] **Step 2:** `npx vitest run src/lib` → FAIL.
- [ ] **Step 3:** Implementar. Pix: campos ID+tamanho com 2 dígitos; merchant account `26` = `00 br.gov.bcb.pix` + `01 chave`; `62` = `05 txid` (só `[A-Za-z0-9]`, máx. 25, `***` se vazio); acentos removidos com `normalize('NFD')`.
- [ ] **Step 4:** `npx vitest run src/lib` → PASS.
- [ ] **Step 5:** Commit `feat: regras de pix, mensagens, carrinho e normalização`.

### Task 3: Supabase (projeto, esquema, RLS, storage)

**Files:**
- Create: `supabase/migrations/0001_schema.sql`, `0002_rls.sql`, `0003_orders_total.sql`, `0004_storage.sql`, `supabase/seed.sql` (linha de `settings` com instagram `bzrraa_`, cidade `Fortaleza-CE`), `src/lib/supabase.js`, `src/lib/api.js`

**Interfaces:**
- Produces (em `api.js`): `getSettings()`, `listPortfolio({limit})`, `listStickers({tipo, destaque})`, `createBooking(data, files) -> {id}`, `createOrder({nome, whatsapp, entrega, endereco, itens:[{id,qtd}]}) -> {id,total}`, `setBookingChannel(id, canal)` (via RPC `set_booking_channel(p_id bigint, p_canal text)`, permitido ao público só se `canal` era nulo e o pedido tem < 1 h); funções admin `adminList(table)`, `adminUpsert(table,row)`, `adminDelete(table,id)`, `uploadMedia(file, folder) -> path`, `publicUrl(path)`.
- Tabelas/colunas exatamente como na seção 6.3 do spec. `create_order` é uma função `security definer` que recebe os itens, busca preço em `stickers`, rejeita `disponivel = false` com `raise exception 'Sticker indisponível: %'`, grava `total` e devolve `{id,total}`.

- [ ] **Step 1:** Criar o projeto Supabase "bzerraaa-tattoo" (confirmar custo com o Pedro antes, via `get_cost`/`confirm_cost`), aplicar migrações.
- [ ] **Step 2:** Verificação SQL como `anon` (`set role anon`): `select * from booking_requests` → 0 linhas; `insert into booking_requests(...)` → ok; `update stickers set preco=1` → 0 linhas/negado; `select create_order(...)` com preço adulterado no JSON → total do banco; item indisponível → exceção.
- [ ] **Step 3:** `get_advisors` (security) sem alertas críticos.
- [ ] **Step 4:** Commit `feat: esquema supabase, RLS e storage`.

### Task 4: Figma (aprovação visual)

**Files:** arquivo Figma novo "Bzerraaa — Site". Assets: `public/art/suminagashi.webp`, `public/art/crisantemo.png` (recortado do print 3, fundo removido, deitado e espelhado à esquerda), `public/art/flash-*.webp` (exemplos).

- [ ] **Step 1:** Preparar assets (Pillow): recorte, remoção do fundo, espelhamento/rotação, WebP.
- [ ] **Step 2:** Figma: Home desktop 1440 e mobile 390, `/stickers`, `/agendar`, uma tela do painel, seguindo a seção 5 do spec, com 2–3 fontes candidatas para o título.
- [ ] **Step 3:** Screenshot de cada frame → enviar ao Pedro. **Parar e esperar aprovação** antes da Task 5.

### Task 5: Home

**Files:** `src/pages/Home.jsx`, `src/components/{Hero,PortfolioMosaic,StickerSpotlight,HowToBook,Lightbox}.jsx` + CSS modules; `src/pages/Home.test.jsx`

**Interfaces:** Consome `getSettings`, `listPortfolio({limit:7})`, `listStickers({destaque:true})` (mockados no teste).

- [ ] **Step 1:** Teste: com 3 fotos e 2 stickers mockados, renderiza 3 imagens no mosaico + bloco azul "Agenda aberta"; spotlight mostra o 1º sticker e troca para o 2º ao clicar em "próximo"; botão "Agendar" leva a `/agendar`. Com 0 fotos, mostra os flashes de exemplo.
- [ ] **Step 2:** Rodar → FAIL. **Step 3:** Implementar fiel ao Figma aprovado. **Step 4:** PASS + conferir no navegador em 1440 e 390 (screenshot). **Step 5:** Commit.

### Task 6: Stickers, carrinho e Pix

**Files:** `src/pages/Stickers.jsx`, `src/components/{CartDrawer,Checkout,PixPayment}.jsx`, `src/hooks/useCart.js` (localStorage `bz_cart`), teste `Stickers.test.jsx`

- [ ] **Step 1:** Teste: adicionar 2× cartela R$ 25 → gaveta mostra total "R$ 50,00"; finalizar sem WhatsApp → erro "Informe seu WhatsApp"; `createOrder` mockado devolvendo `{id:7,total:45}` → tela Pix mostra "R$ 45,00", código copia-e-cola e link de WhatsApp com `#7`; `createOrder` rejeitando "Sticker indisponível: X" → mensagem visível e carrinho mantido.
- [ ] **Step 2–4:** FAIL → implementar (QR com `qrcode`) → PASS. Sem chave Pix em Ajustes: mostrar "Pagamento combinado pelo WhatsApp/Direct".
- [ ] **Step 5:** Commit.

### Task 7: Agendar

**Files:** `src/pages/Agendar.jsx`, `src/components/BookingSuccess.jsx`, `src/lib/image.js` (`resizeImage(file, maxPx=1600) -> Promise<Blob>`), teste `Agendar.test.jsx`

- [ ] **Step 1:** Teste: campos obrigatórios (nome, WhatsApp, ideia, local, tamanho) bloqueiam envio; 4ª imagem é recusada ("máximo 3"); honeypot preenchido não chama `createBooking`; sucesso mostra "Continuar no Direct" (`ig.me/m/bzrraa_`) e oculta WhatsApp quando `settings.whatsapp` vazio; clicar no Direct chama `navigator.clipboard.writeText(bookingMessage(...))` e `setBookingChannel(id,'instagram')`; `resizeImage` rejeitando → aviso de formato e envio segue sem aquela foto.
- [ ] **Step 2–4:** FAIL → implementar → PASS. **Step 5:** Commit.

### Task 8: Portfólio

**Files:** `src/pages/Portfolio.jsx` (+ reutiliza `Lightbox`), teste.
- [ ] Teste: lista todas as publicadas, filtro por tag, lightbox abre/fecha com Esc. FAIL → implementar → PASS → commit.

### Task 9: Painel do Lucas

**Files:** `src/pages/Admin.jsx`, `src/admin/{Login,Bookings,Orders,PortfolioAdmin,StickersAdmin,SettingsAdmin}.jsx`, `src/hooks/useSession.js`, teste `Admin.test.jsx`

- [ ] **Step 1:** Teste: sem sessão → formulário de login; sessão com role `cliente` → "Acesso restrito"; admin → 5 abas; mudar status de agendamento chama `adminUpsert('booking_requests', {id, status})`; upload de foto chama `resizeImage` e `uploadMedia(_, 'portfolio')`.
- [ ] **Step 2–4:** FAIL → implementar → PASS. Fotos de referência do bucket privado abertas por URL assinada (60 s).
- [ ] **Step 5:** Criar a conta admin do Pedro (e do Lucas quando ele tiver e-mail) e commit.

### Task 10: Publicação e GitHub

**Files:** `wrangler.jsonc` (`assets.directory: ./dist`, `not_found_handling: single-page-application`), `README.md` (rodar local, variáveis, deploy Cloudflare, virar admin, trocar a fonte), `public/robots.txt`, metatags OG.

- [ ] **Step 1:** `npm run build && npx wrangler deploy --dry-run` → sem erros.
- [ ] **Step 2:** `npx vitest run` → tudo PASS; `grep -r service_role src` → vazio.
- [ ] **Step 3:** Criar `shadowssplz/bzerraaa-tattoo` público e dar push.
- [ ] **Step 4:** Enviar ao Pedro o passo a passo do Cloudflare (igual à barbearia) e as variáveis `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `NODE_VERSION=22`.
