-- ============ Segurança (RLS) ============
-- Público: lê ajustes, portfólio publicado e stickers. Pedidos entram só pelas funções da 0003.
alter table public.profiles enable row level security;
alter table public.settings enable row level security;
alter table public.portfolio_items enable row level security;
alter table public.stickers enable row level security;
alter table public.booking_requests enable row level security;
alter table public.orders enable row level security;

create policy "perfil: dono ou admin lê" on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));
create policy "perfil: admin altera" on public.profiles for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "ajustes: todos leem" on public.settings for select to anon, authenticated using (true);
create policy "ajustes: admin altera" on public.settings for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "portfólio: publicado ou admin" on public.portfolio_items for select to anon, authenticated
  using (publicado or (select public.is_admin()));
create policy "portfólio: admin insere" on public.portfolio_items for insert to authenticated with check ((select public.is_admin()));
create policy "portfólio: admin altera" on public.portfolio_items for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "portfólio: admin apaga" on public.portfolio_items for delete to authenticated using ((select public.is_admin()));

create policy "stickers: todos leem" on public.stickers for select to anon, authenticated using (true);
create policy "stickers: admin insere" on public.stickers for insert to authenticated with check ((select public.is_admin()));
create policy "stickers: admin altera" on public.stickers for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "stickers: admin apaga" on public.stickers for delete to authenticated using ((select public.is_admin()));

create policy "agendamentos: admin lê" on public.booking_requests for select to authenticated using ((select public.is_admin()));
create policy "agendamentos: admin altera" on public.booking_requests for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "agendamentos: admin apaga" on public.booking_requests for delete to authenticated using ((select public.is_admin()));

create policy "pedidos: admin lê" on public.orders for select to authenticated using ((select public.is_admin()));
create policy "pedidos: admin altera" on public.orders for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "pedidos: admin apaga" on public.orders for delete to authenticated using ((select public.is_admin()));

-- is_admin continua executável pelo anon: a regra do portfólio usa ela para visitantes também
revoke execute on function public.handle_new_user() from anon, authenticated, public;
