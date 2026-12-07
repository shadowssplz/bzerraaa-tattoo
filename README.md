# Bzerraaa Tattoo — site do Lucas Bezerra

Portfólio, pedido de agendamento (WhatsApp ou Direct) e loja de stickers com Pix para o tatuador **Lucas Bezerra (@bzrraa_)**, de Fortaleza-CE.

- **Front:** React 19 + Vite (JavaScript), React Router, CSS puro
- **Dados:** Supabase (Postgres + RLS + Storage + Auth)
- **Hospedagem:** Cloudflare (Workers com arquivos estáticos)
- **Testes:** Vitest + Testing Library (`npm test`)
- **Design:** Figma — Home (desktop e celular), Loja, Agendar e Painel

## O que o site faz

| Página | O que tem |
|---|---|
| `/` | Topo com sol e crisântemo, Quem sou eu, faixa de destaques, trabalhos recentes, estilos (com orçamento), flashes disponíveis ("Quero esse"), sticker em destaque, Como agendar em 5 passos (com sinal), perguntas frequentes, cuidados pós-tattoo, feedbacks |
| `/portfolio` | Todas as fotos, filtro por tag, foto em tela cheia |
| `/stickers` | Catálogo (cartelas e unidades), carrinho, Pix copia-e-cola com QR Code, comprovante pelo WhatsApp |
| `/agendar` | Formulário com até 3 fotos de referência; depois o cliente escolhe WhatsApp ou Direct |
| `/admin` | Painel do Lucas: agendamentos, pedidos, portfólio (os 7 quadrados da home), flashes, stickers, feedbacks (aprovar) e Ajustes por seções: página inicial, imagens do site, Quem sou eu, destaques, estilos, contato e Pix, agendamento, perguntas frequentes, cuidados e Instagram (em breve) |

Segurança: o visitante só **lê** ajustes, portfólio publicado e stickers. Pedidos entram por funções do banco
(`create_booking`, `create_order`) que validam os campos e **recalculam o preço** — ninguém consegue mudar o valor pelo navegador.
Só contas com `role = 'admin'` acessam o painel. Fotos de referência dos clientes ficam num bucket privado.

## Rodar no computador

```bash
npm install
cp .env.example .env      # já vem com a URL e a chave pública do Supabase
npm run dev               # abre em http://localhost:5173
npm test                  # roda os testes
```

## Banco (Supabase)

As migrações ficam em `supabase/migrations` (já aplicadas no projeto `bzerraaa-tattoo`, região São Paulo).
Para recriar em outro projeto, rode os arquivos em ordem no **SQL Editor**, depois `supabase/seed.sql`.

### Criar a conta do Lucas (admin)

1. Supabase → **Authentication → Users → Add user → Create new user** (e-mail e senha dele, marque *Auto Confirm*).
2. No **SQL Editor**:

```sql
update public.profiles set role = 'admin'
where id = (select id from auth.users where email = 'EMAIL_DO_LUCAS');
```

3. Entrar em `/admin` com esse e-mail e senha.

## Publicar no Cloudflare

Em **Workers & Pages → Create application**, conecte o GitHub e escolha este repositório:

| Campo | Valor |
|---|---|
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |
| Variáveis de build | `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `NODE_VERSION=22` |

O `wrangler.jsonc` já publica a pasta `dist` como SPA.

**Publicar pelo próprio computador** (sempre pega a versão nova do GitHub e gera o site antes):

```bash
git pull
npm install
npm run deploy   # = vite build && wrangler deploy
```

> Atenção: `npx wrangler deploy` sozinho **não** gera o site — ele publica a pasta `dist` do jeito que estiver,
> mesmo se for antiga. E "Reverter/Deploy" de uma versão antiga no painel da Cloudflare republica aquela versão. Depois de publicar, coloque o endereço em
**Supabase → Authentication → URL Configuration → Site URL**.

## Trocar a fonte do nome

A fonte do "Lucas Bezerra" é provisória (Bagel Fat One). Com o arquivo da fonte original:
coloque o `.woff2` em `public/fonts/`, declare um `@font-face` em `src/styles/global.css`
e troque **só** a variável `--font-display` em `src/styles/tokens.css`.

## Estrutura

```
src/
  pages/        Home, Portfolio, Stickers, Agendar, Admin
  components/   Header, Footer, Hero, PortfolioMosaic, StickerSpotlight, CartDrawer, PixPayment…
  admin/        abas do painel
  lib/          api (Supabase), pix (BR Code), messages (WhatsApp/Direct), cart, image, normalize
  hooks/        useSettings, useCart, useSession, useAsync
supabase/       migrações e seed
docs/superpowers/  documento de design e plano de implementação
```
